import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { requireAuth, requireRole } from '../auth.js'
import { db } from '../db.js'
import { cariDokumentasiProker, muatDokumentasiTerbit } from '../prokerArsip.js'
import { cekJadwal } from './proposals.js'

// Perencanaan program kerja per periode dan bidang. Dapat dikaitkan ke proposal; status mengikuti proposal.
export const publik = Router()
export const kelola = Router()
export const pantau = Router()
kelola.use(requireAuth, requireRole('pengurus'))
pantau.use(requireAuth)

const now = () => new Date().toISOString()
const todayWIB = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())
const has = (o, k) => Object.prototype.hasOwnProperty.call(o ?? {}, k)
const firstIssue = (p) => p.error.issues[0]?.message ?? 'Data tidak valid.'

// Periode kepengurusan berjalan dari Juli sampai Juni.
export function periodeSekarang(hari = todayWIB()) {
  const [y, m] = hari.split('-').map(Number)
  const awal = m >= 7 ? y : y - 1
  return `${awal}-${awal + 1}`
}

const periode = z
  .string({ error: 'Periode harus berupa teks.' })
  .regex(/^\d{4}-\d{4}$/, 'Periode harus berformat 2026-2027.')
  .refine((v) => Number(v.slice(5)) === Number(v.slice(0, 4)) + 1, 'Periode harus dua tahun berurutan, misalnya 2026-2027.')
const tanggal = z
  .string({ error: 'Tanggal harus berupa teks.' })
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal harus berformat TTTT-BB-HH.')
  .refine((v) => {
    const d = new Date(`${v}T00:00:00Z`)
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v
  }, 'Tanggal tidak valid.')
  .or(z.literal(''))
  .nullish()
  .transform((v) => v || null)

const fields = {
  periode,
  bidang: z.string().trim().min(1, 'Bidang wajib diisi.').max(80, 'Bidang maksimal 80 huruf.'),
  nama: z.string().trim().min(3, 'Nama program kerja minimal 3 huruf.').max(150, 'Nama program kerja maksimal 150 huruf.'),
  deskripsi: z.string().trim().max(1000, 'Deskripsi maksimal 1.000 huruf.'),
  tanggal,
  tanggalSelesai: tanggal,
  lokasi: z.string().trim().max(150, 'Lokasi maksimal 150 huruf.'),
  penanggungJawab: z.string().trim().max(100, 'Nama penanggung jawab maksimal 100 huruf.'),
  proposalId: z.string().max(80).nullish().transform((v) => v || null),
  batal: z.boolean({ error: 'Penanda batal harus true atau false.' }),
  status: z.enum(['draf', 'terbit'], { error: 'Status harus draf atau terbit.' }),
}

// Status rinci (pengurus, Pembina, Kaprodi) dan status ringkas untuk publik.
function hitung(r, hari, dokMatch) {
  if (r.batal) return { rinci: 'batal', umum: 'batal' }
  if (dokMatch?.terlaksana) return { rinci: 'terlaksana', umum: 'terlaksana' }
  // Kegiatan beberapa hari baru dianggap terlaksana pada tanggal selesainya.
  const tgl = r.tanggal ? r.tanggal_selesai || r.tanggal : r.proposal_id ? r.p_selesai || r.p_tanggal : null
  if (!r.proposal_id) return { rinci: 'rencana', umum: 'rencana' }
  if (r.p_status === 'disetujui') {
    const lewat = tgl && tgl <= hari
    return lewat ? { rinci: 'terlaksana', umum: 'terlaksana' } : { rinci: 'terjadwal', umum: 'terjadwal' }
  }
  const rinci = r.p_status === 'menunggu' ? 'diperiksa' : r.p_status === 'revisi' ? 'revisi' : 'proposal_disusun'
  return { rinci, umum: 'persiapan' }
}

const SELECT = `select k.*, p.status as p_status, p.tanggal_pelaksanaan as p_tanggal, p.tanggal_selesai as p_selesai, p.lokasi as p_lokasi from proker k left join proposals p on p.id = k.proposal_id`

