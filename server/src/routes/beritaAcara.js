import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { requireAuth } from '../auth.js'
import { db } from '../db.js'

// Berita acara kegiatan. Hanya untuk proposal yang sudah disetujui dan kegiatannya sudah lewat.
const router = Router()
router.use(requireAuth)

const now = () => new Date().toISOString()
const todayWIB = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())
const has = (o, k) => Object.prototype.hasOwnProperty.call(o ?? {}, k)
const firstIssue = (p) => p.error.issues[0]?.message ?? 'Data tidak valid.'
const luaranList = ['berita', 'opini', 'prestasi', 'karya', 'publikasi', 'tidak_ada']

const bukanPengurusPembinaKaprodi = (u) => !['pengurus', 'pembina', 'kaprodi', 'super_admin'].includes(u?.role)

function bolehLihat(u, p) {
  if (u.role === 'pembina' || u.role === 'kaprodi' || u.role === 'super_admin') return true
  if (u.role === 'pengurus') return p.pengusul_id === u.id || (u.bidang && p.bidang === u.bidang)
  return false
}

const baOut = (b) =>
  b && {
    id: b.id,
    jumlahPeserta: b.jumlah_peserta ?? undefined,
    ringkasan: b.ringkasan,
    luaran: b.luaran,
    luaranJudul: b.luaran_judul,
    luaranLink: b.luaran_link ?? undefined,
    publikasiId: b.publikasi_id ?? undefined,
    publikasiJudul: b.publikasi_judul ?? (b.publikasi_id ? db.prepare('select judul from publikasi where id = ?').get(b.publikasi_id)?.judul : undefined),
    totalBiaya: b.total_biaya ?? undefined,
    catatan: b.catatan,
    status: b.status,
    updatedAt: b.updated_at,
  }

const hitungPeriode = (tgl) => {
  if (!tgl || tgl.length < 7) return ''
  const y = Number.parseInt(tgl.slice(0, 4), 10)
  const m = Number.parseInt(tgl.slice(5, 7), 10)
  if (Number.isNaN(y) || Number.isNaN(m)) return ''
  return m >= 7 ? `${y}-${y + 1}` : `${y - 1}-${y}`
}

const rowOut = (r, hari) => ({
  proposalId: r.id,
  namaKegiatan: r.nama_kegiatan,
  bidang: r.bidang,
  penanggungJawab: r.penanggung_jawab,
  tanggal: r.tanggal_pelaksanaan,
  periode: hitungPeriode(r.tanggal_pelaksanaan),
  sudahWaktunya: r.tanggal_pelaksanaan <= hari,
  ba: r.ba_id ? baOut({ id: r.ba_id, jumlah_peserta: r.jumlah_peserta, ringkasan: r.ringkasan, luaran: r.luaran, luaran_judul: r.luaran_judul, luaran_link: r.luaran_link, publikasi_id: r.publikasi_id, publikasi_judul: r.publikasi_judul, total_biaya: r.total_biaya, catatan: r.catatan, status: r.ba_status, updated_at: r.ba_updated }) : null,
})

const JOIN = `select p.*, b.id as ba_id, b.jumlah_peserta, b.ringkasan, b.luaran, b.luaran_judul, b.luaran_link, b.publikasi_id, (select judul from publikasi where id = b.publikasi_id) as publikasi_judul, b.total_biaya, b.catatan, b.status as ba_status, b.updated_at as ba_updated
  from proposals p left join berita_acara b on b.proposal_id = p.id`

const esc = (s) => s.replace(/[\\%_]/g, (c) => `\\${c}`)

// Daftar yang bisa dilihat pemanggil, dengan penyaring. arsip=true hanya yang lengkap.
function daftar(u, query, arsip) {
  const q = z
    .object({
      q: z.string().trim().max(80).optional(),
      bidang: z.string().trim().max(80).optional(),
      periode: z.string().trim().max(20).optional(),
      luaran: z.enum(luaranList).optional(),
      status: z.enum(['lengkap', 'belum']).optional(),
    })
    .safeParse(query)
  if (!q.success) return { error: 'Penyaring tidak valid.' }
  const f = q.data
  const where = ["p.status = 'disetujui'"]
  const args = []
  if (u.role === 'pengurus') {
    where.push("(p.pengusul_id = ? or (p.bidang = ? and ? != ''))")
    args.push(u.id, u.bidang, u.bidang)
  }
  if (f.q) {
    where.push("(p.nama_kegiatan like ? escape '\\' or p.penanggung_jawab like ? escape '\\')")
    args.push(`%${esc(f.q)}%`, `%${esc(f.q)}%`)
  }
  if (f.bidang) {
    where.push('p.bidang = ?')
    args.push(f.bidang)
  }
  if (f.periode) {
    const m = /^(\d{4})[-/](\d{4})$/.exec(f.periode)
    if (m) {
      where.push('(p.tanggal_pelaksanaan >= ? and p.tanggal_pelaksanaan <= ?)')
      args.push(`${m[1]}-07-01`, `${m[2]}-06-30`)
    } else if (/^\d{4}$/.test(f.periode)) {
      where.push('p.tanggal_pelaksanaan like ?')
      args.push(`${f.periode}-%`)
    }
  }
  if (f.luaran) {
    where.push('b.luaran = ?')
    args.push(f.luaran)
  }
  if (arsip || f.status === 'lengkap') where.push("b.status = 'lengkap'")
  else if (f.status === 'belum') where.push("(b.id is null or b.status != 'lengkap')")
  const rows = db.prepare(`${JOIN} where ${where.join(' and ')} order by p.tanggal_pelaksanaan desc, p.nama_kegiatan collate nocase`).all(...args)
  const hari = todayWIB()
  return { rows: rows.map((r) => rowOut(r, hari)) }
}

