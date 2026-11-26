import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { requireAuth } from '../auth.js'
import { db } from '../db.js'
import { BIDANG_BAKU, eSuperAdmin, kodeBidangUser, normalisasiBidang } from '../akses.js'

// To-do per bidang. Dikelola Sekretaris Umum dan Bendahara; dilihat pengurus, Ketua Umum (pemantauan), dan super admin.
db.exec(`
create table if not exists todo (
  id text primary key,
  bidang text not null,
  judul text not null,
  pic text not null default '',
  tenggat text,
  selesai integer not null default 0,
  dibuat_oleh text,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists idx_todo_bidang on todo(bidang);
`)

export const todoRouter = Router()
// Hanya menjaga jalur /todo; tanpa jalur, router ini menolak Admin di semua rute /api/kelola sesudahnya.
todoRouter.use('/todo', requireAuth, (req, res, next) => (req.user.role === 'pengurus' || eSuperAdmin(req.user.role) ? next() : res.status(403).json({ error: 'Tidak punya akses.' })))

const now = () => new Date().toISOString()
const kodeBaku = (teks) => {
  const k = normalisasiBidang(teks) ?? String(teks ?? '').trim().toUpperCase()
  return BIDANG_BAKU.some((b) => b.kode === k) ? k : null
}
const bolehKelola = (u) => eSuperAdmin(u.role) || (u.role === 'pengurus' && (u.jabatan === 'sekum' || u.jabatan === 'bendahara'))
// Kepala bidang dan wakil sekretaris bidang (pengurus tanpa jabatan pimpinan) mengelola to-do bidangnya sendiri.
const kabidBidang = (u) => (u.role === 'pengurus' && !['sekum', 'bendahara', 'ketum'].includes(u.jabatan ?? '') ? kodeBidangUser(u) : null)
const bolehKelolaBidang = (u, kode) => bolehKelola(u) || (kabidBidang(u) !== null && kabidBidang(u) === kode)
const tanggal = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Tenggat harus berformat TTTT-BB-HH.').or(z.literal('')).nullish().transform((v) => v || null)
const fields = {
  judul: z.string().trim().min(3, 'Judul minimal 3 huruf.').max(200),
  pic: z.string().trim().max(100).default(''),
  tenggat: tanggal,
}
const out = (r) => ({ id: r.id, bidang: r.bidang, judul: r.judul, pic: r.pic, tenggat: r.tenggat, selesai: Boolean(r.selesai) })

todoRouter.get('/todo', (req, res) => {
  const kode = kodeBaku(req.query.bidang)
  if (!kode) return res.status(400).json({ error: 'Bidang tidak dikenali.' })
  const rows = db.prepare(`select * from todo where bidang = ? order by selesai, coalesce(tenggat, '9999-99-99'), created_at`).all(kode)
  res.json({ bidang: kode, bisaKelola: bolehKelolaBidang(req.user, kode), items: rows.map(out) })
})

todoRouter.post('/todo', (req, res) => {
  const parsed = z.object({ bidang: z.string(), ...fields }).safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Data tidak valid.' })
  const kode = kodeBaku(parsed.data.bidang)
  if (!kode) return res.status(400).json({ error: 'Bidang tidak dikenali.' })
  if (!bolehKelolaBidang(req.user, kode)) return res.status(403).json({ error: 'Kamu hanya bisa mengelola to-do bidangmu sendiri.' })
  const id = randomUUID()
  db.prepare('insert into todo (id, bidang, judul, pic, tenggat, dibuat_oleh) values (?,?,?,?,?,?)').run(id, kode, parsed.data.judul, parsed.data.pic, parsed.data.tenggat, req.user.id)
  res.status(201).json(out(db.prepare('select * from todo where id = ?').get(id)))
})

todoRouter.patch('/todo/:id', (req, res) => {
  const cur = db.prepare('select * from todo where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'To-do tidak ditemukan.' })
  if (!bolehKelolaBidang(req.user, cur.bidang)) return res.status(403).json({ error: 'Kamu hanya bisa mengubah to-do bidangmu sendiri.' })
  const parsed = z.object({ ...fields, selesai: z.boolean().optional() }).partial().safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Data tidak valid.' })
  const d = parsed.data
  db.prepare('update todo set judul = ?, pic = ?, tenggat = ?, selesai = ?, updated_at = ? where id = ?').run(
    d.judul ?? cur.judul,
    d.pic ?? cur.pic,
    d.tenggat !== undefined ? d.tenggat : cur.tenggat,
    d.selesai === undefined ? cur.selesai : d.selesai ? 1 : 0,
    now(),
    cur.id,
  )
  res.json(out(db.prepare('select * from todo where id = ?').get(cur.id)))
})

todoRouter.delete('/todo/:id', (req, res) => {
  const cur = db.prepare('select bidang from todo where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'To-do tidak ditemukan.' })
  if (!bolehKelolaBidang(req.user, cur.bidang)) return res.status(403).json({ error: 'Kamu hanya bisa menghapus to-do bidangmu sendiri.' })
  const r = db.prepare('delete from todo where id = ?').run(req.params.id)
  if (!r.changes) return res.status(404).json({ error: 'To-do tidak ditemukan.' })
  res.status(204).end()
})
