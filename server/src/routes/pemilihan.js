import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { requireAuth, requireRole } from '../auth.js'
import { db } from '../db.js'

const firstIssue = (parsed) => parsed.error.issues[0]?.message ?? 'Data tidak valid.'
const now = () => new Date().toISOString()
const todayWIB = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())

// Fase dihitung dari tanggal, supaya tidak perlu diubah tangan setiap hari.
function fase(r, hari) {
  if (!r.mulai) return 'belum'
  const akhir = r.selesai ?? r.mulai
  if (hari < r.mulai) return 'akan'
  if (hari > akhir) return 'selesai'
  return 'berlangsung'
}
const out = (r, hari = todayWIB()) => ({
  id: r.id,
  nama: r.nama,
  urutan: r.urutan,
  mulai: r.mulai ?? undefined,
  selesai: r.selesai ?? undefined,
  keterangan: r.keterangan,
  status: r.status,
  fase: fase(r, hari),
  updatedAt: r.updated_at,
})

export const publikPemilihan = Router()
publikPemilihan.get('/pemilihan', (_req, res) => {
  const hari = todayWIB()
  res.json(db.prepare("select * from tahapan_pemilihan where status = 'terbit' order by urutan, coalesce(mulai,'9999-99-99')").all().map((r) => out(r, hari)))
})

export const kelolaPemilihan = Router()
kelolaPemilihan.use(requireAuth, requireRole('pengurus'))

const tanggal = z
  .string({ error: 'Tanggal harus berupa teks.' })
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal harus berformat TTTT-BB-HH.')
  .refine((v) => {
    const d = new Date(`${v}T00:00:00Z`)
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v
  }, 'Tanggal tidak valid.')
  .nullish()
  .transform((v) => v || null)

const fields = {
  nama: z.string().trim().min(3, 'Nama tahap minimal 3 huruf.').max(100),
  urutan: z.number({ error: 'Urutan harus berupa angka.' }).int('Urutan harus bilangan bulat.').min(0, 'Urutan tidak boleh negatif.').max(9999, 'Urutan terlalu besar.'),
  mulai: tanggal,
  selesai: tanggal,
  keterangan: z.string().trim().max(1000, 'Keterangan terlalu panjang (maksimal 1000 huruf).'),
  status: z.enum(['draf', 'terbit'], { error: 'Status harus draf atau terbit.' }),
}
const urutanRentang = (d) => (d.selesai && !d.mulai ? 'Isi tanggal mulai bila tanggal selesai diisi.' : d.mulai && d.selesai && d.selesai < d.mulai ? 'Tanggal selesai tidak boleh sebelum tanggal mulai.' : null)
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k)

kelolaPemilihan.get('/pemilihan', (_req, res) => {
  const hari = todayWIB()
  res.json(db.prepare("select * from tahapan_pemilihan order by urutan, coalesce(mulai,'9999-99-99')").all().map((r) => out(r, hari)))
})
kelolaPemilihan.post('/pemilihan', (req, res) => {
  const schema = z.object({ ...fields, urutan: fields.urutan.default(100), keterangan: fields.keterangan.default(''), status: fields.status.default('draf') })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const salah = urutanRentang(d)
  if (salah) return res.status(400).json({ error: salah })
  const id = randomUUID()
  db.prepare('insert into tahapan_pemilihan (id, nama, urutan, mulai, selesai, keterangan, status) values (?,?,?,?,?,?,?)').run(id, d.nama, d.urutan, d.mulai, d.selesai, d.keterangan, d.status)
  res.status(201).json(out(db.prepare('select * from tahapan_pemilihan where id = ?').get(id)))
})
kelolaPemilihan.patch('/pemilihan/:id', (req, res) => {
  const cur = db.prepare('select * from tahapan_pemilihan where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Tahap tidak ditemukan.' })
  const body = req.body ?? {}
  const parsed = z.object(fields).partial().safeParse(body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const p = parsed.data
  const d = {
    nama: p.nama ?? cur.nama,
    urutan: p.urutan ?? cur.urutan,
    mulai: has(body, 'mulai') ? p.mulai : cur.mulai,
    selesai: has(body, 'selesai') ? p.selesai : cur.selesai,
    keterangan: p.keterangan ?? cur.keterangan,
    status: p.status ?? cur.status,
  }
  const salah = urutanRentang(d)
  if (salah) return res.status(400).json({ error: salah })
  db.prepare('update tahapan_pemilihan set nama=?, urutan=?, mulai=?, selesai=?, keterangan=?, status=?, updated_at=? where id=?').run(d.nama, d.urutan, d.mulai, d.selesai, d.keterangan, d.status, now(), cur.id)
  res.json(out(db.prepare('select * from tahapan_pemilihan where id = ?').get(cur.id)))
})
kelolaPemilihan.delete('/pemilihan/:id', (req, res) => {
  const r = db.prepare('delete from tahapan_pemilihan where id = ?').run(req.params.id)
  if (!r.changes) return res.status(404).json({ error: 'Tahap tidak ditemukan.' })
  res.status(204).end()
})
