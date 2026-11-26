import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { requireAuth, requireRole } from '../auth.js'
import { db } from '../db.js'
import { bolehBacaPesanKontak } from '../akses.js'

// Pesan dari formulir Kontak kami. Publik bisa mengirim; hanya pengurus yang bisa membaca dan menandai status.
db.exec(`
create table if not exists pesan_kontak (
  id text primary key,
  nama text not null,
  email text not null,
  telepon text not null default '',
  subjek text not null default '',
  pesan text not null,
  status text not null default 'baru' check (status in ('baru','dibaca','dibalas')),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists idx_pesan_kontak_status on pesan_kontak(status, created_at);
`)

const now = () => new Date().toISOString()
const firstIssue = (parsed) => parsed.error.issues[0]?.message ?? 'Data tidak valid.'

export const publik = Router()
export const kelola = Router()
kelola.use(requireAuth, requireRole('pengurus'))
kelola.use('/pesan-kontak', (req, res, next) =>
  bolehBacaPesanKontak(req.user) ? next() : res.status(403).json({ error: 'Pesan kontak hanya dapat dibaca BPH serta Ketua Bidang dan Wakil Sekretaris Bidang PAO.' }),
)

const kirimLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Terlalu banyak pesan dikirim. Coba lagi beberapa menit lagi.' },
})

const kontakSchema = z.object({
  nama: z.string().trim().min(2, 'Nama minimal 2 huruf.').max(100, 'Nama maksimal 100 huruf.'),
  email: z.string().trim().toLowerCase().email('Email tidak valid.').max(150, 'Email terlalu panjang.'),
  telepon: z.string().trim().max(30, 'Nomor telepon terlalu panjang.').optional().default(''),
  subjek: z.string().trim().max(120, 'Subjek maksimal 120 huruf.').optional().default(''),
  pesan: z.string().trim().min(10, 'Pesan minimal 10 huruf.').max(2000, 'Pesan maksimal 2.000 huruf.'),
})

publik.post('/kontak', kirimLimiter, (req, res) => {
  const parsed = kontakSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  db.prepare('insert into pesan_kontak (id, nama, email, telepon, subjek, pesan) values (?,?,?,?,?,?)').run(
    randomUUID(),
    d.nama,
    d.email,
    d.telepon,
    d.subjek,
    d.pesan,
  )
  res.status(201).json({ ok: true })
})

const pesanOut = (r) => ({
  id: r.id,
  nama: r.nama,
  email: r.email,
  telepon: r.telepon,
  subjek: r.subjek,
  pesan: r.pesan,
  status: r.status,
  createdAt: r.created_at,
})

kelola.get('/pesan-kontak', (_req, res) => {
  res.json(db.prepare("select * from pesan_kontak order by (status = 'baru') desc, created_at desc limit 300").all().map(pesanOut))
})

const statusSchema = z.object({ status: z.enum(['baru', 'dibaca', 'dibalas'], { error: 'Status tidak valid.' }) })

kelola.patch('/pesan-kontak/:id', (req, res) => {
  const parsed = statusSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const r = db.prepare('update pesan_kontak set status = ?, updated_at = ? where id = ?').run(parsed.data.status, now(), req.params.id)
  if (!r.changes) return res.status(404).json({ error: 'Pesan tidak ditemukan.' })
  res.json(pesanOut(db.prepare('select * from pesan_kontak where id = ?').get(req.params.id)))
})

export default publik
