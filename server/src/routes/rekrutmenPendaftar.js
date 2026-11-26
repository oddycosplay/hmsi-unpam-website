import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { adalahPanelPewawancara, bolehPeriksaBerkasRekrutmen, kodeBidangUser } from '../akses.js'
import { requireAuth } from '../auth.js'
import { db } from '../db.js'

// Pendaftaran, seleksi berkas, wawancara, dan pengumuman hasil Open Recruitment.
export const publik = Router()
export const kelola = Router()
// Data pribadi pelamar: pemeriksa berkas (PAO, Admin) dan panel pewawancara; pengurus BPH lainnya hanya melihat.
kelola.use(['/rekrutmen/pendaftar', '/rekrutmen/pendaftar.csv'], requireAuth, (req, res, next) => {
  if (bolehPeriksaBerkasRekrutmen(req.user) || adalahPanelPewawancara(req.user)) return next()
  if (req.method === 'GET' && req.user.role === 'pengurus' && kodeBidangUser(req.user) === 'BPH') return next()
  return res.status(403).json({ error: 'Data pendaftar hanya dapat dilihat PAO, Admin, dan panel pewawancara.' })
})

const now = () => new Date().toISOString()
const todayWIB = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())
const firstIssue = (p) => p.error.issues[0]?.message ?? 'Data tidak valid.'
const csvCell = (v) => {
  let t = String(v ?? '')
  if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`
  return `"${t.replace(/"/g, '""')}"`
}
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false, message: { error: 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.' } })

const STATUS = ['baru', 'screening', 'wawancara', 'lulus', 'tidak_lulus']
const nim = z.string({ error: 'NIM wajib diisi.' }).trim().regex(/^\d{6,20}$/, 'NIM harus berupa angka 6 sampai 20 digit.')
const email = z.string({ error: 'Email wajib diisi.' }).trim().toLowerCase().email('Format email belum benar.').max(120)

const tautanOpsional = z
  .string()
  .trim()
  .max(500, 'Tautan berkas maksimal 500 huruf.')
  .refine((v) => {
    if (!v) return true
    try {
      const u = new URL(v)
      return u.protocol === 'https:' || u.protocol === 'http:'
    } catch {
      return false
    }
  }, 'Tautan berkas harus diawali http:// atau https://.')
  .optional()
  .default('')

const daftarSchema = z.object({
  nama: z.string({ error: 'Nama wajib diisi.' }).trim().min(2, 'Nama minimal 2 huruf.').max(100, 'Nama maksimal 100 huruf.'),
  nim,
  email,
  bidangId: z.string().max(80).nullish().transform((v) => v || null),
  alasan: z.string({ error: 'Alasan wajib diisi.' }).trim().min(20, 'Alasan bergabung minimal 20 huruf.').max(600, 'Alasan bergabung maksimal 600 huruf.'),
  linkGdrive: tautanOpsional,
  berkasCv: tautanOpsional,
  berkasPortofolio: tautanOpsional,
  berkasSks: tautanOpsional,
})

publik.post('/rekrutmen/daftar', limiter, (req, res) => {
  const parsed = daftarSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const info = db.prepare('select * from rekrutmen where id = 1').get()
  if (info.dibuka !== 1) return res.status(409).json({ error: 'Pendaftaran belum dibuka.' })
  if (info.tutup && info.tutup < todayWIB()) return res.status(409).json({ error: 'Pendaftaran sudah ditutup.' })
  const adaBidang = db.prepare("select count(*) as n from rekrutmen_bidang where status = 'terbit'").get().n > 0
  let bidang = null
  if (adaBidang) {
    if (!d.bidangId) return res.status(400).json({ error: 'Pilih bidang yang kamu minati.' })
    bidang = db.prepare("select * from rekrutmen_bidang where id = ? and status = 'terbit'").get(d.bidangId)
    if (!bidang) return res.status(400).json({ error: 'Bidang yang dipilih tidak tersedia.' })
  }
  if (db.prepare('select 1 from rekrutmen_pendaftar where nim = ?').get(d.nim)) return res.status(409).json({ error: 'NIM ini sudah terdaftar. Cek statusnya di bagian "Cek status pendaftaran".' })
  db.prepare(
    `insert into rekrutmen_pendaftar (id, nama, nim, email, bidang_id, bidang_nama, alasan, link_gdrive, berkas_cv, berkas_portofolio, berkas_sks)
     values (?,?,?,?,?,?,?,?,?,?,?)`,
  ).run(
    randomUUID(),
    d.nama,
    d.nim,
    d.email,
    bidang?.id ?? null,
    bidang?.nama ?? '',
    d.alasan,
    d.linkGdrive || '',
    d.berkasCv || '',
    d.berkasPortofolio || '',
    d.berkasSks || '',
  )
  res.status(201).json({ ok: true })
})

const labelProses = { baru: 'Pendaftaran diterima', screening: 'Sedang diseleksi berkas', wawancara: 'Tahap wawancara' }
publik.post('/rekrutmen/status', limiter, (req, res) => {
  const parsed = z.object({ nim, email }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const r = db.prepare('select * from rekrutmen_pendaftar where nim = ? and email = ?').get(parsed.data.nim, parsed.data.email)
  if (!r) return res.status(404).json({ error: 'Data tidak ditemukan. Periksa NIM dan email yang kamu pakai saat mendaftar.' })
  const umum = db.prepare('select hasil_umum from rekrutmen where id = 1').get().hasil_umum === 1
  const selesai = r.status === 'lulus' || r.status === 'tidak_lulus'
  const hasil = umum && selesai ? (r.status === 'lulus' ? 'diterima' : 'belum_diterima') : null
  res.json({
    nama: r.nama,
    bidang: r.bidang_nama || undefined,
    diajukan: r.created_at,
    hasil,
    statusBerkas: r.status_berkas ?? 'menunggu',
    catatanBerkas: r.catatan_berkas || undefined,
    cekCv: r.cek_cv === 1,
    cekPortofolio: r.cek_portofolio === 1,
    cekSks: r.cek_sks === 1,
    linkGdrive: r.link_gdrive || '',
    berkasCv: r.berkas_cv || '',
    berkasPortofolio: r.berkas_portofolio || '',
    berkasSks: r.berkas_sks || '',
    label:
      r.status_berkas === 'revisi'
        ? 'Berkas perlu direvisi — silakan perbarui tautan berkasmu'
        : hasil === 'diterima'
          ? 'Selamat, kamu diterima'
          : hasil === 'belum_diterima'
            ? 'Belum diterima pada periode ini'
            : selesai
              ? 'Seleksi selesai, hasil belum diumumkan'
              : labelProses[r.status],
  })
})

publik.patch('/rekrutmen/revisi', limiter, (req, res) => {
  const parsed = z
    .object({
      nim,
      email,
      linkGdrive: tautanOpsional,
      berkasCv: tautanOpsional,
      berkasPortofolio: tautanOpsional,
      berkasSks: tautanOpsional,
    })
    .safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const r = db.prepare('select * from rekrutmen_pendaftar where nim = ? and email = ?').get(d.nim, d.email)
  if (!r) return res.status(404).json({ error: 'Data pendaftar tidak ditemukan.' })
  if (r.status_berkas !== 'revisi') return res.status(409).json({ error: 'Berkasmu tidak sedang dalam status perlu revisi.' })
  db.prepare(
    `update rekrutmen_pendaftar set link_gdrive = ?, berkas_cv = ?, berkas_portofolio = ?, berkas_sks = ?, status_berkas = 'menunggu', updated_at = ? where id = ?`,
  ).run(d.linkGdrive || '', d.berkasCv || '', d.berkasPortofolio || '', d.berkasSks || '', now(), r.id)
  res.json({ ok: true })
})

const out = (r) => {
  const panel = db
    .prepare('select pewawancara_nama, peran_pewawancara, keputusan, catatan, updated_at from rekrutmen_wawancara_panel where pendaftar_id = ? order by updated_at desc')
    .all(r.id)
    .map((p) => ({ nama: p.pewawancara_nama, peran: p.peran_pewawancara, keputusan: p.keputusan, catatan: p.catatan, waktu: p.updated_at }))
  return {
    id: r.id,
    nama: r.nama,
    nim: r.nim,
    email: r.email,
    bidangId: r.bidang_id ?? undefined,
    bidang: r.bidang_nama,
    alasan: r.alasan,
    linkGdrive: r.link_gdrive || undefined,
    berkasCv: r.berkas_cv || undefined,
    berkasPortofolio: r.berkas_portofolio || undefined,
    berkasSks: r.berkas_sks || undefined,
    cekCv: r.cek_cv === 1,
    cekPortofolio: r.cek_portofolio === 1,
    cekSks: r.cek_sks === 1,
    statusBerkas: r.status_berkas ?? 'menunggu',
    catatanBerkas: r.catatan_berkas || undefined,
    pemeriksaBerkasNama: r.pemeriksa_berkas_nama || undefined,
    keputusanWawancara: r.keputusan_wawancara ?? 'menunggu',
    catatanWawancara: r.catatan_wawancara || undefined,
    pewawancaraNama: r.pewawancara_nama || undefined,
    panelWawancara: panel,
    status: r.status,
    catatan: r.catatan,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }
}

function daftar(req) {
  const q = String(req.query.q ?? '').trim().slice(0, 60)
  const where = []
  const args = []
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, '\\$&')}%`
    where.push("(nama like ? escape '\\' or nim like ? escape '\\' or email like ? escape '\\')")
    args.push(like, like, like)
  }
  if (req.query.bidang) { where.push('bidang_id = ?'); args.push(String(req.query.bidang)) }
  if (STATUS.includes(String(req.query.status))) { where.push('status = ?'); args.push(String(req.query.status)) }
  return db.prepare(`select * from rekrutmen_pendaftar ${where.length ? `where ${where.join(' and ')}` : ''} order by created_at desc`).all(...args)
}

kelola.get('/rekrutmen/pendaftar', (req, res) => {
  const items = daftar(req).map(out)
  const bidang = db.prepare('select b.id, b.nama, b.kuota, (select count(*) from rekrutmen_pendaftar p where p.bidang_id = b.id) as total, (select count(*) from rekrutmen_pendaftar p where p.bidang_id = b.id and p.status = \'lulus\') as lulus from rekrutmen_bidang b order by b.urutan, b.nama collate nocase').all()
  const perStatus = Object.fromEntries(STATUS.map((s) => [s, db.prepare('select count(*) as n from rekrutmen_pendaftar where status = ?').get(s).n]))
  res.json({ items, bidang: bidang.map((b) => ({ id: b.id, nama: b.nama, kuota: b.kuota ?? undefined, total: b.total, lulus: b.lulus })), perStatus })
})
kelola.get('/rekrutmen/pendaftar.csv', (req, res) => {
  const rows = daftar(req)
  const lines = [['No', 'Nama', 'NIM', 'Email', 'Bidang', 'Status', 'Alasan', 'Catatan', 'Mendaftar'].map(csvCell).join(',')]
  rows.forEach((r, i) => lines.push([i + 1, r.nama, r.nim, r.email, r.bidang_nama, r.status, r.alasan, r.catatan, r.created_at].map(csvCell).join(',')))
  res.set('Content-Type', 'text/csv; charset=utf-8')
  res.set('Content-Disposition', 'attachment; filename="pendaftar_rekrutmen.csv"')
  res.send(`﻿${lines.join('\r\n')}\r\n`)
})
kelola.patch('/rekrutmen/pendaftar/:id', (req, res) => {
  const cur = db.prepare('select * from rekrutmen_pendaftar where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Pendaftar tidak ditemukan.' })
  const parsed = z.object({
    status: z.enum(STATUS, { error: 'Status seleksi tidak valid.' }),
    catatan: z.string().trim().max(500, 'Catatan maksimal 500 huruf.'),
  }).partial().safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const p = parsed.data
  const status = p.status ?? cur.status
  const umum = db.prepare('select hasil_umum from rekrutmen where id = 1').get().hasil_umum === 1
  if (umum && status !== cur.status && (cur.status === 'lulus' || cur.status === 'tidak_lulus')) return res.status(409).json({ error: 'Hasil sudah diumumkan. Batalkan pengumuman hasil dulu bila ingin mengubah keputusan.' })
  db.prepare('update rekrutmen_pendaftar set status=?, catatan=?, updated_at=? where id=?').run(status, p.catatan ?? cur.catatan, now(), cur.id)
  res.json(out(db.prepare('select * from rekrutmen_pendaftar where id = ?').get(cur.id)))
})
kelola.post('/rekrutmen/pendaftar/:id/berkas', (req, res) => {
  if (!bolehPeriksaBerkasRekrutmen(req.user)) {
    return res.status(403).json({ error: 'Hanya PAO atau Admin yang berwenang memeriksa kelengkapan berkas rekrutmen.' })
  }
  const cur = db.prepare('select * from rekrutmen_pendaftar where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Pendaftar tidak ditemukan.' })
  const parsed = z
    .object({
      cekCv: z.boolean().optional(),
      cekPortofolio: z.boolean().optional(),
      cekSks: z.boolean().optional(),
      statusBerkas: z.enum(['menunggu', 'terima', 'revisi', 'tolak'], { error: 'Status berkas tidak valid.' }),
      catatanBerkas: z.string().trim().max(500).optional(),
    })
    .safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  if ((d.statusBerkas === 'revisi' || d.statusBerkas === 'tolak') && (!d.catatanBerkas || d.catatanBerkas.length < 3)) {
    return res.status(400).json({ error: 'Catatan pemeriksaan berkas wajib diisi minimal 3 huruf bila diminta revisi atau ditolak.' })
  }
  const statusSeleksi =
    d.statusBerkas === 'terima' && (cur.status === 'baru' || cur.status === 'screening')
      ? 'wawancara'
      : d.statusBerkas === 'tolak'
        ? 'tidak_lulus'
        : d.statusBerkas === 'revisi' && cur.status === 'baru'
          ? 'screening'
          : cur.status
  db.prepare(
    `update rekrutmen_pendaftar set
      cek_cv = ?, cek_portofolio = ?, cek_sks = ?,
      status_berkas = ?, catatan_berkas = ?,
      pemeriksa_berkas_id = ?, pemeriksa_berkas_nama = ?,
      status = ?, updated_at = ?
     where id = ?`,
  ).run(
    (d.cekCv ?? cur.cek_cv === 1) ? 1 : 0,
    (d.cekPortofolio ?? cur.cek_portofolio === 1) ? 1 : 0,
    (d.cekSks ?? cur.cek_sks === 1) ? 1 : 0,
    d.statusBerkas,
    d.catatanBerkas ?? cur.catatan_berkas ?? '',
    req.user.id,
    req.user.nama,
    statusSeleksi,
    now(),
    cur.id,
  )
  res.json(out(db.prepare('select * from rekrutmen_pendaftar where id = ?').get(cur.id)))
})

kelola.post('/rekrutmen/pendaftar/:id/wawancara', (req, res) => {
  if (!adalahPanelPewawancara(req.user)) {
    return res.status(403).json({
      error: 'Tahap wawancara hanya dapat diakses oleh Kaprodi, Pembina, Ketua Umum, Ketua Bidang PAO, atau Wakil Sekretaris Bidang PAO.',
    })
  }
  const cur = db.prepare('select * from rekrutmen_pendaftar where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Pendaftar tidak ditemukan.' })
  const parsed = z
    .object({
      keputusan: z.enum(['terima', 'tolak'], { error: 'Keputusan wawancara harus terima atau tolak.' }),
      catatan: z.string().trim().max(500).optional(),
    })
    .safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const peranLabel =
    req.user.role === 'kaprodi'
      ? 'Pembina'
      : req.user.role === 'pembina'
        ? 'Pembimbing'
        : req.user.jabatan === 'ketum'
          ? 'Ketua Umum'
          : req.user.jabatan === 'wakil_kabid'
            ? 'Wakil Sekretaris Bidang PAO'
            : 'Ketua Bidang PAO'
  const t = now()
  const statusAkhir = d.keputusan === 'terima' ? 'lulus' : 'tidak_lulus'
  db.transaction(() => {
    db.prepare(
      `insert into rekrutmen_wawancara_panel (id, pendaftar_id, pewawancara_id, pewawancara_nama, peran_pewawancara, keputusan, catatan, updated_at)
       values (?,?,?,?,?,?,?,?)
       on conflict(pendaftar_id, pewawancara_id) do update set
         pewawancara_nama = excluded.pewawancara_nama,
         peran_pewawancara = excluded.peran_pewawancara,
         keputusan = excluded.keputusan,
         catatan = excluded.catatan,
         updated_at = excluded.updated_at`,
    ).run(randomUUID(), cur.id, req.user.id, req.user.nama, peranLabel, d.keputusan, d.catatan ?? '', t)

    db.prepare(
      `update rekrutmen_pendaftar set
        keputusan_wawancara = ?, catatan_wawancara = ?,
        pewawancara_id = ?, pewawancara_nama = ?,
        status = ?, updated_at = ?
       where id = ?`,
    ).run(d.keputusan, d.catatan ?? cur.catatan_wawancara ?? '', req.user.id, `${req.user.nama} (${peranLabel})`, statusAkhir, t, cur.id)
  })()
  res.json(out(db.prepare('select * from rekrutmen_pendaftar where id = ?').get(cur.id)))
})

kelola.delete('/rekrutmen/pendaftar/:id', (req, res) => {
  if (!bolehPeriksaBerkasRekrutmen(req.user)) return res.status(403).json({ error: 'Data pendaftar hanya dapat dihapus PAO atau Admin.' })
  const r = db.prepare('delete from rekrutmen_pendaftar where id = ?').run(req.params.id)
  if (!r.changes) return res.status(404).json({ error: 'Pendaftar tidak ditemukan.' })
  res.status(204).end()
})