router.get('/', (req, res) => {
  if (bukanPengurusPembinaKaprodi(req.user)) return res.status(403).json({ error: 'Tidak punya akses.' })
  const r = daftar(req.user, req.query, req.query.arsip === '1')
  if (r.error) return res.status(400).json({ error: r.error })
  res.json(r.rows)
})

const csvCell = (v) => {
  let t = String(v ?? '')
  if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`
  return `"${t.replace(/"/g, '""')}"`
}
router.get('/arsip.csv', (req, res) => {
  if (bukanPengurusPembinaKaprodi(req.user)) return res.status(403).json({ error: 'Tidak punya akses.' })
  const r = daftar(req.user, req.query, true)
  if (r.error) return res.status(400).json({ error: r.error })
  const head = 'No,Kegiatan,Bidang,Penanggung jawab,Tanggal,Peserta,Luaran,Judul luaran,Tautan luaran,Total biaya (Rp),Ringkasan'
  const lines = r.rows.map((x, i) =>
    [i + 1, x.namaKegiatan, x.bidang, x.penanggungJawab, x.tanggal, x.ba.jumlahPeserta, x.ba.luaran, x.ba.luaranJudul, x.ba.luaranLink, x.ba.totalBiaya, x.ba.ringkasan].map(csvCell).join(','),
  )
  res.set('Content-Type', 'text/csv; charset=utf-8')
  res.set('Content-Disposition', 'attachment; filename="arsip_berita_acara.csv"')
  res.send(`﻿${[head, ...lines].join('\r\n')}\r\n`)
})

// Pemantauan program kerja untuk Pembina dan Kaprodi: semua proposal yang sudah dikirim.
router.get('/pemantauan', (req, res) => {
  if (req.user.role !== 'pembina' && req.user.role !== 'kaprodi') return res.status(403).json({ error: 'Tidak punya akses.' })
  const hari = todayWIB()
  const rows = db.prepare(`${JOIN} where p.status != 'draf' order by p.tanggal_pelaksanaan asc, p.nama_kegiatan collate nocase`).all()
  res.json(
    rows.map((r) => {
      const disetujui = r.status === 'disetujui'
      const kegiatan = !disetujui ? 'belum' : r.tanggal_pelaksanaan <= hari ? 'terlaksana' : 'terjadwal'
      const ba = kegiatan !== 'terlaksana' ? 'nanti' : r.ba_status === 'lengkap' ? 'lengkap' : 'kurang'
      return { proposalId: r.id, namaKegiatan: r.nama_kegiatan, bidang: r.bidang, tanggal: r.tanggal_pelaksanaan, proposal: r.status, kegiatan, ba }
    }),
  )
})

function ambilProposal(req, res) {
  const p = db.prepare('select * from proposals where id = ?').get(req.params.pid)
  if (!p || p.status === 'draf' || !bolehLihat(req.user, p)) {
    res.status(404).json({ error: 'Proposal tidak ditemukan.' })
    return null
  }
  return p
}

router.get('/proposal/:pid', (req, res) => {
  const p = ambilProposal(req, res)
  if (!p) return
  const b = db.prepare('select * from berita_acara where proposal_id = ?').get(p.id)
  res.json({ proposalId: p.id, namaKegiatan: p.nama_kegiatan, bidang: p.bidang, penanggungJawab: p.penanggung_jawab, tanggal: p.tanggal_pelaksanaan, sudahWaktunya: p.tanggal_pelaksanaan <= todayWIB(), disetujui: p.status === 'disetujui', ba: baOut(b) ?? null })
})

const link = z
  .string()
  .trim()
  .max(500, 'Tautan terlalu panjang.')
  .refine((v) => {
    if (v === '') return true
    try {
      return ['http:', 'https:'].includes(new URL(v).protocol)
    } catch {
      return false
    }
  }, 'Tautan harus diawali http:// atau https://.')
  .nullish()
  .transform((v) => v || null)
const angka = (nama, maks) =>
  z.number({ error: `${nama} harus berupa angka.` }).int(`${nama} harus bilangan bulat.`).min(0, `${nama} tidak boleh negatif.`).max(maks, `${nama} terlalu besar.`).nullish().transform((v) => v ?? null)

