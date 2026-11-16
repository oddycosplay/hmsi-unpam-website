import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { eAdmin, kodeBidangUser } from '../akses.js'
import { requireAuth } from '../auth.js'
import { db } from '../db.js'

export const kendalaRouter = Router()
kendalaRouter.use(requireAuth)

const now = () => new Date().toISOString()
const firstIssue = (p) => p.error.issues[0]?.message ?? 'Data tidak valid.'
const out = (r) => ({ id: r.id, bidang: r.bidang, judul: r.judul, isi: r.isi, pelaporNama: r.pelapor_nama, status: r.status, createdAt: r.created_at })

// Ketua Umum, Pembimbing (pembina), Kaprodi, dan admin melihat semua laporan. Pengurus bidang hanya melihat bidangnya.
const melihatSemua = (u) => eAdmin(u.role) || u.role === 'pembina' || u.role === 'kaprodi' || (u.role === 'pengurus' && u.jabatan === 'ketum')

kendalaRouter.get('/', (req, res) => {
  if (melihatSemua(req.user)) {
    return res.json(db.prepare('select * from laporan_kendala order by created_at desc').all().map(out))
  }
  const bidang = req.user.role === 'pengurus' ? kodeBidangUser(req.user) : null
  if (!bidang) return res.status(403).json({ error: 'Tidak punya akses.' })
  res.json(db.prepare('select * from laporan_kendala where bidang = ? order by created_at desc').all(bidang).map(out))
})

const kendalaSchema = z.object({
  judul: z.string().trim().min(3, 'Judul kendala minimal 3 huruf.').max(150),
  isi: z.string().trim().min(10, 'Jelaskan kendala minimal 10 huruf.').max(2000),
})

// Pelaporan dilakukan pengurus bidang; bidang diambil dari akun, bukan dari isian.
kendalaRouter.post('/', (req, res) => {
  if (req.user.role !== 'pengurus') return res.status(403).json({ error: 'Hanya pengurus bidang yang dapat melaporkan kendala.' })
  const bidang = kodeBidangUser(req.user)
  if (!bidang) return res.status(403).json({ error: 'Akun ini belum punya bidang, sehingga tidak bisa melaporkan kendala.' })
  const parsed = kendalaSchema.safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const id = randomUUID()
  db.prepare('insert into laporan_kendala (id, bidang, judul, isi, pelapor_id, pelapor_nama) values (?,?,?,?,?,?)').run(id, bidang, d.judul, d.isi, req.user.id, req.user.nama)
  res.status(201).json(out(db.prepare('select * from laporan_kendala where id = ?').get(id)))
})

// Tindak lanjut dicatat Ketua Umum (atau admin).
const statusSchema = z.object({ status: z.enum(['baru', 'ditindaklanjuti', 'selesai'], { error: 'Status tidak valid.' }) })
kendalaRouter.patch('/:id/status', (req, res) => {
  if (!(eAdmin(req.user.role) || (req.user.role === 'pengurus' && req.user.jabatan === 'ketum'))) {
    return res.status(403).json({ error: 'Hanya Ketua Umum yang dapat mencatat tindak lanjut kendala.' })
  }
  const parsed = statusSchema.safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const cur = db.prepare('select * from laporan_kendala where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Laporan kendala tidak ditemukan.' })
  db.prepare('update laporan_kendala set status = ?, updated_at = ? where id = ?').run(parsed.data.status, now(), cur.id)
  res.json(out(db.prepare('select * from laporan_kendala where id = ?').get(cur.id)))
})
