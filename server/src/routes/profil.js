import express, { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { requireAuth, requireRole } from '../auth.js'
import { config } from '../config.js'
import { db } from '../db.js'
import { detectImage, imageUrl, removeImage, saveImage } from '../upload.js'
import { bolehKelolaStruktur, eSuperAdmin } from '../akses.js'
import { periodeSekarang } from './proker.js'

const firstIssue = (parsed) => parsed.error.issues[0]?.message ?? 'Data tidak valid.'
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k)
const now = () => new Date().toISOString()

const KUNCI = { tentang: 'tentang', visi: 'visi', misi: 'misi', sejarah: 'sejarah', filosofiLogo: 'filosofi_logo', periode: 'periode' }

// Versi bahasa Inggris untuk tentang, visi, dan misi disimpan di tabel profil_en (kosong = tampil teks Indonesia).
const KUNCI_EN = ['tentang', 'visi', 'misi']
function bacaProfil() {
  const rows = db.prepare('select kunci, isi from profil').all()
  const m = Object.fromEntries(rows.map((r) => [r.kunci, r.isi]))
  const en = Object.fromEntries(db.prepare('select kunci, isi from profil_en').all().map((r) => [r.kunci, r.isi]))
  const hasil = Object.fromEntries(Object.entries(KUNCI).map(([k, kolom]) => [k, m[kolom] ?? '']))
  for (const k of KUNCI_EN) hasil[k + 'En'] = en[k] ?? ''
  return hasil
}
const strukturOut = (r) => ({
  id: r.id,
  nama: r.nama,
  jabatan: r.jabatan,
  bidang: r.bidang,
  departemen: r.departemen ?? '',
  periode: r.periode ?? '2025-2026',
  fotoUrl: imageUrl(r.foto),
  urutan: r.urutan,
  status: r.status,
  updatedAt: r.updated_at,
})

export const publikProfil = Router()
publikProfil.get('/profil', (_req, res) => res.json(bacaProfil()))
publikProfil.get('/struktur', (req, res) => {
  const periode = String(req.query.periode ?? '').trim()
  if (periode) {
    res.json(db.prepare("select * from struktur where status = 'terbit' and periode = ? order by urutan, nama collate nocase").all(periode).map(strukturOut))
  } else {
    res.json(db.prepare("select * from struktur where status = 'terbit' order by urutan, nama collate nocase").all().map(strukturOut))
  }
})

export const kelolaProfil = Router()
kelolaProfil.use(requireAuth)

// Baca struktur: pengurus dan super admin. Ubah struktur diperiksa per baris (lihat cekStruktur).
const pengurusAtauSuperAdmin = (req, res, next) =>
  req.user?.role === 'pengurus' || eSuperAdmin(req.user?.role) ? next() : res.status(403).json({ error: 'Tidak punya akses.' })

// Memastikan pengguna boleh mengubah baris struktur dengan periode tertentu; mengirim 403 bila tidak.
function cekStruktur(req, res, periode) {
  const berjalan = periodeSekarang()
  if (bolehKelolaStruktur(req.user, periode, berjalan)) return true
  const pesan = req.user?.role === 'pengurus' && req.user?.jabatan === 'ketum'
    ? `Ketua Umum hanya dapat mengelola pengurus periode berjalan (${berjalan}).`
    : 'Hanya super admin atau Ketua Umum (periode berjalan) yang dapat mengubah struktur pengurus.'
  res.status(403).json({ error: pesan })
  return false
}

const teks = (maks, nama) => z.string({ error: `${nama} harus berupa teks.` }).trim().max(maks, `${nama} terlalu panjang (maksimal ${maks} huruf).`)
const profilSchema = z.object({
  tentang: teks(1500, 'Pengantar'),
  visi: teks(1000, 'Visi'),
  misi: teks(3000, 'Misi'),
  sejarah: teks(5000, 'Sejarah'),
  filosofiLogo: teks(2000, 'Filosofi logo'),
  periode: teks(20, 'Periode'),
  tentangEn: teks(1500, 'Pengantar (English)').default(''),
  visiEn: teks(1000, 'Visi (English)').default(''),
  misiEn: teks(3000, 'Misi (English)').default(''),
}).partial()

kelolaProfil.get('/profil', requireRole('pengurus'), (_req, res) => res.json(bacaProfil()))
// Profil HMSI tampil publik: diubah hanya oleh Ketua Umum, Sekretaris Umum, Bendahara, dan Super Admin.
const pengubahProfil = (req, res, next) =>
  eSuperAdmin(req.user.role) || ['ketum', 'sekum', 'bendahara'].includes(req.user.jabatan)
    ? next()
    : res.status(403).json({ error: 'Profil HMSI hanya dapat diubah Ketua Umum, Sekretaris Umum, atau Bendahara.' })
kelolaProfil.put('/profil', requireRole('pengurus'), pengubahProfil, (req, res) => {
  const parsed = profilSchema.safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const up = db.prepare("insert into profil (kunci, isi, updated_at) values (?,?,?) on conflict(kunci) do update set isi = excluded.isi, updated_at = excluded.updated_at")
  db.transaction(() => {
    for (const [k, kolom] of Object.entries(KUNCI)) if (has(parsed.data, k) && parsed.data[k] !== undefined) up.run(kolom, parsed.data[k], now())
    const upEn = db.prepare('insert into profil_en (kunci, isi) values (?,?) on conflict(kunci) do update set isi = excluded.isi')
    for (const k of KUNCI_EN) if (has(parsed.data, k + 'En') && parsed.data[k + 'En'] !== undefined) upEn.run(k, parsed.data[k + 'En'])
  })()
  res.json(bacaProfil())
})

