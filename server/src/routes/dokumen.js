import express, { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import { requireAuth } from '../auth.js'
import { config } from '../config.js'
import { db } from '../db.js'

// Arsip dokumen: berkas PDF atau DOCX per kegiatan (atau umum). Akses: internal atau pengurus.
const router = Router()
router.use(requireAuth)

const JENIS = ['proposal', 'lpj', 'notulensi', 'pendukung', 'internal', 'eksternal', 'hmsi', 'pengurus']
const AKSES = ['internal', 'pengurus']
const FOLDER_SEKUM = [
  { key: 'internal', nama: 'Dokumen Internal' },
  { key: 'mubes', nama: 'Musyawarah Besar (MUBES)' },
  { key: 'rapat_internal', nama: 'Rapat Internal Pengurus' },
  { key: 'ldko', nama: 'LDKO' },
  { key: 'pkkmb', nama: 'PKKMB' },
  { key: 'makrab', nama: 'MAKRAB' },
  { key: 'rekrutmen', nama: 'Rekrutmen (Open Recruitment)' },
  { key: 'rakasi', nama: 'RAKASI' },
  { key: 'hima_excursion', nama: 'HIMA EXCURSION' },
  { key: 'seminar_workshop', nama: 'Seminar / Workshop' },
]
const FOLDER_SEKUM_KEYS = new Set(FOLDER_SEKUM.map((f) => f.key))
const MAX_PER_BATCH = 500
const rawFile = express.raw({ type: () => true, limit: config.maxUploadBytes })
const now = () => new Date().toISOString()
const boleh = (u) => ['pengurus', 'pembina', 'kaprodi', 'super_admin'].includes(u?.role)
const isSekum = (u) => u?.role === 'pengurus' && u?.jabatan === 'sekum'
const kunciFolder = (d) => (d.proposal_id ? d.proposal_id : d.folder_key && FOLDER_SEKUM_KEYS.has(d.folder_key) ? d.folder_key : 'umum')

function detectType(buf) {
  if (buf.length >= 5 && buf.subarray(0, 5).toString('latin1') === '%PDF-') return { ext: 'pdf', label: 'PDF' }
  if (buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04) return { ext: 'docx', label: 'DOCX' }
  return null
}

// Pengurus melihat proposal bila ia pengusul atau sebidang. Pembina dan Kaprodi melihat semuanya.
const lihatProposal = (u, p) => u.role !== 'pengurus' || p.pengusul_id === u.id || (u.bidang && p.bidang === u.bidang)

function dokOut(d) {
  return { id: d.id, proposalId: d.proposal_id ?? undefined, folderKey: d.folder_key ?? undefined, nama: d.nama, tipe: d.tipe, ukuran: d.ukuran, jenis: d.jenis, akses: d.akses, oleh: d.uploader_nama, uploaderId: d.uploader_id, createdAt: d.created_at }
}

// Dokumen terlihat bila: Pembina, Kaprodi, Super Admin, atau Sekretaris Umum (arsiparis);
// pengunggah; akses pengurus (untuk semua pengurus); atau akses internal pada kegiatan/divisi sebidang.
function terlihat(u, d, proposal, uploaderBidang = '') {
  if (u.role === 'pembina' || u.role === 'kaprodi' || u.role === 'super_admin') return true
  if (u.role !== 'pengurus') return false
  if (u.jabatan === 'sekum' || d.uploader_id === u.id || d.akses === 'pengurus') return true
  if (proposal) return lihatProposal(u, proposal)
  return Boolean(u.bidang && uploaderBidang && u.bidang === uploaderBidang)
}

function semuaTerlihat(u) {
  const proposals = new Map(db.prepare('select * from proposals').all().map((p) => [p.id, p]))
  const bidangUser = new Map(db.prepare('select id, bidang from users').all().map((x) => [x.id, x.bidang ?? '']))
  return {
    proposals,
    docs: db
      .prepare('select * from dokumen order by created_at desc')
      .all()
      .filter((d) => terlihat(u, d, d.proposal_id ? proposals.get(d.proposal_id) : null, bidangUser.get(d.uploader_id) ?? '')),
  }
}

router.get('/folder', (req, res) => {
  if (!boleh(req.user)) return res.status(403).json({ error: 'Tidak punya akses.' })
  const { proposals, docs } = semuaTerlihat(req.user)
  const hitung = new Map()
  for (const d of docs) {
    const key = kunciFolder(d)
    hitung.set(key, (hitung.get(key) ?? 0) + 1)
  }
  const sekumFolders = FOLDER_SEKUM
    .filter((f) => isSekum(req.user) || hitung.has(f.key))
    .map((f) => ({ proposalId: null, folderKey: f.key, nama: f.nama, jumlah: hitung.get(f.key) ?? 0, khususSekum: true }))
  const folders = [...proposals.values()]
    .filter((p) => p.status !== 'draf' && (lihatProposal(req.user, p) || hitung.has(p.id)))
    .sort((a, b) => b.tanggal_pelaksanaan.localeCompare(a.tanggal_pelaksanaan))
    .map((p) => ({ proposalId: p.id, nama: p.nama_kegiatan, jumlah: hitung.get(p.id) ?? 0 }))
  res.json([{ proposalId: null, nama: 'Dokumen umum', jumlah: hitung.get('umum') ?? 0 }, ...sekumFolders, ...folders])
})

router.get('/', (req, res) => {
  if (!boleh(req.user)) return res.status(403).json({ error: 'Tidak punya akses.' })
  const q = z
    .object({ proposalId: z.string().max(80).optional(), jenis: z.enum(JENIS).optional(), q: z.string().trim().max(80).optional() })
    .safeParse(req.query)
  if (!q.success) return res.status(400).json({ error: 'Penyaring tidak valid.' })
  const f = q.data
  let { docs } = semuaTerlihat(req.user)
  if (f.proposalId === 'umum') docs = docs.filter((d) => !d.proposal_id && !d.folder_key)
  else if (f.proposalId && FOLDER_SEKUM_KEYS.has(f.proposalId)) docs = docs.filter((d) => !d.proposal_id && d.folder_key === f.proposalId)
  else if (f.proposalId) docs = docs.filter((d) => d.proposal_id === f.proposalId)
  if (f.jenis) docs = docs.filter((d) => d.jenis === f.jenis)
  if (f.q) docs = docs.filter((d) => d.nama.toLowerCase().includes(f.q.toLowerCase()))
  res.json(docs.slice(0, MAX_PER_BATCH).map(dokOut))
})

const metaSchema = z.object({
  proposalId: z.string().max(80).optional(),
  jenis: z.enum(JENIS, { error: 'Pilih jenis dokumen.' }),
  akses: z.enum(AKSES, { error: 'Akses harus internal atau pengurus.' }).default('internal'),
})

router.post('/', (req, res, next) => {
  if (req.user.role !== 'pengurus') return res.status(403).json({ error: 'Hanya pengurus yang mengunggah dokumen.' })
  rawFile(req, res, (err) => {
    if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'Berkas terlalu besar. Maksimal 10 MB.' })
    if (err) return next(err)
    const meta = metaSchema.safeParse(req.query)
    if (!meta.success) return res.status(400).json({ error: meta.error.issues[0]?.message ?? 'Data tidak valid.' })
    const m = meta.data
    let proposalId = null
    let folderKey = null
    if (m.proposalId && m.proposalId !== 'umum') {
      if (FOLDER_SEKUM_KEYS.has(m.proposalId)) {
        if (!isSekum(req.user)) return res.status(403).json({ error: 'Menu kegiatan ini khusus untuk Sekretaris Umum.' })
        folderKey = m.proposalId
      } else {
        const p = db.prepare('select * from proposals where id = ?').get(m.proposalId)
        if (!p || p.status === 'draf' || !lihatProposal(req.user, p)) return res.status(404).json({ error: 'Kegiatan tidak ditemukan.' })
        proposalId = p.id
      }
    }
    const buf = req.body
    if (!Buffer.isBuffer(buf) || buf.length === 0) return res.status(400).json({ error: 'Berkas kosong.' })
    const type = detectType(buf)
    if (!type) return res.status(415).json({ error: 'Jenis berkas harus PDF atau DOCX.' })
    let nama = 'dokumen'
    try {
      nama = decodeURIComponent(String(req.get('x-nama-berkas') ?? 'dokumen')).replace(/[^\w\s.\-()]/g, '_').slice(0, 120) || 'dokumen'
    } catch {
      /* nama asli tidak terbaca, pakai bawaan */
    }
    if (!nama.toLowerCase().endsWith(`.${type.ext}`)) nama = `${nama}.${type.ext}`
    mkdirSync(config.uploadDir, { recursive: true })
    const file = `${randomUUID()}.${type.ext}`
    writeFileSync(join(config.uploadDir, file), buf)
    const id = randomUUID()
    db.prepare('insert into dokumen (id, proposal_id, folder_key, nama, file, tipe, ukuran, jenis, akses, uploader_id, uploader_nama, created_at) values (?,?,?,?,?,?,?,?,?,?,?,?)').run(
      id, proposalId, folderKey, nama, file, type.label, buf.length, m.jenis, m.akses, req.user.id, req.user.nama, now(),
    )
    res.status(201).json(dokOut(db.prepare('select * from dokumen where id = ?').get(id)))
  })
})

