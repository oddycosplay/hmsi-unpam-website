import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { requireAuth, requireRole } from '../auth.js'
import { db } from '../db.js'

// Pengumuman singkat untuk mahasiswa dan anggota. Berbeda dari berita: boleh disematkan (penting) dan punya masa tampil.
export const publik = Router()
export const kelola = Router()
kelola.use(requireAuth, requireRole('pengurus'))

const now = () => new Date().toISOString()
const todayWIB = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())
const has = (o, k) => Object.prototype.hasOwnProperty.call(o ?? {}, k)
const firstIssue = (p) => p.error.issues[0]?.message ?? 'Data tidak valid.'

const sampai = z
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
  judul: z.string().trim().min(3, 'Judul minimal 3 huruf.').max(150, 'Judul maksimal 150 huruf.'),
  isi: z.string().trim().min(10, 'Isi pengumuman minimal 10 huruf.').max(3000, 'Isi pengumuman maksimal 3.000 huruf.'),
  penting: z.boolean({ error: 'Penanda penting harus true atau false.' }),
  berlakuSampai: sampai,
  gambarUrl: z.string().trim().max(300).or(z.literal('')).nullish().transform((v) => v || null),
  status: z.enum(['draf', 'terbit'], { error: 'Status harus draf atau terbit.' }),
}

const out = (r, hari = todayWIB()) => ({
  id: r.id,
  judul: r.judul,
  isi: r.isi,
  penting: Boolean(r.penting),
  berlakuSampai: r.berlaku_sampai ?? undefined,
  gambarUrl: r.gambar_url ?? undefined,
  status: r.status,
  berakhir: Boolean(r.berlaku_sampai && r.berlaku_sampai < hari),
  terbitAt: r.terbit_at ?? undefined,
  updatedAt: r.updated_at,
})
const ORDER = 'order by penting desc, coalesce(terbit_at, updated_at) desc'

publik.get('/pengumuman', (_req, res) => {
  const hari = todayWIB()
  const rows = db.prepare(`select * from pengumuman where status = 'terbit' and (berlaku_sampai is null or berlaku_sampai >= ?) ${ORDER}`).all(hari)
  res.json(rows.map((r) => {
    const { status: _s, berakhir: _b, ...o } = out(r, hari)
    return o
  }))
})

kelola.get('/pengumuman', (_req, res) => {
  const hari = todayWIB()
  res.json(db.prepare(`select * from pengumuman ${ORDER}`).all().map((r) => out(r, hari)))
})
kelola.post('/pengumuman', (req, res) => {
  const parsed = z.object({ ...fields, penting: fields.penting.default(false), status: fields.status.default('draf') }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const id = randomUUID()
  db.prepare('insert into pengumuman (id, judul, isi, penting, berlaku_sampai, gambar_url, status, terbit_at, penulis_id) values (?,?,?,?,?,?,?,?,?)').run(
    id, d.judul, d.isi, d.penting ? 1 : 0, d.berlakuSampai, d.gambarUrl ?? null, d.status, d.status === 'terbit' ? now() : null, req.user.id,
  )
  res.status(201).json(out(db.prepare('select * from pengumuman where id = ?').get(id)))
})
kelola.patch('/pengumuman/:id', (req, res) => {
  const cur = db.prepare('select * from pengumuman where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Pengumuman tidak ditemukan.' })
  const body = req.body ?? {}
  const parsed = z.object(fields).partial().safeParse(body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const p = parsed.data
  const status = p.status ?? cur.status
  const terbitAt = status === 'terbit' ? (cur.terbit_at ?? now()) : cur.terbit_at
  db.prepare('update pengumuman set judul=?, isi=?, penting=?, berlaku_sampai=?, gambar_url=?, status=?, terbit_at=?, updated_at=? where id=?').run(
    p.judul ?? cur.judul, p.isi ?? cur.isi, (p.penting ?? Boolean(cur.penting)) ? 1 : 0, has(body, 'berlakuSampai') ? p.berlakuSampai : cur.berlaku_sampai, has(body, 'gambarUrl') ? p.gambarUrl : cur.gambar_url, status, terbitAt, now(), cur.id,
  )
  res.json(out(db.prepare('select * from pengumuman where id = ?').get(cur.id)))
})
kelola.delete('/pengumuman/:id', (req, res) => {
  const r = db.prepare('delete from pengumuman where id = ?').run(req.params.id)
  if (!r.changes) return res.status(404).json({ error: 'Pengumuman tidak ditemukan.' })
  res.status(204).end()
})
