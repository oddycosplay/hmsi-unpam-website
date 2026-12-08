import express, { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { join } from 'node:path'
import { z } from 'zod'
import { requireAuth } from '../auth.js'
import { config } from '../config.js'
import { db } from '../db.js'
import { detectImage, imageDir, removeImage, saveImage } from '../upload.js'
import { cekTautan } from './dokumen.js'

// Notulensi rapat antar bidang. Draf hanya terlihat penulisnya; yang final terlihat pengurus, Pembina, dan Kaprodi.
const router = Router()
router.use(requireAuth)

const now = () => new Date().toISOString()
const MAKS_FOTO = 12
const rawFoto = express.raw({ type: () => true, limit: config.maxUploadBytes })
const fotoDari = (id) => db.prepare('select id from notulensi_foto where notulensi_id = ? order by created_at, rowid').all(id).map((f) => f.id)
// Dokumentasi diisi penulis; Sekretaris Umum (arsiparis) boleh melengkapi.
const bolehFoto = (u, n) => u.role === 'pengurus' && (n.penulis_id === u.id || u.jabatan === 'sekum')
const esc = (s) => s.replace(/[\\%_]/g, (c) => `\\${c}`)
const boleh = (u) => ['pengurus', 'pembina', 'kaprodi', 'super_admin'].includes(u?.role)

const tanggal = z
  .string({ error: 'Tanggal harus berupa teks.' })
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal harus berformat TTTT-BB-HH.')
  .refine((v) => {
    const d = new Date(`${v}T00:00:00Z`)
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v
  }, 'Tanggal tidak valid.')
const tanggalOpsional = z.union([tanggal, z.literal(''), z.null()]).optional().transform((v) => v || null)

const tugasSchema = z.object({
  nama: z.string().trim().min(3, 'Nama tugas minimal 3 huruf.').max(150, 'Nama tugas maksimal 150 huruf.'),
  pj: z.string().trim().max(100, 'Penanggung jawab maksimal 100 huruf.').default(''),
  tenggat: tanggalOpsional,
  status: z.enum(['belum', 'dikerjakan', 'selesai'], { error: 'Status tugas tidak valid.' }).default('belum'),
})

const schema = z.object({
  judul: z.string().trim().min(5, 'Judul minimal 5 huruf.').max(150, 'Judul maksimal 150 huruf.'),
  tanggal,
  jam: z.string().trim().regex(/^(\d{2}:\d{2})?$/, 'Jam harus berformat JJ:MM.').default(''),
  lokasi: z.string().trim().max(150, 'Lokasi maksimal 150 huruf.').default(''),
  bidang: z.string().trim().max(200, 'Bidang yang hadir maksimal 200 huruf.').default(''),
  peserta: z.string().trim().max(4000, 'Daftar peserta maksimal 4.000 huruf.').default(''),
  tautanDrive: z.string().trim().max(500).refine((v) => !cekTautan(v), 'Tautan dokumentasi harus berupa tautan Google Drive (https://drive.google.com/...).').default(''),
  pembahasan: z.string().trim().max(5000, 'Pembahasan maksimal 5.000 huruf.').default(''),
  keputusan: z.string().trim().max(3000, 'Keputusan maksimal 3.000 huruf.').default(''),
  status: z.enum(['draf', 'final'], { error: 'Status harus draf atau final.' }).default('draf'),
  tugas: z.array(tugasSchema, { error: 'Tindak lanjut tidak valid.' }).max(30, 'Tindak lanjut maksimal 30 tugas.').default([]),
})

const out = (n, tugas) => ({
  id: n.id, judul: n.judul, tanggal: n.tanggal, jam: n.jam, lokasi: n.lokasi, bidang: n.bidang, peserta: n.peserta,
  pembahasan: n.pembahasan, keputusan: n.keputusan, status: n.status, penulis: n.penulis_nama, penulisId: n.penulis_id,
  updatedAt: n.updated_at, tautanDrive: n.tautan_drive || undefined, ...(tugas ? { tugas, foto: fotoDari(n.id) } : {}),
})
const tugasOut = (t) => ({ id: t.id, nama: t.nama, pj: t.pj, tenggat: t.tenggat ?? undefined, status: t.status })
const tugasDari = (id) => db.prepare('select * from notulensi_tugas where notulensi_id = ? order by urutan').all(id).map(tugasOut)

function terlihat(u, n) {
  if (u.role === 'super_admin') return true
  if (u.role === 'pengurus') return n.status === 'final' || n.penulis_id === u.id
  if (u.role === 'pembina' || u.role === 'kaprodi') return n.status === 'final'
  return false
}

router.get('/', (req, res) => {
  if (!boleh(req.user)) return res.status(403).json({ error: 'Tidak punya akses.' })
  const q = z.string().trim().max(80).optional().safeParse(req.query.q)
  if (!q.success) return res.status(400).json({ error: 'Pencarian tidak valid.' })
  const rows = q.data
    ? db.prepare("select * from notulensi where (judul like ? escape '\\' or peserta like ? escape '\\' or bidang like ? escape '\\') order by tanggal desc, created_at desc").all(...Array(3).fill(`%${esc(q.data)}%`))
    : db.prepare('select * from notulensi order by tanggal desc, created_at desc').all()
  res.json(rows.filter((n) => terlihat(req.user, n)).map((n) => out(n)))
})

// Nama pengurus untuk memilih peserta hadir: struktur yang terbit dan akun pengurus aktif.
router.get('/pengurus', (req, res) => {
  if (req.user.role !== 'pengurus') return res.status(403).json({ error: 'Tidak punya akses.' })
  const rows = db.prepare("select nama from struktur where status = 'terbit' and nama != '' union select nama from users where role = 'pengurus' and status = 'approved' and nama != '' order by 1").all()
  res.json(rows.map((r) => r.nama))
})

function ambil(req, res) {
  const n = boleh(req.user) ? db.prepare('select * from notulensi where id = ?').get(req.params.id) : null
  if (!n || !terlihat(req.user, n)) {
    res.status(404).json({ error: 'Notulensi tidak ditemukan.' })
    return null
  }
  return n
}

router.post('/:id/foto', (req, res, next) => {
  const n = ambil(req, res)
  if (!n) return
  if (!bolehFoto(req.user, n)) return res.status(403).json({ error: 'Hanya penulis atau Sekretaris Umum yang bisa menambah dokumentasi.' })
  rawFoto(req, res, async (err) => {
    try {
      if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'Foto terlalu besar. Maksimal 10 MB.' })
      if (err) return next(err)
      if (fotoDari(n.id).length >= MAKS_FOTO) return res.status(409).json({ error: `Maksimal ${MAKS_FOTO} foto per notulensi.` })
      const type = detectImage(req.body)
      const file = type && (await saveImage(req.body, type))
      if (!file) return res.status(415).json({ error: 'Berkas harus berupa gambar (JPG, PNG, atau WebP).' })
      const id = randomUUID()
      db.prepare('insert into notulensi_foto (id, notulensi_id, file) values (?,?,?)').run(id, n.id, file)
      res.status(201).json({ id })
    } catch (e) {
      next(e)
    }
  })
})

