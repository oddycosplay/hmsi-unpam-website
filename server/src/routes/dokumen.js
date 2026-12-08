import express, { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import { kodeBidangUser } from '../akses.js'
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

// Kategori kegiatan per bidang untuk berkas yang tidak lewat proposal. Hanya bidang itu sendiri yang bisa mengisinya.
const KATEGORI_UMUM = ['Program Kerja', 'Rapat Bidang', 'Laporan Bidang']
const KATEGORI_BIDANG = {
  PA: ['Seminar', 'Workshop', 'Pelatihan Teknologi', 'Kajian dan Diskusi', 'Lomba Akademik'],
  PAO: ['LDKO', 'Makrab', 'Rekrutmen Anggota', 'Upgrading Pengurus'],
  HUMINKOM: ['InterHima Connect', 'Studi Banding / HIMA Excursion', 'Safari HIMA', 'PKKMB', 'Publikasi dan Dokumentasi', 'Desain dan Media'],
  KWH: ['Bazar', 'Penjualan Produk', 'Pelatihan Kewirausahaan', 'Kerja Sama Mitra'],
  MB: ['Turnamen Olahraga', 'Kegiatan Keagamaan', 'Pentas Seni', 'Latihan Rutin'],
  BPH: ['Surat Masuk dan Keluar', 'Keuangan', 'Rapat Pleno', 'Dies Natalis'],
}
const FOLDER_BIDANG = Object.entries(KATEGORI_BIDANG).flatMap(([kode, daftar]) =>
  [...daftar, ...KATEGORI_UMUM].map((nama) => ({ key: `${kode}:${nama.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, kode, nama: `${kode} · ${nama}` })),
)
const FOLDER_KEYS = new Set([...FOLDER_SEKUM, ...FOLDER_BIDANG].map((f) => f.key))

// Tautan dokumentasi hanya boleh menuju Google Drive atau Google Dokumen.
export function cekTautan(v) {
  if (!v) return null
  try {
    const u = new URL(v)
    if (u.protocol === 'https:' && ['drive.google.com', 'docs.google.com'].includes(u.hostname) && v.length <= 500) return null
  } catch {
    /* bukan URL */
  }
  return 'Tautan dokumentasi harus berupa tautan Google Drive (https://drive.google.com/...).'
}

// Menerjemahkan pilihan folder menjadi proposalId atau folderKey, sekaligus memeriksa haknya.
function tentukanFolder(u, pilihan) {
  if (!pilihan || pilihan === 'umum') return { proposalId: null, folderKey: null }
  if (FOLDER_SEKUM_KEYS.has(pilihan)) {
    if (!isSekum(u)) return { status: 403, error: 'Menu kegiatan ini khusus untuk Sekretaris Umum.' }
    return { proposalId: null, folderKey: pilihan }
  }
  const kategori = FOLDER_BIDANG.find((f) => f.key === pilihan)
  if (kategori) {
    if (kategori.kode !== kodeBidangUser(u)) return { status: 403, error: 'Kategori ini milik bidang lain.' }
    return { proposalId: null, folderKey: pilihan }
  }
  const p = db.prepare('select * from proposals where id = ?').get(pilihan)
  if (!p || p.status === 'draf' || !lihatProposal(u, p)) return { status: 404, error: 'Kegiatan tidak ditemukan.' }
  return { proposalId: p.id, folderKey: null }
}

const namaAman = (teks) => String(teks).replace(/[^\w\s.\-()]/g, '_').trim().slice(0, 120) || 'dokumen'
// Sekretaris Umum (arsiparis) dan Super Admin boleh merapikan data berkas milik siapa pun.
const bolehUbah = (u, d) => d.uploader_id === u.id || isSekum(u) || u.role === 'super_admin'
const MAX_PER_BATCH = 500
const rawFile = express.raw({ type: () => true, limit: config.maxUploadBytes })
const now = () => new Date().toISOString()
const boleh = (u) => ['pengurus', 'pembina', 'kaprodi', 'super_admin'].includes(u?.role)
const isSekum = (u) => u?.role === 'pengurus' && u?.jabatan === 'sekum'
const kunciFolder = (d) => (d.proposal_id ? d.proposal_id : d.folder_key && FOLDER_KEYS.has(d.folder_key) ? d.folder_key : 'umum')

function detectType(buf) {
  if (buf.length >= 5 && buf.subarray(0, 5).toString('latin1') === '%PDF-') return { ext: 'pdf', label: 'PDF' }
  if (buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04) return { ext: 'docx', label: 'DOCX' }
  return null
}

// Pengurus melihat proposal bila ia pengusul atau sebidang. Pembina dan Kaprodi melihat semuanya.
const lihatProposal = (u, p) => u.role !== 'pengurus' || p.pengusul_id === u.id || (u.bidang && p.bidang === u.bidang)

function dokOut(d) {
  return { id: d.id, proposalId: d.proposal_id ?? undefined, folderKey: d.folder_key ?? undefined, nama: d.nama, tipe: d.tipe, ukuran: d.ukuran, jenis: d.jenis, akses: d.akses, tautanDrive: d.tautan_drive || undefined, oleh: d.uploader_nama, uploaderId: d.uploader_id, createdAt: d.created_at }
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
  const kode = req.user.role === 'pengurus' ? kodeBidangUser(req.user) : null
  const bidangFolders = FOLDER_BIDANG
    .filter((f) => f.kode === kode || hitung.has(f.key))
    .map((f) => ({ proposalId: null, folderKey: f.key, nama: f.nama, jumlah: hitung.get(f.key) ?? 0, kategoriBidang: true, bisaUnggah: f.kode === kode }))
  res.json([{ proposalId: null, nama: 'Dokumen umum', jumlah: hitung.get('umum') ?? 0 }, ...sekumFolders, ...bidangFolders, ...folders])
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
  else if (f.proposalId && FOLDER_KEYS.has(f.proposalId)) docs = docs.filter((d) => !d.proposal_id && d.folder_key === f.proposalId)
  else if (f.proposalId) docs = docs.filter((d) => d.proposal_id === f.proposalId)
  if (f.jenis) docs = docs.filter((d) => d.jenis === f.jenis)
  if (f.q) docs = docs.filter((d) => d.nama.toLowerCase().includes(f.q.toLowerCase()))
  res.json(docs.slice(0, MAX_PER_BATCH).map((d) => ({ ...dokOut(d), bisaUbah: bolehUbah(req.user, d) })))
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
    const tujuan = tentukanFolder(req.user, m.proposalId)
    if (tujuan.error) return res.status(tujuan.status).json({ error: tujuan.error })
    let tautan = ''
    let nama = ''
    try {
      tautan = decodeURIComponent(String(req.get('x-tautan-drive') ?? '')).trim()
      nama = decodeURIComponent(String(req.get('x-nama-berkas') ?? ''))
    } catch {
      /* header tidak terbaca, pakai bawaan */
    }
    const tautanErr = cekTautan(tautan)
    if (tautanErr) return res.status(400).json({ error: tautanErr })
    const buf = req.body
    const adaBerkas = Buffer.isBuffer(buf) && buf.length > 0
    // Dokumentasi boleh berupa tautan Drive saja, tanpa berkas.
    if (!adaBerkas && !tautan) return res.status(400).json({ error: 'Pilih berkas atau isi tautan Google Drive.' })
    let file = ''
    let tipe = 'TAUTAN'
    nama = namaAman(nama || (adaBerkas ? 'dokumen' : 'Dokumentasi kegiatan'))
    if (adaBerkas) {
      const type = detectType(buf)
      if (!type) return res.status(415).json({ error: 'Jenis berkas harus PDF atau DOCX.' })
      if (!nama.toLowerCase().endsWith(`.${type.ext}`)) nama = `${nama}.${type.ext}`
      mkdirSync(config.uploadDir, { recursive: true })
      file = `${randomUUID()}.${type.ext}`
      writeFileSync(join(config.uploadDir, file), buf)
      tipe = type.label
    }
    const id = randomUUID()
    db.prepare('insert into dokumen (id, proposal_id, folder_key, nama, file, tipe, ukuran, jenis, akses, uploader_id, uploader_nama, created_at, tautan_drive) values (?,?,?,?,?,?,?,?,?,?,?,?,?)').run(
      id, tujuan.proposalId, tujuan.folderKey, nama, file, tipe, adaBerkas ? buf.length : 0, m.jenis, m.akses, req.user.id, req.user.nama, now(), tautan,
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
  if (!d.file || !existsSync(path)) return res.status(404).json({ error: 'Berkas tidak ditemukan di server.' })
  res.download(path, d.nama)
})

// Pratinjau di peramban. Hanya PDF; berkas Office harus diunduh.
router.get('/:id/lihat', (req, res) => {
  const d = ambil(req, res)
  if (!d) return
  const path = join(config.uploadDir, d.file)
  if (d.tipe !== 'PDF' || !d.file || !existsSync(path)) return res.status(404).json({ error: 'Pratinjau tidak tersedia untuk berkas ini.' })
  res.setHeader('Content-Security-Policy', "default-src 'none'; object-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'")
  res.setHeader('Content-Type', 'application/pdf')
  res.setHeader('Content-Disposition', `inline; filename="${namaAman(d.nama).replace(/[^\x20-\x7e]/g, '_')}"`)
  res.sendFile(path)
})

const ubahSchema = z.object({
  nama: z.string().trim().min(1, 'Nama berkas wajib diisi.').max(120),
  folder: z.string().max(80),
  jenis: z.enum(JENIS, { error: 'Pilih jenis dokumen.' }),
  akses: z.enum(AKSES, { error: 'Akses harus internal atau pengurus.' }),
  tautanDrive: z.string().trim().max(500),
})

router.patch('/:id', (req, res) => {
  const d = ambil(req, res)
  if (!d) return
  if (!bolehUbah(req.user, d)) return res.status(403).json({ error: 'Hanya pengunggah atau Sekretaris Umum yang bisa mengubah dokumen.' })
  const parsed = ubahSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Data tidak valid.' })
  const m = parsed.data
  const tautanErr = cekTautan(m.tautanDrive)
  if (tautanErr) return res.status(400).json({ error: tautanErr })
  if (!d.file && !m.tautanDrive) return res.status(400).json({ error: 'Dokumen tanpa berkas harus punya tautan Google Drive.' })
  // Folder yang tidak diganti tidak diperiksa ulang.
  const tujuan = m.folder === kunciFolder(d) ? { proposalId: d.proposal_id, folderKey: d.folder_key } : tentukanFolder(req.user, m.folder)
  if (tujuan.error) return res.status(tujuan.status).json({ error: tujuan.error })
  let nama = namaAman(m.nama)
  const ext = d.file.split('.')[1]
  if (ext && !nama.toLowerCase().includes('.')) nama = `${nama}.${ext}`
  db.prepare('update dokumen set nama = ?, proposal_id = ?, folder_key = ?, jenis = ?, akses = ?, tautan_drive = ? where id = ?').run(
    nama, tujuan.proposalId, tujuan.folderKey, m.jenis, m.akses, m.tautanDrive, d.id,
  )
  res.json(dokOut(db.prepare('select * from dokumen where id = ?').get(d.id)))
})

router.delete('/:id', (req, res) => {
  const d = ambil(req, res)
  if (!d) return
  if (d.uploader_id !== req.user.id) return res.status(403).json({ error: 'Hanya pengunggah yang bisa menghapus dokumen.' })
  db.prepare('delete from dokumen where id = ?').run(d.id)
  try {
    if (d.file) unlinkSync(join(config.uploadDir, d.file))
  } catch {
    /* berkas sudah tidak ada */
  }
  res.json({ ok: true })
})

export default router
