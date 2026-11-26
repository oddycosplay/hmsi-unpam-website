import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { requireAuth, requireFitur, requireRole } from '../auth.js'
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

// Fase tahap terbit yang namanya memuat kata kunci (mis. "hasil"); null bila tahap itu belum ada.
function faseTahap(kataKunci, hari) {
  const r = db.prepare("select * from tahapan_pemilihan where status = 'terbit' and lower(nama) like ? order by urutan limit 1").get(`%${kataKunci}%`)
  return r ? fase(r, hari) : null
}

const outHasil = (r) => ({
  id: r.id,
  nama: r.nama,
  urutan: r.urutan,
  suaraOnline: r.suara_online,
  suaraOffline: r.suara_offline,
  total: r.suara_online == null && r.suara_offline == null ? null : (r.suara_online ?? 0) + (r.suara_offline ?? 0),
  terpilih: !!r.terpilih,
  status: r.status,
})
const outKetum = (r) => (r && r.nama ? { nama: r.nama, periode: r.periode, foto: r.foto, visi: r.visi, misi: r.misi } : null)

export const publikPemilihan = Router()
publikPemilihan.get('/pemilihan', (_req, res) => {
  const hari = todayWIB()
  res.json(db.prepare("select * from tahapan_pemilihan where status = 'terbit' order by urutan, coalesce(mulai,'9999-99-99')").all().map((r) => out(r, hari)))
})
// Ketua Umum saat ini hanya dibuka saat pendaftaran calon sedang berlangsung.
publikPemilihan.get('/pemilihan/ketum', (_req, res) => {
  const hari = todayWIB()
  const pendaftaranBuka = db
    .prepare("select * from tahapan_pemilihan where status = 'terbit' and lower(nama) like '%daftar%'")
    .all()
    .some((r) => fase(r, hari) === 'berlangsung')
  if (!pendaftaranBuka) return res.json(null)
  res.json(outKetum(db.prepare("select * from ketum_pemilihan where id = 'saat-ini'").get()))
})
// Hasil hanya dibuka saat tahap yang namanya memuat "hasil" sudah berlangsung atau selesai.
publikPemilihan.get('/pemilihan/hasil', (_req, res) => {
  const tahap = faseTahap('hasil', todayWIB())
  if (tahap !== 'berlangsung' && tahap !== 'selesai') return res.json({ dibuka: false, tahap, items: [], terpilih: null })
  const items = db.prepare("select * from hasil_calon_pemilihan where status = 'terbit' order by urutan, nama").all().map(outHasil)
  res.json({ dibuka: true, tahap, items, terpilih: items.find((i) => i.terpilih) ?? null })
})

export const kelolaPemilihan = Router()
kelolaPemilihan.use(requireAuth, requireRole('pengurus'))
// Pemeriksaan fitur dibatasi ke jalur milik router ini: router-router /api/kelola berbagi jalur, jadi use() tanpa jalur ikut menutup rute lain.
kelolaPemilihan.use(['/pemilihan', '/hasil-pemilihan', '/ketum-pemilihan'], requireFitur('/dashboard/pengurus/pemilihan'))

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

// Perolehan suara per calon: suara online dan offline, serta calon yang terpilih.
const suara = (label) =>
  z.number({ error: `${label} harus berupa angka.` }).int(`${label} harus bilangan bulat.`).min(0, `${label} tidak boleh negatif.`).nullish().transform((v) => v ?? null)
const hasilFields = {
  nama: z.string().trim().min(3, 'Nama calon minimal 3 huruf.').max(100),
  suaraOnline: suara('Suara online'),
  suaraOffline: suara('Suara offline'),
  terpilih: z.boolean({ error: 'Terpilih harus benar atau salah.' }),
  urutan: fields.urutan,
  status: fields.status,
}