function out(r, hari, rinci, dok) {
  const dokMatch = dok ? cariDokumentasiProker(r, dok) : null
  const s = hitung(r, hari, dokMatch)
  return {
    id: r.id,
    periode: r.periode,
    bidang: r.bidang,
    nama: r.nama,
    deskripsi: r.deskripsi,
    tanggal: r.tanggal ?? (r.proposal_id ? r.p_tanggal : undefined) ?? dokMatch?.tanggalDok ?? undefined,
    tanggalSelesai: (r.tanggal ? r.tanggal_selesai : r.proposal_id ? r.p_selesai : '') || undefined,
    lokasi: r.lokasi || r.p_lokasi || undefined,
    status: rinci ? s.rinci : s.umum,
    beritaId: dokMatch?.beritaId,
    albumId: dokMatch?.albumId,
    ...(rinci ? { proposalId: r.proposal_id ?? undefined, batal: Boolean(r.batal), terbit: r.status, penulisId: r.penulis_id, penanggungJawab: r.penanggung_jawab || undefined } : {}),
  }
}

publik.get('/proker', (req, res) => {
  const hari = todayWIB()
  const dok = muatDokumentasiTerbit()
  const rows = db.prepare(`${SELECT} where k.status = 'terbit' order by k.periode desc, k.bidang collate nocase, coalesce(k.tanggal, p.tanggal_pelaksanaan, '9999-99-99'), k.nama collate nocase`).all()
  const semua = rows.map((r) => out(r, hari, false, dok))
  // Proker yang sudah terlaksana/selesai (termasuk yang sudah ada di galeri/berita) masuk ke Arsip Kegiatan (/arsip).
  const aktif = semua.filter((i) => i.status !== 'terlaksana')
  const jumlahDiarsipkan = {}
  for (const i of semua) {
    if (i.status === 'terlaksana') jumlahDiarsipkan[i.periode] = (jumlahDiarsipkan[i.periode] ?? 0) + 1
  }
  const daftarPeriode = [...new Set(semua.map((r) => r.periode))]
  res.json({ sekarang: periodeSekarang(hari), periode: daftarPeriode, items: aktif, jumlahDiarsipkan })
})

pantau.get('/', (req, res) => {
  if (!['pengurus', 'pembina', 'kaprodi', 'super_admin'].includes(req.user.role)) return res.status(403).json({ error: 'Tidak punya akses.' })
  const hari = todayWIB()
  const dok = muatDokumentasiTerbit()
  const rows = db.prepare(`${SELECT} order by k.periode desc, k.bidang collate nocase, coalesce(k.tanggal, p.tanggal_pelaksanaan, '9999-99-99')`).all()
  res.json(rows.map((r) => out(r, hari, true, dok)))
})

kelola.get('/proker', (_req, res) => {
  const hari = todayWIB()
  const dok = muatDokumentasiTerbit()
  res.json(db.prepare(`${SELECT} order by k.periode desc, k.bidang collate nocase, coalesce(k.tanggal, p.tanggal_pelaksanaan, '9999-99-99')`).all().map((r) => out(r, hari, true, dok)))
})

// Pengurus hanya mengelola proker bidangnya sendiri (bila bidangnya terisi). Super admin dan Sekretaris Umum dapat mengelola semua bidang.
const bidangBoleh = (u, bidang) => u.role === 'super_admin' || u.jabatan === 'sekum' || !u.bidang || u.bidang === bidang

function cekProposal(u, proposalId, kecuali) {
  if (!proposalId) return null
  const p = db.prepare('select * from proposals where id = ?').get(proposalId)
  if (!p || !(p.pengusul_id === u.id || (u.bidang && p.bidang === u.bidang))) return 'Proposal tidak ditemukan.'
  const dipakai = db.prepare('select id from proker where proposal_id = ? and id != ?').get(proposalId, kecuali ?? '')
  if (dipakai) return 'Proposal ini sudah terhubung ke program kerja lain.'
  return null
}

