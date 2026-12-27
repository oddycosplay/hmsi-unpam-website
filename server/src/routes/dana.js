import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { requireAuth, requireFitur, requireRole } from '../auth.js'
import { db } from '../db.js'

if (!db.prepare("select 1 from pragma_table_info('dana') where name = 'lingkup'").get()) {
  db.exec("alter table dana add column lingkup text not null default 'eksternal'")
}

// Transparansi penggalangan dana: kampanye, pemasukan, dan penggunaan dana yang bisa dilihat publik.
export const publik = Router()
export const kelola = Router()
kelola.use(requireAuth, requireRole('pengurus'))
// Pemeriksaan fitur dibatasi ke jalur milik router ini: router-router /api/kelola berbagi jalur, jadi use() tanpa jalur ikut menutup rute lain.
kelola.use(['/dana'], requireFitur('/dashboard/pengurus/dana', '/dashboard/pengurus/keuangan'))

// Nomor rekening donasi tampil di halaman publik & laporan internal khusus Bendahara Umum.
const adalahBendahara = (user) =>
  Boolean(user && (user.role === 'super_admin' || (user.role === 'pengurus' && user.jabatan === 'bendahara')))
const hanyaBendahara = (req, res, next) =>
  adalahBendahara(req.user)
    ? next()
    : res.status(403).json({ error: 'Penggalangan dana hanya dapat diubah Bendahara.' })

const now = () => new Date().toISOString()
const todayWIB = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())
const has = (o, k) => Object.prototype.hasOwnProperty.call(o ?? {}, k)
const firstIssue = (p) => p.error.issues[0]?.message ?? 'Data tidak valid.'

const tgl = (pesan = 'Tanggal harus berformat TTTT-BB-HH.') =>
  z.string({ error: 'Tanggal harus berupa teks.' }).regex(/^\d{4}-\d{2}-\d{2}$/, pesan).refine((v) => {
    const d = new Date(`${v}T00:00:00Z`)
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v
  }, 'Tanggal tidak valid.')
const tglOpsional = tgl().or(z.literal('')).nullish().transform((v) => v || null)
const rupiah = z.number({ error: 'Jumlah harus berupa angka.' }).int('Jumlah harus bilangan bulat rupiah.').min(1, 'Jumlah minimal Rp 1.').max(10_000_000_000, 'Jumlah terlalu besar.')

const kampanyeFields = {
  judul: z.string().trim().min(3, 'Judul minimal 3 huruf.').max(150, 'Judul maksimal 150 huruf.'),
  deskripsi: z.string().trim().max(2000, 'Deskripsi maksimal 2.000 huruf.'),
  target: rupiah.nullish().transform((v) => v ?? null),
  mulai: tgl(),
  selesai: tglOpsional,
  infoRekening: z.string().trim().max(300, 'Info rekening maksimal 300 huruf.'),
  ditutup: z.boolean({ error: 'Penanda ditutup harus true atau false.' }),
  status: z.enum(['draf', 'terbit'], { error: 'Status harus draf atau terbit.' }),
  lingkup: z.enum(['eksternal', 'internal'], { error: 'Lingkup harus eksternal atau internal.' }),
}

function total(id) {
  const r = db.prepare("select coalesce(sum(case when jenis='masuk' then jumlah end),0) as masuk, coalesce(sum(case when jenis='keluar' then jumlah end),0) as keluar, coalesce(sum(case when jenis='masuk' then 1 end),0) as donatur from dana_mutasi where dana_id = ?").get(id)
  return { terkumpul: r.masuk, terpakai: r.keluar, sisa: r.masuk - r.keluar, jumlahDonasi: r.donatur }
}
function fase(r, hari) {
  if (r.ditutup) return 'selesai'
  if (r.mulai > hari) return 'akan'
  if (r.selesai && r.selesai < hari) return 'selesai'
  return 'berjalan'
}
const out = (r, hari = todayWIB()) => ({
  id: r.id, judul: r.judul, deskripsi: r.deskripsi, target: r.target ?? undefined, mulai: r.mulai, selesai: r.selesai ?? undefined,
  infoRekening: r.info_rekening, ditutup: Boolean(r.ditutup), fase: fase(r, hari), status: r.status, lingkup: r.lingkup === 'internal' ? 'internal' : 'eksternal', ...total(r.id),
})
const mutOut = (m, privat) => ({
  id: m.id, jenis: m.jenis, tanggal: m.tanggal, jumlah: m.jumlah, keterangan: m.keterangan,
  pihak: m.jenis === 'masuk' && !m.tampil_nama && !privat ? 'Anonim' : m.pihak,
  ...(privat ? { tampilNama: Boolean(m.tampil_nama) } : {}),
})
const mutasi = (id, privat) => db.prepare('select * from dana_mutasi where dana_id = ? order by tanggal desc, created_at desc').all(id).map((m) => mutOut(m, privat))