function ambil(req, res) {
  const d = db.prepare('select * from dokumen where id = ?').get(req.params.id)
  const p = d?.proposal_id ? db.prepare('select * from proposals where id = ?').get(d.proposal_id) : null
  const uploader = d?.uploader_id ? db.prepare('select bidang from users where id = ?').get(d.uploader_id) : null
  if (!d || !boleh(req.user) || !terlihat(req.user, d, p, uploader?.bidang ?? '')) {
    res.status(404).json({ error: 'Dokumen tidak ditemukan.' })
    return null
  }
  return d
}

router.get('/:id/unduh', (req, res) => {
  const d = ambil(req, res)
  if (!d) return
  const path = join(config.uploadDir, d.file)
  if (!existsSync(path)) return res.status(404).json({ error: 'Berkas tidak ditemukan di server.' })
  res.download(path, d.nama)
})

router.delete('/:id', (req, res) => {
  const d = ambil(req, res)
  if (!d) return
  if (d.uploader_id !== req.user.id) return res.status(403).json({ error: 'Hanya pengunggah yang bisa menghapus dokumen.' })
  db.prepare('delete from dokumen where id = ?').run(d.id)
  try {
    unlinkSync(join(config.uploadDir, d.file))
  } catch {
    /* berkas sudah tidak ada */
  }
  res.json({ ok: true })
})

export default router