router.get('/:id/foto/:fotoId', (req, res) => {
  const n = ambil(req, res)
  if (!n) return
  const f = db.prepare('select file from notulensi_foto where id = ? and notulensi_id = ?').get(req.params.fotoId, n.id)
  if (!f) return res.status(404).json({ error: 'Foto tidak ditemukan.' })
  res.setHeader('Cache-Control', 'private, max-age=3600')
  res.sendFile(join(imageDir, f.file))
})

router.delete('/:id/foto/:fotoId', (req, res) => {
  const n = ambil(req, res)
  if (!n) return
  if (!bolehFoto(req.user, n)) return res.status(403).json({ error: 'Hanya penulis atau Sekretaris Umum yang bisa menghapus dokumentasi.' })
  const f = db.prepare('select file from notulensi_foto where id = ? and notulensi_id = ?').get(req.params.fotoId, n.id)
  if (!f) return res.status(404).json({ error: 'Foto tidak ditemukan.' })
  db.prepare('delete from notulensi_foto where id = ?').run(req.params.fotoId)
  removeImage(f.file)
  res.json({ ok: true })
})

router.get('/:id', (req, res) => {
  const n = boleh(req.user) ? db.prepare('select * from notulensi where id = ?').get(req.params.id) : null
  if (!n || !terlihat(req.user, n)) return res.status(404).json({ error: 'Notulensi tidak ditemukan.' })
  res.json(out(n, tugasDari(n.id)))
})