publik.get('/dana', (_req, res) => {
  const hari = todayWIB()
  res.json(db.prepare("select * from dana where status = 'terbit' and coalesce(lingkup, 'eksternal') = 'eksternal' order by mulai desc, judul collate nocase").all().map((r) => {
    const { status: _s, lingkup: _l, ...o } = out(r, hari)
    return o
  }))
})
publik.get('/dana/:id', (req, res) => {
  const r = db.prepare("select * from dana where id = ? and status = 'terbit' and coalesce(lingkup, 'eksternal') = 'eksternal'").get(req.params.id)
  if (!r) return res.status(404).json({ error: 'Penggalangan dana tidak ditemukan.' })
  const { status: _s, lingkup: _l, ...o } = out(r)
  res.json({ ...o, mutasi: mutasi(r.id, false) })
})

kelola.get('/dana', (req, res) => {
  const hari = todayWIB()
  const sql = adalahBendahara(req.user)
    ? 'select * from dana order by mulai desc, judul collate nocase'
    : "select * from dana where coalesce(lingkup, 'eksternal') = 'eksternal' order by mulai desc, judul collate nocase"
  res.json(db.prepare(sql).all().map((r) => out(r, hari)))
})
kelola.get('/dana/:id', (req, res) => {
  const r = db.prepare('select * from dana where id = ?').get(req.params.id)
  if (!r) return res.status(404).json({ error: 'Penggalangan dana tidak ditemukan.' })
  if (r.lingkup === 'internal' && !adalahBendahara(req.user)) {
    return res.status(403).json({ error: 'Laporan dana internal khusus Bendahara Umum.' })
  }
  res.json({ ...out(r), mutasi: mutasi(r.id, true) })
})
const cekRentang = (mulai, selesai) => (selesai && selesai < mulai ? 'Tanggal selesai tidak boleh sebelum tanggal mulai.' : null)
kelola.post('/dana', hanyaBendahara, (req, res) => {
  const parsed = z.object({ ...kampanyeFields, deskripsi: kampanyeFields.deskripsi.default(''), infoRekening: kampanyeFields.infoRekening.default(''), ditutup: kampanyeFields.ditutup.default(false), status: kampanyeFields.status.default('draf'), lingkup: kampanyeFields.lingkup.default('eksternal') }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  if (d.lingkup === 'internal' && d.status === 'terbit') {
    return res.status(400).json({ error: 'Laporan dana internal khusus Bendahara dan tidak boleh dipublikasikan untuk umum.' })
  }
  const salah = cekRentang(d.mulai, d.selesai)
  if (salah) return res.status(400).json({ error: salah })
  const id = randomUUID()
  db.prepare('insert into dana (id, judul, deskripsi, target, mulai, selesai, info_rekening, ditutup, status, lingkup, penulis_id) values (?,?,?,?,?,?,?,?,?,?,?)').run(id, d.judul, d.deskripsi, d.target, d.mulai, d.selesai, d.infoRekening, d.ditutup ? 1 : 0, d.status, d.lingkup, req.user.id)
  res.status(201).json(out(db.prepare('select * from dana where id = ?').get(id)))
})
kelola.patch('/dana/:id', hanyaBendahara, (req, res) => {
  const cur = db.prepare('select * from dana where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Penggalangan dana tidak ditemukan.' })
  const body = req.body ?? {}
  const parsed = z.object(kampanyeFields).partial().safeParse(body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const p = parsed.data
  const lingkup = p.lingkup ?? (cur.lingkup || 'eksternal')
  const statusBaru = p.status ?? (lingkup === 'internal' ? 'draf' : cur.status)
  if (lingkup === 'internal' && statusBaru === 'terbit') {
    return res.status(400).json({ error: 'Laporan dana internal khusus Bendahara dan tidak boleh dipublikasikan untuk umum.' })
  }
  const mulai = p.mulai ?? cur.mulai
  const selesai = has(body, 'selesai') ? p.selesai : cur.selesai
  const salah = cekRentang(mulai, selesai)
  if (salah) return res.status(400).json({ error: salah })
  db.prepare('update dana set judul=?, deskripsi=?, target=?, mulai=?, selesai=?, info_rekening=?, ditutup=?, status=?, lingkup=?, updated_at=? where id=?').run(
    p.judul ?? cur.judul, p.deskripsi ?? cur.deskripsi, has(body, 'target') ? p.target : cur.target, mulai, selesai, p.infoRekening ?? cur.info_rekening, (p.ditutup ?? Boolean(cur.ditutup)) ? 1 : 0, statusBaru, lingkup, now(), cur.id,
  )
  res.json(out(db.prepare('select * from dana where id = ?').get(cur.id)))
})
kelola.delete('/dana/:id', hanyaBendahara, (req, res) => {
  const r = db.prepare('delete from dana where id = ?').run(req.params.id)
  if (!r.changes) return res.status(404).json({ error: 'Penggalangan dana tidak ditemukan.' })
  res.status(204).end()
})

const mutFields = {
  jenis: z.enum(['masuk', 'keluar'], { error: 'Jenis harus masuk atau keluar.' }),
  tanggal: tgl(),
  pihak: z.string().trim().max(100, 'Nama maksimal 100 huruf.'),
  jumlah: rupiah,
  keterangan: z.string().trim().max(300, 'Keterangan maksimal 300 huruf.'),
  tampilNama: z.boolean({ error: 'Pilihan tampilkan nama harus true atau false.' }),
}
// Saldo tidak boleh negatif: pengeluaran tidak boleh melebihi dana yang masuk.
function saldoSetelah(danaId, tanpaId, jenis, jumlah) {
  const t = total(danaId)
  const lama = tanpaId ? db.prepare('select jenis, jumlah from dana_mutasi where id = ?').get(tanpaId) : null
  let masuk = t.terkumpul
  let keluar = t.terpakai
  if (lama) lama.jenis === 'masuk' ? (masuk -= lama.jumlah) : (keluar -= lama.jumlah)
  if (jenis) jenis === 'masuk' ? (masuk += jumlah) : (keluar += jumlah)
  return masuk - keluar
}
const cekTanggal = (t) => (t > todayWIB() ? 'Tanggal transaksi tidak boleh di masa depan.' : null)

kelola.post('/dana/:id/mutasi', hanyaBendahara, (req, res) => {
  const dana = db.prepare('select * from dana where id = ?').get(req.params.id)
  if (!dana) return res.status(404).json({ error: 'Penggalangan dana tidak ditemukan.' })
  const parsed = z.object({ ...mutFields, pihak: mutFields.pihak.default(''), keterangan: mutFields.keterangan.default(''), tampilNama: mutFields.tampilNama.default(false) }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const salah = cekTanggal(d.tanggal) ?? (d.jenis === 'keluar' && !d.keterangan ? 'Isi keterangan penggunaan dana.' : null) ?? (d.jenis === 'keluar' && saldoSetelah(dana.id, null, d.jenis, d.jumlah) < 0 ? 'Pengeluaran melebihi saldo dana yang terkumpul.' : null)
  if (salah) return res.status(400).json({ error: salah })
  const id = randomUUID()
  db.prepare('insert into dana_mutasi (id, dana_id, jenis, tanggal, pihak, jumlah, keterangan, tampil_nama) values (?,?,?,?,?,?,?,?)').run(id, dana.id, d.jenis, d.tanggal, d.pihak, d.jumlah, d.keterangan, d.jenis === 'masuk' && d.tampilNama && d.pihak ? 1 : 0)
  res.status(201).json(mutOut(db.prepare('select * from dana_mutasi where id = ?').get(id), true))
})
kelola.patch('/dana/mutasi/:mid', hanyaBendahara, (req, res) => {
  const cur = db.prepare('select * from dana_mutasi where id = ?').get(req.params.mid)
  if (!cur) return res.status(404).json({ error: 'Catatan tidak ditemukan.' })
  const body = req.body ?? {}
  const parsed = z.object(mutFields).omit({ jenis: true }).partial().safeParse(body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const p = parsed.data
  const d = { tanggal: p.tanggal ?? cur.tanggal, pihak: p.pihak ?? cur.pihak, jumlah: p.jumlah ?? cur.jumlah, keterangan: p.keterangan ?? cur.keterangan, tampil: p.tampilNama ?? Boolean(cur.tampil_nama) }
  const salah = cekTanggal(d.tanggal) ?? (cur.jenis === 'keluar' && !d.keterangan ? 'Isi keterangan penggunaan dana.' : null) ?? (saldoSetelah(cur.dana_id, cur.id, cur.jenis, d.jumlah) < 0 ? 'Perubahan ini membuat saldo dana menjadi negatif.' : null)
  if (salah) return res.status(400).json({ error: salah })
  db.prepare('update dana_mutasi set tanggal=?, pihak=?, jumlah=?, keterangan=?, tampil_nama=? where id=?').run(d.tanggal, d.pihak, d.jumlah, d.keterangan, cur.jenis === 'masuk' && d.tampil && d.pihak ? 1 : 0, cur.id)
  res.json(mutOut(db.prepare('select * from dana_mutasi where id = ?').get(cur.id), true))
})
kelola.delete('/dana/mutasi/:mid', hanyaBendahara, (req, res) => {
  const cur = db.prepare('select * from dana_mutasi where id = ?').get(req.params.mid)
  if (!cur) return res.status(404).json({ error: 'Catatan tidak ditemukan.' })
  if (saldoSetelah(cur.dana_id, cur.id, null, 0) < 0) return res.status(409).json({ error: 'Catatan ini tidak bisa dihapus karena pengeluaran akan melebihi dana yang terkumpul.' })
  db.prepare('delete from dana_mutasi where id = ?').run(cur.id)
  res.status(204).end()
})