const schema = z
  .object({
    jumlahPeserta: angka('Jumlah peserta', 100000),
    ringkasan: z.string().trim().max(3000, 'Ringkasan maksimal 3.000 huruf.'),
    luaran: z.enum(luaranList, { error: 'Jenis luaran tidak valid.' }),
    luaranJudul: z.string().trim().max(200, 'Judul luaran maksimal 200 huruf.'),
    luaranLink: link,
    publikasiId: z.string({ error: 'Publikasi harus berupa teks.' }).max(64).nullish().transform((v) => v || null),
    totalBiaya: angka('Total biaya', 10_000_000_000),
    catatan: z.string().trim().max(1000, 'Catatan maksimal 1.000 huruf.'),
    lengkap: z.boolean({ error: 'Penanda lengkap harus true atau false.' }),
  })
  .partial()

router.put('/proposal/:pid', (req, res) => {
  if (req.user.role !== 'pengurus') return res.status(403).json({ error: 'Hanya pengurus yang mengisi berita acara.' })
  const p = ambilProposal(req, res)
  if (!p) return
  if (p.status !== 'disetujui') return res.status(400).json({ error: 'Berita acara hanya untuk proposal yang sudah disetujui.' })
  if (p.tanggal_pelaksanaan > todayWIB()) return res.status(400).json({ error: 'Berita acara baru bisa diisi setelah kegiatan dilaksanakan.' })
  const body = req.body ?? {}
  const parsed = schema.safeParse(body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const cur = db.prepare('select * from berita_acara where proposal_id = ?').get(p.id)
  const m = {
    jumlah: has(body, 'jumlahPeserta') ? d.jumlahPeserta : (cur?.jumlah_peserta ?? null),
    ringkasan: d.ringkasan ?? cur?.ringkasan ?? '',
    luaran: d.luaran ?? cur?.luaran ?? 'tidak_ada',
    judul: d.luaranJudul ?? cur?.luaran_judul ?? '',
    link: has(body, 'luaranLink') ? d.luaranLink : (cur?.luaran_link ?? null),
    publikasiId: has(body, 'publikasiId') ? d.publikasiId : (cur?.publikasi_id ?? null),
    biaya: has(body, 'totalBiaya') ? d.totalBiaya : (cur?.total_biaya ?? null),
    catatan: d.catatan ?? cur?.catatan ?? '',
  }
  // Publikasi hanya bisa dikaitkan bila jenis luarannya publikasi atau karya; bila jenis diganti, kaitannya dilepas.
  if (!['publikasi', 'karya'].includes(m.luaran)) m.publikasiId = null
  let pub = null
  if (m.publikasiId) {
    pub = db.prepare('select id, judul, tautan from publikasi where id = ?').get(m.publikasiId)
    if (!pub) return res.status(400).json({ error: 'Publikasi yang dipilih tidak ditemukan.' })
    // Publikasi yang baru dipilih menentukan judul dan tautan luaran, kecuali pengisi mengirim nilainya sendiri.
    const baru = has(body, 'publikasiId') && m.publikasiId !== cur?.publikasi_id
    if (!m.judul || (baru && !has(body, 'luaranJudul'))) m.judul = pub.judul
    if ((!m.link || (baru && !has(body, 'luaranLink'))) && pub.tautan) m.link = pub.tautan
  }
  const lengkap = has(body, 'lengkap') ? d.lengkap : cur?.status === 'lengkap'
  if (lengkap) {
    if (m.ringkasan.length < 20) return res.status(400).json({ error: 'Ringkasan kegiatan minimal 20 huruf.' })
    if (m.jumlah == null) return res.status(400).json({ error: 'Isi jumlah peserta.' })
    if (m.biaya == null) return res.status(400).json({ error: 'Isi total biaya. Isi 0 bila tanpa biaya.' })
    if (m.luaran !== 'tidak_ada' && !m.judul) return res.status(400).json({ error: 'Isi judul luaran, atau pilih “Tidak ada luaran”.' })
  }
  const status = lengkap ? 'lengkap' : 'draf'
  if (cur) {
    db.prepare('update berita_acara set jumlah_peserta=?, ringkasan=?, luaran=?, luaran_judul=?, luaran_link=?, publikasi_id=?, total_biaya=?, catatan=?, status=?, updated_at=? where id=?').run(m.jumlah, m.ringkasan, m.luaran, m.judul, m.link, m.publikasiId, m.biaya, m.catatan, status, now(), cur.id)
  } else {
    db.prepare('insert into berita_acara (id, proposal_id, jumlah_peserta, ringkasan, luaran, luaran_judul, luaran_link, publikasi_id, total_biaya, catatan, status, penulis_id) values (?,?,?,?,?,?,?,?,?,?,?,?)').run(randomUUID(), p.id, m.jumlah, m.ringkasan, m.luaran, m.judul, m.link, m.publikasiId, m.biaya, m.catatan, status, req.user.id)
  }
  res.json(baOut(db.prepare('select * from berita_acara where proposal_id = ?').get(p.id)))
})

export default router