const strukturFields = {
  nama: z.string().trim().min(2, 'Nama minimal 2 huruf.').max(120),
  jabatan: z.string().trim().min(2, 'Jabatan minimal 2 huruf.').max(80),
  bidang: z.string().trim().max(80),
  departemen: z.string().trim().max(120).optional(),
  periode: z.string().trim().max(20).optional(),
  urutan: z.number({ error: 'Urutan harus berupa angka.' }).int('Urutan harus bilangan bulat.').min(0, 'Urutan tidak boleh negatif.').max(9999, 'Urutan terlalu besar.'),
  status: z.enum(['draf', 'terbit'], { error: 'Status harus draf atau terbit.' }),
}

kelolaProfil.get('/struktur', pengurusAtauSuperAdmin, (_req, res) => res.json(db.prepare('select * from struktur order by urutan, nama collate nocase').all().map(strukturOut)))
kelolaProfil.post('/struktur', pengurusAtauSuperAdmin, (req, res) => {
  const parsed = z.object({ ...strukturFields, bidang: strukturFields.bidang.default(''), urutan: strukturFields.urutan.default(100), status: strukturFields.status.default('draf') }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  if (!cekStruktur(req, res, d.periode ?? '2025-2026')) return
  const id = randomUUID()
  db.prepare('insert into struktur (id, nama, jabatan, bidang, departemen, periode, urutan, status) values (?,?,?,?,?,?,?,?)').run(
    id,
    d.nama,
    d.jabatan,
    d.bidang,
    d.departemen ?? '',
    d.periode ?? '2025-2026',
    d.urutan,
    d.status,
  )
  res.status(201).json(strukturOut(db.prepare('select * from struktur where id = ?').get(id)))
})
kelolaProfil.patch('/struktur/:id', pengurusAtauSuperAdmin, (req, res) => {
  const cur = db.prepare('select * from struktur where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Pengurus tidak ditemukan.' })
  if (!cekStruktur(req, res, cur.periode ?? '2025-2026')) return
  const parsed = z.object(strukturFields).partial().safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  if (d.periode !== undefined && !cekStruktur(req, res, d.periode)) return
  db.prepare('update struktur set nama = ?, jabatan = ?, bidang = ?, departemen = ?, periode = ?, urutan = ?, status = ?, updated_at = ? where id = ?').run(
    d.nama ?? cur.nama,
    d.jabatan ?? cur.jabatan,
    d.bidang ?? cur.bidang,
    d.departemen ?? cur.departemen ?? '',
    d.periode ?? cur.periode ?? '2025-2026',
    d.urutan ?? cur.urutan,
    d.status ?? cur.status,
    now(),
    cur.id,
  )
  res.json(strukturOut(db.prepare('select * from struktur where id = ?').get(cur.id)))
})
const rawImage = express.raw({ type: () => true, limit: config.maxImageBytes })
kelolaProfil.post('/struktur/:id/foto', pengurusAtauSuperAdmin, (req, res, next) => {
  rawImage(req, res, async (err) => {
    if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'Foto terlalu besar. Maksimal 1 MB.' })
    if (err) return next(err)
    const cur = db.prepare('select * from struktur where id = ?').get(req.params.id)
    if (!cur) return res.status(404).json({ error: 'Pengurus tidak ditemukan.' })
    if (!cekStruktur(req, res, cur.periode ?? '2025-2026')) return
    const buf = req.body
    if (!Buffer.isBuffer(buf) || buf.length === 0) return res.status(400).json({ error: 'Foto kosong.' })
    const type = detectImage(buf)
    if (!type) return res.status(415).json({ error: 'Foto harus PNG, JPEG, WebP, atau SVG.' })
    const file = await saveImage(buf, type)
    if (!file) return res.status(415).json({ error: 'Gambar tidak dapat diproses. Pastikan berkasnya gambar yang valid.' })
    db.prepare('update struktur set foto = ?, updated_at = ? where id = ?').run(file, now(), cur.id)
    removeImage(cur.foto)
    res.json(strukturOut(db.prepare('select * from struktur where id = ?').get(cur.id)))
  })
})
kelolaProfil.delete('/struktur/:id/foto', pengurusAtauSuperAdmin, (req, res) => {
  const cur = db.prepare('select * from struktur where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Pengurus tidak ditemukan.' })
  if (!cekStruktur(req, res, cur.periode ?? '2025-2026')) return
  db.prepare('update struktur set foto = null, updated_at = ? where id = ?').run(now(), cur.id)
  removeImage(cur.foto)
  res.json(strukturOut(db.prepare('select * from struktur where id = ?').get(cur.id)))
})
kelolaProfil.delete('/struktur/:id', pengurusAtauSuperAdmin, (req, res) => {
  const cur = db.prepare('select foto, periode from struktur where id = ?').get(req.params.id)
  if (cur && !cekStruktur(req, res, cur.periode ?? '2025-2026')) return
  const r = db.prepare('delete from struktur where id = ?').run(req.params.id)
  if (r.changes) removeImage(cur?.foto)
  if (!r.changes) return res.status(404).json({ error: 'Pengurus tidak ditemukan.' })
  res.status(204).end()
})