kelolaPemilihan.get('/hasil-pemilihan', (_req, res) => {
  res.json(db.prepare('select * from hasil_calon_pemilihan order by urutan, nama').all().map(outHasil))
})
kelolaPemilihan.post('/hasil-pemilihan', (req, res) => {
  const schema = z.object({ ...hasilFields, terpilih: hasilFields.terpilih.default(false), urutan: fields.urutan.default(100), status: fields.status.default('draf') })
  const parsed = schema.safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const id = randomUUID()
  db.transaction(() => {
    if (d.terpilih) db.prepare('update hasil_calon_pemilihan set terpilih = 0').run()
    db.prepare('insert into hasil_calon_pemilihan (id, nama, suara_online, suara_offline, terpilih, urutan, status) values (?,?,?,?,?,?,?)').run(id, d.nama, d.suaraOnline, d.suaraOffline, d.terpilih ? 1 : 0, d.urutan, d.status)
  })()
  res.status(201).json(outHasil(db.prepare('select * from hasil_calon_pemilihan where id = ?').get(id)))
})
kelolaPemilihan.patch('/hasil-pemilihan/:id', (req, res) => {
  const cur = db.prepare('select * from hasil_calon_pemilihan where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Calon tidak ditemukan.' })
  const body = req.body ?? {}
  const parsed = z.object(hasilFields).partial().safeParse(body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const p = parsed.data
  const d = {
    nama: p.nama ?? cur.nama,
    suaraOnline: has(body, 'suaraOnline') ? p.suaraOnline : cur.suara_online,
    suaraOffline: has(body, 'suaraOffline') ? p.suaraOffline : cur.suara_offline,
    terpilih: p.terpilih ?? !!cur.terpilih,
    urutan: p.urutan ?? cur.urutan,
    status: p.status ?? cur.status,
  }
  db.transaction(() => {
    if (d.terpilih) db.prepare('update hasil_calon_pemilihan set terpilih = 0 where id != ?').run(cur.id)
    db.prepare('update hasil_calon_pemilihan set nama=?, suara_online=?, suara_offline=?, terpilih=?, urutan=?, status=?, updated_at=? where id=?').run(d.nama, d.suaraOnline, d.suaraOffline, d.terpilih ? 1 : 0, d.urutan, d.status, now(), cur.id)
  })()
  res.json(outHasil(db.prepare('select * from hasil_calon_pemilihan where id = ?').get(cur.id)))
})
kelolaPemilihan.delete('/hasil-pemilihan/:id', (req, res) => {
  const r = db.prepare('delete from hasil_calon_pemilihan where id = ?').run(req.params.id)
  if (!r.changes) return res.status(404).json({ error: 'Calon tidak ditemukan.' })
  res.status(204).end()
})

// Ketua Umum yang sedang menjabat, ditampilkan saat pendaftaran calon dibuka.
const ketumFields = {
  nama: z.string().trim().max(120, 'Nama terlalu panjang (maksimal 120 huruf).'),
  periode: z.string().trim().max(40, 'Periode terlalu panjang.'),
  foto: z.string().trim().max(500, 'Alamat foto terlalu panjang.'),
  visi: z.string().trim().max(3000, 'Visi terlalu panjang (maksimal 3000 huruf).'),
  misi: z.string().trim().max(5000, 'Misi terlalu panjang (maksimal 5000 huruf).'),
}
kelolaPemilihan.get('/ketum-pemilihan', (_req, res) => {
  const r = db.prepare("select * from ketum_pemilihan where id = 'saat-ini'").get()
  res.json(r ? { nama: r.nama, periode: r.periode, foto: r.foto, visi: r.visi, misi: r.misi } : { nama: '', periode: '', foto: '', visi: '', misi: '' })
})
kelolaPemilihan.put('/ketum-pemilihan', (req, res) => {
  const parsed = z.object(ketumFields).safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  db.prepare(`insert into ketum_pemilihan (id, nama, periode, foto, visi, misi, updated_at) values ('saat-ini',?,?,?,?,?,?)
    on conflict(id) do update set nama=excluded.nama, periode=excluded.periode, foto=excluded.foto, visi=excluded.visi, misi=excluded.misi, updated_at=excluded.updated_at`)
    .run(d.nama, d.periode, d.foto, d.visi, d.misi, now())
  res.json(d)
})