kelola.post('/proker', (req, res) => {
  const parsed = z.object({ ...fields, lokasi: fields.lokasi.default(''), penanggungJawab: fields.penanggungJawab.default(''), deskripsi: fields.deskripsi.default(''), batal: fields.batal.default(false), status: fields.status.default('draf') }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  if (!bidangBoleh(req.user, d.bidang)) return res.status(403).json({ error: 'Kamu hanya bisa merencanakan program kerja untuk bidangmu sendiri.' })
  const err = cekProposal(req.user, d.proposalId) ?? cekJadwal(d.tanggal, d.tanggalSelesai)
  if (err) return res.status(400).json({ error: err })
  const id = randomUUID()
  db.prepare('insert into proker (id, periode, bidang, nama, deskripsi, tanggal, proposal_id, batal, status, penulis_id, tanggal_selesai, lokasi, penanggung_jawab) values (?,?,?,?,?,?,?,?,?,?,?,?,?)').run(
    id, d.periode, d.bidang, d.nama, d.deskripsi, d.tanggal, d.proposalId, d.batal ? 1 : 0, d.status, req.user.id, d.tanggalSelesai ?? '', d.lokasi, d.penanggungJawab,
  )
  res.status(201).json(out(db.prepare(`${SELECT} where k.id = ?`).get(id), todayWIB(), true))
})

kelola.patch('/proker/:id', (req, res) => {
  const cur = db.prepare('select * from proker where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Program kerja tidak ditemukan.' })
  if (!bidangBoleh(req.user, cur.bidang) && cur.penulis_id !== req.user.id) return res.status(403).json({ error: 'Program kerja ini milik bidang lain.' })
  const body = req.body ?? {}
  const parsed = z.object(fields).partial().safeParse(body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const p = parsed.data
  if (p.bidang && !bidangBoleh(req.user, p.bidang)) return res.status(403).json({ error: 'Kamu hanya bisa merencanakan program kerja untuk bidangmu sendiri.' })
  const proposalId = has(body, 'proposalId') ? p.proposalId : cur.proposal_id
  if (has(body, 'proposalId')) {
    const err = cekProposal(req.user, proposalId, cur.id)
    if (err) return res.status(400).json({ error: err })
  }
  const mulai = has(body, 'tanggal') ? p.tanggal : cur.tanggal
  const selesai = has(body, 'tanggalSelesai') ? (p.tanggalSelesai ?? '') : cur.tanggal_selesai
  const jadwalErr = cekJadwal(mulai, selesai)
  if (jadwalErr) return res.status(400).json({ error: jadwalErr })
  db.prepare('update proker set tanggal_selesai=?, lokasi=?, penanggung_jawab=? where id=?').run(
    selesai, has(body, 'lokasi') ? p.lokasi : cur.lokasi, has(body, 'penanggungJawab') ? p.penanggungJawab : cur.penanggung_jawab, cur.id,
  )
  db.prepare('update proker set periode=?, bidang=?, nama=?, deskripsi=?, tanggal=?, proposal_id=?, batal=?, status=?, updated_at=? where id=?').run(
    p.periode ?? cur.periode, p.bidang ?? cur.bidang, p.nama ?? cur.nama, p.deskripsi ?? cur.deskripsi,
    has(body, 'tanggal') ? p.tanggal : cur.tanggal, proposalId, (p.batal ?? Boolean(cur.batal)) ? 1 : 0, p.status ?? cur.status, now(), cur.id,
  )
  res.json(out(db.prepare(`${SELECT} where k.id = ?`).get(cur.id), todayWIB(), true))
})

kelola.delete('/proker/:id', (req, res) => {
  const cur = db.prepare('select * from proker where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Program kerja tidak ditemukan.' })
  if (!bidangBoleh(req.user, cur.bidang) && cur.penulis_id !== req.user.id) return res.status(403).json({ error: 'Program kerja ini milik bidang lain.' })
  db.prepare('delete from proker where id = ?').run(cur.id)
  res.json({ ok: true })
})