function simpanTugas(id, tugas) {
  db.prepare('delete from notulensi_tugas where notulensi_id = ?').run(id)
  const ins = db.prepare('insert into notulensi_tugas (id, notulensi_id, nama, pj, tenggat, status, urutan) values (?,?,?,?,?,?,?)')
  tugas.forEach((t, i) => ins.run(randomUUID(), id, t.nama, t.pj, t.tenggat, t.status, i))
}

router.post('/', (req, res) => {
  if (req.user.role !== 'pengurus') return res.status(403).json({ error: 'Hanya pengurus yang menulis notulensi.' })
  const p = schema.safeParse(req.body)
  if (!p.success) return res.status(400).json({ error: p.error.issues[0]?.message ?? 'Data tidak valid.' })
  const d = p.data
  const id = randomUUID()
  db.transaction(() => {
    db.prepare('insert into notulensi (id, judul, tanggal, jam, lokasi, bidang, peserta, pembahasan, keputusan, status, penulis_id, penulis_nama, tautan_drive) values (?,?,?,?,?,?,?,?,?,?,?,?,?)').run(
      id, d.judul, d.tanggal, d.jam, d.lokasi, d.bidang, d.peserta, d.pembahasan, d.keputusan, d.status, req.user.id, req.user.nama, d.tautanDrive,
    )
    simpanTugas(id, d.tugas)
  })()
  res.status(201).json(out(db.prepare('select * from notulensi where id = ?').get(id), tugasDari(id)))
})

router.put('/:id', (req, res) => {
  if (req.user.role !== 'pengurus') return res.status(403).json({ error: 'Hanya pengurus yang mengubah notulensi.' })
  const n = db.prepare('select * from notulensi where id = ?').get(req.params.id)
  if (!n || !terlihat(req.user, n)) return res.status(404).json({ error: 'Notulensi tidak ditemukan.' })
  if (n.penulis_id !== req.user.id) return res.status(403).json({ error: 'Hanya penulis yang bisa mengubah notulensi ini.' })
  const p = schema.safeParse(req.body)
  if (!p.success) return res.status(400).json({ error: p.error.issues[0]?.message ?? 'Data tidak valid.' })
  const d = p.data
  db.transaction(() => {
    db.prepare('update notulensi set judul=?, tanggal=?, jam=?, lokasi=?, bidang=?, peserta=?, pembahasan=?, keputusan=?, status=?, updated_at=?, tautan_drive=? where id=?').run(
      d.judul, d.tanggal, d.jam, d.lokasi, d.bidang, d.peserta, d.pembahasan, d.keputusan, d.status, now(), d.tautanDrive, n.id,
    )
    simpanTugas(n.id, d.tugas)
  })()
  res.json(out(db.prepare('select * from notulensi where id = ?').get(n.id), tugasDari(n.id)))
})

router.delete('/:id', (req, res) => {
  const n = db.prepare('select * from notulensi where id = ?').get(req.params.id)
  if (!n || !boleh(req.user) || !terlihat(req.user, n)) return res.status(404).json({ error: 'Notulensi tidak ditemukan.' })
  if (req.user.role !== 'pengurus' || n.penulis_id !== req.user.id) return res.status(403).json({ error: 'Hanya penulis yang bisa menghapus notulensi ini.' })
  const foto = db.prepare('select file from notulensi_foto where notulensi_id = ?').all(n.id)
  db.prepare('delete from notulensi where id = ?').run(n.id)
  foto.forEach((f) => removeImage(f.file))
  res.json({ ok: true })
})

export default router
