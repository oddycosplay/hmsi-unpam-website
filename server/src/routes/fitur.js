import express, { Router } from 'express'
import { join } from 'node:path'
import { config } from '../config.js'
import { detectImage, imageDir, removeImage, saveImage } from '../upload.js'
import { eAdmin, kodeBidangUser } from '../akses.js'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { adalahPanelPewawancara, bolehKelolaBidang, bolehPeriksaBerkasRekrutmen, normalisasiBidang } from '../akses.js'
import { requireAuth } from '../auth.js'
import { cekJadwal } from './proposals.js'
import { db } from '../db.js'
import { cariDokumentasiProker, muatDokumentasiTerbit } from '../prokerArsip.js'

const now = () => new Date().toISOString()
const firstIssue = (parsed) => parsed.error.issues[0]?.message ?? 'Data tidak valid.'
const esc = (s) => String(s ?? '').replace(/[\\%_]/g, (c) => `\\${c}`)

const csvCell = (v) => {
  let t = String(v ?? '')
  if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`
  return `"${t.replace(/"/g, '""')}"`
}

const hitungPeriode = (tgl) => {
  if (!tgl || tgl.length < 7) return ''
  const y = Number.parseInt(tgl.slice(0, 4), 10)
  const m = Number.parseInt(tgl.slice(5, 7), 10)
  if (Number.isNaN(y) || Number.isNaN(m)) return ''
  return m >= 7 ? `${y}-${y + 1}` : `${y - 1}-${y}`
}

const formatNamaFolder = (bidang, namaKegiatan, tanggal) => {
  const b = (normalisasiBidang(bidang) || String(bidang || 'HMSI').trim()).replace(/[^\w\-]+/g, '')
  const k = String(namaKegiatan || 'Kegiatan')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .slice(0, 50)
  const t = String(tanggal || '').trim() || 'Tanpa-Tanggal'
  return `${b}_${k}_${t}`
}

export const publikFitur = Router()
export const kelolaFitur = Router()
kelolaFitur.use(requireAuth)
// Arsip internal (dokumentasi, aset, konten sosmed): pengurus dan Admin saja.
kelolaFitur.use(['/dokumentasi', '/aset', '/sosmed'], (req, res, next) =>
  req.user.role === 'pengurus' || eAdmin(req.user.role) ? next() : res.status(403).json({ error: 'Arsip internal hanya untuk pengurus dan Admin.' }),
)

// ---------- 1. Arsip Kegiatan Publik (PRO-15) ----------

const todayWIB = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())

const normKeg = (s) =>
  String(s ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

const cocokKegiatan = (aNama, aTgl, bNama, bTgl) => {
  const na = normKeg(aNama)
  const nb = normKeg(bNama)
  if (!na || !nb) return false
  if (na === nb) return true
  // Hanya gabungkan judul beririsan bila tanggal pelaksanaannya sama (mencegah PKKMB 2024/2025 & 2025/2026 atau SHASTECH V & VI tergabung).
  if (aTgl && bTgl && aTgl === bTgl && (na.includes(nb) || nb.includes(na))) return true
  // Khusus format "JUDUL: Subjudul" pada berita yang merujuk ke judul agenda persis (dipisah tanda titik dua / garis tegak).
  const kataA = na.split(' ')
  const kataB = nb.split(' ')
  if (aTgl && bTgl && aTgl.slice(0, 4) === bTgl.slice(0, 4)) {
    const pendek = kataA.length <= kataB.length ? kataA : kataB
    const panjang = kataA.length <= kataB.length ? kataB : kataA
    if (pendek.length >= 2 && pendek.every((w, i) => panjang[i] === w)) return true
  }
  return false
}

const jenisAgendaBidang = {
  seminar: 'Seminar',
  workshop: 'Workshop',
  lainnya: 'HMSI UNPAM',
}

publikFitur.get('/arsip', (req, res) => {
  const q = String(req.query.q ?? '').trim().slice(0, 80).toLowerCase()
  const bidangFilter = String(req.query.bidang ?? '').trim().slice(0, 80)
  const periodeFilter = String(req.query.periode ?? '').trim().slice(0, 20)
  const hari = todayWIB()

  // 1) Berita acara lengkap dari proposal yang disetujui
  const baRows = db
    .prepare(
      `select b.id, p.nama_kegiatan, p.bidang, p.tanggal_pelaksanaan,
              b.jumlah_peserta, b.ringkasan, b.luaran, b.luaran_judul, b.luaran_link,
              b.publikasi_id, (select judul from publikasi where id = b.publikasi_id and status = 'terbit') as publikasi_judul
       from berita_acara b
       join proposals p on p.id = b.proposal_id
       where b.status = 'lengkap' and p.status = 'disetujui'
       order by p.tanggal_pelaksanaan desc, p.nama_kegiatan collate nocase`,
    )
    .all()

  const items = baRows.map((r) => ({
    id: r.id,
    namaKegiatan: r.nama_kegiatan,
    bidang: r.bidang,
    tanggal: r.tanggal_pelaksanaan,
    periode: hitungPeriode(r.tanggal_pelaksanaan),
    jumlahPeserta: r.jumlah_peserta ?? 0,
    ringkasan: r.ringkasan,
    luaran: r.luaran,
    luaranJudul: r.luaran_judul || undefined,
    luaranLink: r.luaran_link || undefined,
    publikasiId: r.publikasi_id || undefined,
    publikasiJudul: r.publikasi_judul || undefined,
    sumber: 'berita_acara',
  }))

  // 2) Agenda kegiatan HMSI yang sudah terlaksana (status terbit & tanggal <= hari ini).
  // Seminar/workshop eksternal (bukan dari HMSI, mis. event.unpam.ac.id yang tidak tercatat di berita/galeri/proker HMSI) tidak dimasukkan ke arsip kegiatan HMSI.
  const dok = muatDokumentasiTerbit()
  const agendaRows = db
    .prepare(
      `select a.id, a.nama, a.jenis, a.tanggal, a.lokasi, a.deskripsi, a.link_daftar,
              (select count(*) from pendaftar_agenda pa where pa.agenda_id = a.id) as jumlah_pendaftar,
              (select count(*) from pendaftar_agenda pa where pa.agenda_id = a.id and pa.hadir = 1) as jumlah_hadir
       from agenda a
       where a.status = 'terbit' and a.tanggal is not null and a.tanggal <= ?
       order by a.tanggal desc, a.nama collate nocase`,
    )
    .all(hari)

  for (const a of agendaRows) {
    const linkEksternalKampus = /event\.unpam\.ac\.id/i.test(String(a.link_daftar ?? ''))
    const adaDiBeritaAtauAlbum =
      dok.berita.some((b) => cocokKegiatan(a.nama, a.tanggal, b.judul, b.tgl)) ||
      dok.album.some((al) => cocokKegiatan(a.nama, a.tanggal, al.nama, al.tanggal))
    const sebutHmsi = /\bhmsi\b/i.test(`${a.nama ?? ''} ${a.deskripsi ?? ''}`)
    if (linkEksternalKampus && !adaDiBeritaAtauAlbum) continue
    if (['seminar', 'workshop'].includes(a.jenis) && !adaDiBeritaAtauAlbum && !sebutHmsi) continue

    if (items.some((x) => cocokKegiatan(x.namaKegiatan, x.tanggal, a.nama, a.tanggal))) continue
    items.push({
      id: `agenda-${a.id}`,
      namaKegiatan: a.nama,
      bidang: jenisAgendaBidang[a.jenis] || 'HMSI UNPAM',
      tanggal: a.tanggal,
      periode: hitungPeriode(a.tanggal),
      jumlahPeserta: a.jumlah_hadir || a.jumlah_pendaftar || 0,
      ringkasan: a.deskripsi || (a.lokasi ? `Dilaksanakan di ${a.lokasi}.` : 'Kegiatan HMSI yang telah terlaksana.'),
      luaran: 'tidak_ada',
      agendaId: a.id,
      sumber: 'agenda',
    })
  }

  // 3) Berita kegiatan terlaksana (kategori 'kegiatan', status terbit) — menggabungkan atau menambah entri arsip
  const beritaRows = db
    .prepare(
      `select b.id, b.judul, b.ringkasan, b.isi, b.album_id,
              coalesce(nullif(b.tanggal, ''), substr(b.terbit_at, 1, 10)) as tgl,
              (select al.bidang from album al where al.id = b.album_id) as album_bidang
       from berita b
       where b.status = 'terbit' and b.kategori = 'kegiatan'
         and coalesce(nullif(b.tanggal, ''), substr(b.terbit_at, 1, 10)) <= ?
       order by tgl desc, b.judul collate nocase`,
    )
    .all(hari)

  for (const b of beritaRows) {
    if (!b.tgl) continue
    const ringkasanBerita = (b.ringkasan || b.isi || '').trim().slice(0, 320)
    const cocok = items.find((x) => cocokKegiatan(x.namaKegiatan, x.tanggal, b.judul, b.tgl))
    if (cocok) {
      if (!cocok.beritaId) cocok.beritaId = b.id
      if (!cocok.albumId && b.album_id) cocok.albumId = b.album_id
      if (b.album_bidang && ['HMSI UNPAM', 'Seminar', 'Workshop'].includes(cocok.bidang)) {
        cocok.bidang = b.album_bidang
      }
      if (ringkasanBerita && cocok.ringkasan.startsWith('Kegiatan telah berlangsung')) {
        cocok.ringkasan = ringkasanBerita
      }
      continue
    }
    items.push({
      id: `berita-${b.id}`,
      namaKegiatan: b.judul,
      bidang: b.album_bidang || 'HMSI UNPAM',
      tanggal: b.tgl,
      periode: hitungPeriode(b.tgl),
      jumlahPeserta: 0,
      ringkasan: ringkasanBerita || 'Dokumentasi kegiatan HMSI yang telah terlaksana.',
      luaran: 'berita',
      luaranJudul: b.judul,
      beritaId: b.id,
      albumId: b.album_id || undefined,
      sumber: 'berita',
    })
  }

  // 4) Program kerja yang sudah terlaksana (baik karena proposal selesai maupun karena sudah ada di Galeri/Berita)
  const prokerRows = db
    .prepare(
      `select k.*, p.status as p_status, p.tanggal_pelaksanaan as p_tanggal
       from proker k
       left join proposals p on p.id = k.proposal_id
       where k.status = 'terbit' and k.batal = 0`,
    )
    .all()

  for (const k of prokerRows) {
    const dokMatch = cariDokumentasiProker(k, dok)
    const tgl = k.tanggal ?? (k.proposal_id ? k.p_tanggal : null) ?? dokMatch?.tanggalDok ?? null
    const proposalSelesai = Boolean(k.proposal_id && k.p_status === 'disetujui' && tgl && tgl <= hari)
    if (!dokMatch?.terlaksana && !proposalSelesai) continue

    const cocok = items.find(
      (x) =>
        (dokMatch?.beritaId && x.beritaId === dokMatch.beritaId) ||
        (dokMatch?.albumId && x.albumId === dokMatch.albumId) ||
        cocokKegiatan(x.namaKegiatan, x.tanggal, k.nama, tgl),
    )
    if (cocok) {
      if (k.bidang && ['HMSI UNPAM', 'Seminar', 'Workshop'].includes(cocok.bidang)) cocok.bidang = k.bidang
      if (!cocok.beritaId && dokMatch?.beritaId) cocok.beritaId = dokMatch.beritaId
      if (!cocok.albumId && dokMatch?.albumId) cocok.albumId = dokMatch.albumId
      continue
    }
    items.push({
      id: `proker-${k.id}`,
      namaKegiatan: k.nama,
      bidang: k.bidang || 'HMSI UNPAM',
      tanggal: tgl || `${k.periode.slice(0, 4)}-07-01`,
      periode: k.periode || hitungPeriode(tgl),
      jumlahPeserta: 0,
      ringkasan: k.deskripsi || 'Program kerja HMSI yang telah terlaksana.',
      luaran: dokMatch?.beritaId ? 'berita' : 'tidak_ada',
      beritaId: dokMatch?.beritaId,
      albumId: dokMatch?.albumId,
      sumber: 'proker',
    })
  }

  const hasil = items
    .filter((r) => {
      if (bidangFilter && r.bidang !== bidangFilter) return false
      if (periodeFilter) {
        if (/^\d{4}[-/]\d{4}$/.test(periodeFilter)) {
          if (r.periode !== periodeFilter.replace('/', '-')) return false
        } else if (/^\d{4}$/.test(periodeFilter)) {
          if (!r.tanggal.startsWith(`${periodeFilter}-`)) return false
        } else if (r.periode !== periodeFilter) {
          return false
        }
      }
      if (q) {
        const hay = `${r.namaKegiatan} ${r.ringkasan} ${r.luaranJudul ?? ''} ${r.bidang}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
    .sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || '') || a.namaKegiatan.localeCompare(b.namaKegiatan, 'id'))

  res.json(hasil)
})

// ---------- 2. Laporan Berkala untuk Kaprodi & Pembina (PRO-14) ----------

kelolaFitur.get('/laporan', (req, res) => {
  if (!['kaprodi', 'pembina', 'admin', 'super_admin', 'pengurus'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Tidak punya akses.' })
  }
  const periode = String(req.query.periode ?? '').trim()
  const bulan = String(req.query.bulan ?? '').trim()
  const where = ["p.status != 'draf'"]
  const args = []
  if (periode) {
    const m = /^(\d{4})[-/](\d{4})$/.exec(periode)
    if (m) {
      where.push('(p.tanggal_pelaksanaan >= ? and p.tanggal_pelaksanaan <= ?)')
      args.push(`${m[1]}-07-01`, `${m[2]}-06-30`)
    }
  }
  if (/^\d{4}-\d{2}$/.test(bulan)) {
    where.push('p.tanggal_pelaksanaan like ?')
    args.push(`${bulan}-%`)
  }
  const rows = db
    .prepare(
      `select p.id, p.nama_kegiatan, p.jenis, p.bidang, p.tanggal_pelaksanaan, p.status, p.tahap,
              b.status as ba_status, b.jumlah_peserta, b.total_biaya, b.luaran
       from proposals p
       left join berita_acara b on b.proposal_id = p.id
       where ${where.join(' and ')}
       order by p.tanggal_pelaksanaan desc`,
    )
    .all(...args)

  const ringkasanStatus = {
    total: rows.length,
    disetujui: rows.filter((r) => r.status === 'disetujui').length,
    menunggu: rows.filter((r) => r.status === 'menunggu').length,
    revisi: rows.filter((r) => r.status === 'revisi').length,
    ditolak: rows.filter((r) => r.status === 'ditolak').length,
    terlaksanaLengkap: rows.filter((r) => r.ba_status === 'lengkap').length,
    totalPeserta: rows.reduce((acc, r) => acc + (r.jumlah_peserta ?? 0), 0),
    totalBiaya: rows.reduce((acc, r) => acc + (r.total_biaya ?? 0), 0),
  }

  const perBidangMap = new Map()
  for (const r of rows) {
    const k = r.bidang || 'Tanpa Bidang'
    if (!perBidangMap.has(k)) {
      perBidangMap.set(k, { bidang: k, totalProposal: 0, disetujui: 0, terlaksana: 0, totalPeserta: 0, totalBiaya: 0 })
    }
    const item = perBidangMap.get(k)
    item.totalProposal += 1
    if (r.status === 'disetujui') item.disetujui += 1
    if (r.ba_status === 'lengkap') item.terlaksana += 1
    item.totalPeserta += r.jumlah_peserta ?? 0
    item.totalBiaya += r.total_biaya ?? 0
  }

  // Kaprodi hanya memantau status: tanpa jumlah peserta, biaya, dan rincian per bidang.
  if (req.user.role === 'kaprodi') {
    const { totalPeserta, totalBiaya, ...ringkasanStatusSaja } = ringkasanStatus
    return res.json({
      ringkasan: ringkasanStatusSaja,
      perBidang: [],
      kegiatan: rows.map((r) => ({
        id: r.id,
        judul: r.nama_kegiatan,
        namaKegiatan: r.nama_kegiatan,
        bidang: r.bidang,
        tanggal: r.tanggal_pelaksanaan,
        periode: hitungPeriode(r.tanggal_pelaksanaan),
        statusProposal: r.status,
        statusBeritaAcara: r.ba_status ?? 'belum',
      })),
    })
  }

  res.json({
    ringkasan: ringkasanStatus,
    perBidang: Array.from(perBidangMap.values()),
    kegiatan: rows.map((r) => ({
      id: r.id,
      judul: r.nama_kegiatan,
      namaKegiatan: r.nama_kegiatan,
      jenis: r.jenis ?? 'kegiatan_lain',
      bidang: r.bidang,
      tanggal: r.tanggal_pelaksanaan,
      periode: hitungPeriode(r.tanggal_pelaksanaan),
      statusProposal: r.status,
      tahap: r.tahap ?? undefined,
      statusBeritaAcara: r.ba_status ?? 'belum',
      jumlahPeserta: r.jumlah_peserta ?? 0,
      totalBiaya: r.total_biaya ?? 0,
      luaran: r.luaran ?? 'tidak_ada',
    })),
  })
})

// ---------- 3. Data Bakat Mahasiswa dari Kegiatan (PRO-12) ----------

function kumpulkanDataBakat(filterBakat = '', q = '') {
  const rows = db
    .prepare(
      `select p.nim, p.nama, p.email, p.hadir, p.created_at,
              a.id as agenda_id, a.nama as agenda_nama, a.tanggal as agenda_tanggal, a.label_bakat
       from pendaftar_agenda p
       join agenda a on a.id = p.agenda_id
       where a.label_bakat is not null and trim(a.label_bakat) != ''
       order by a.tanggal desc, p.nama collate nocase`,
    )
    .all()

  const mahasiswaMap = new Map()
  const bakatSet = new Set()

  for (const r of rows) {
    const label = String(r.label_bakat).trim()
    bakatSet.add(label)
    if (filterBakat && label.toLowerCase() !== filterBakat.toLowerCase()) continue
    if (q) {
      const ql = q.toLowerCase()
      if (!r.nama.toLowerCase().includes(ql) && !r.nim.toLowerCase().includes(ql) && !label.toLowerCase().includes(ql)) continue
    }
    if (!mahasiswaMap.has(r.nim)) {
      mahasiswaMap.set(r.nim, {
        nim: r.nim,
        nama: r.nama,
        email: r.email,
        daftarBakat: new Set(),
        kegiatan: [],
      })
    }
    const m = mahasiswaMap.get(r.nim)
    m.daftarBakat.add(label)
    m.kegiatan.push({
      agendaId: r.agenda_id,
      namaKegiatan: r.agenda_nama,
      tanggal: r.agenda_tanggal,
      labelBakat: label,
      hadir: r.hadir === 1,
    })
  }

  const mahasiswa = Array.from(mahasiswaMap.values()).map((m) => ({
    nim: m.nim,
    nama: m.nama,
    email: m.email,
    bakat: Array.from(m.daftarBakat),
    jumlahKegiatan: m.kegiatan.length,
    kegiatan: m.kegiatan,
  }))

  return {
    kategoriBakat: Array.from(bakatSet).sort(),
    totalMahasiswaUnik: mahasiswa.length,
    mahasiswa,
  }
}

kelolaFitur.get('/bakat', (req, res) => {
  if (!bolehKelolaBidang(req.user, ['MB', 'HUMINKOM'])) {
    return res.status(403).json({ error: 'Data bakat hanya dapat dilihat bidang Minat dan Bakat, HUMINKOM, dan Admin.' })
  }
  const data = kumpulkanDataBakat(String(req.query.bakat ?? '').trim(), String(req.query.q ?? '').trim())
  res.json(data)
})

kelolaFitur.get('/bakat.csv', (req, res) => {
  if (!bolehKelolaBidang(req.user, ['MB', 'HUMINKOM'])) {
    return res.status(403).json({ error: 'Hanya bidang Minat dan Bakat atau HUMINKOM yang dapat mengekspor data bakat.' })
  }
  const data = kumpulkanDataBakat(String(req.query.bakat ?? '').trim(), String(req.query.q ?? '').trim())
  const head = 'No,NIM,Nama,Email,Kategori Bakat,Jumlah Kegiatan,Riwayat Kegiatan'
  const lines = data.mahasiswa.map((m, idx) =>
    [
      idx + 1,
      m.nim,
      m.nama,
      m.email,
      m.bakat.join('; '),
      m.jumlahKegiatan,
      m.kegiatan.map((k) => `${k.namaKegiatan} (${k.tanggal})`).join('; '),
    ]
      .map(csvCell)
      .join(','),
  )
  res.set('Content-Type', 'text/csv; charset=utf-8')
  res.set('Content-Disposition', 'attachment; filename="data_bakat_mahasiswa.csv"')
  res.send(`\ufeff${[head, ...lines].join('\r\n')}\r\n`)
})

// ---------- 4. Keuangan Kegiatan (KEU-1, KEU-2, KEU-3) ----------

kelolaFitur.get('/keuangan', (req, res) => {
  if (!(req.user.role === 'pengurus' && (req.user.jabatan === 'bendahara' || req.user.jabatan === 'ketum')) && !eAdmin(req.user.role)) {
    return res.status(403).json({ error: 'Keuangan kegiatan hanya dapat dilihat Bendahara dan Ketua Umum.' })
  }
  const agendas = db
    .prepare(
      `select a.id, a.nama, a.tanggal, a.biaya, a.status,
              (select count(*) from pendaftar_agenda p where p.agenda_id = a.id) as total_pendaftar,
              (select count(*) from pendaftar_agenda p where p.agenda_id = a.id and p.lunas = 1) as total_lunas
       from agenda a
       order by a.tanggal desc`,
    )
    .all()

  const pengeluaranRows = db.prepare('select * from agenda_pengeluaran order by tanggal desc, created_at desc').all()
  const pengeluaranPerAgenda = new Map()
  for (const p of pengeluaranRows) {
    if (!pengeluaranPerAgenda.has(p.agenda_id)) pengeluaranPerAgenda.set(p.agenda_id, [])
    pengeluaranPerAgenda.get(p.agenda_id).push({
      id: p.id,
      agendaId: p.agenda_id,
      keterangan: p.keterangan,
      jumlah: p.jumlah,
      tanggal: p.tanggal,
      buktiLink: p.bukti_link || undefined,
      pencatatNama: p.pencatat_nama,
      createdAt: p.created_at,
    })
  }

  const items = agendas.map((a) => {
    const biayaSatuan = a.biaya ?? 0
    const pemasukan = (a.total_lunas ?? 0) * biayaSatuan
    const rincianPengeluaran = pengeluaranPerAgenda.get(a.id) ?? []
    const pengeluaran = rincianPengeluaran.reduce((sum, x) => sum + x.jumlah, 0)
    return {
      agendaId: a.id,
      namaAgenda: a.nama,
      tanggal: a.tanggal,
      biayaSatuan,
      totalPendaftar: a.total_pendaftar ?? 0,
      totalLunas: a.total_lunas ?? 0,
      pemasukan,
      pengeluaran,
      saldo: pemasukan - pengeluaran,
      rincianPengeluaran,
    }
  })

  const totalPemasukan = items.reduce((s, x) => s + x.pemasukan, 0)
  const totalPengeluaran = items.reduce((s, x) => s + x.pengeluaran, 0)

  res.json({
    ringkasan: {
      totalPemasukan,
      totalPengeluaran,
      totalSaldo: totalPemasukan - totalPengeluaran,
    },
    items,
  })
})

const pengeluaranSchema = z.object({
  keterangan: z.string().trim().min(3, 'Keterangan pengeluaran minimal 3 huruf.').max(200),
  jumlah: z.number({ error: 'Jumlah harus berupa angka.' }).int().min(1, 'Jumlah pengeluaran minimal Rp 1.').max(1_000_000_000),
  tanggal: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal harus berformat TTTT-BB-HH.'),
  buktiLink: z.string().trim().max(500).optional().default(''),
})

kelolaFitur.post('/keuangan/:agendaId/pengeluaran', (req, res) => {
  if (!(req.user.role === 'pengurus' && req.user.jabatan === 'bendahara') && !eAdmin(req.user.role)) {
    return res.status(403).json({ error: 'Hanya Bendahara yang berwenang mencatat pengeluaran kegiatan.' })
  }
  const a = db.prepare('select id from agenda where id = ?').get(req.params.agendaId)
  if (!a) return res.status(404).json({ error: 'Agenda kegiatan tidak ditemukan.' })
  const parsed = pengeluaranSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const id = randomUUID()
  db.prepare(
    `insert into agenda_pengeluaran (id, agenda_id, keterangan, jumlah, tanggal, bukti_link, pencatat_id, pencatat_nama)
     values (?,?,?,?,?,?,?,?)`,
  ).run(id, a.id, d.keterangan, d.jumlah, d.tanggal, d.buktiLink || '', req.user.id, req.user.nama)
  const r = db.prepare('select * from agenda_pengeluaran where id = ?').get(id)
  res.status(201).json({
    id: r.id,
    agendaId: r.agenda_id,
    keterangan: r.keterangan,
    jumlah: r.jumlah,
    tanggal: r.tanggal,
    buktiLink: r.bukti_link || undefined,
    pencatatNama: r.pencatat_nama,
    createdAt: r.created_at,
  })
})

kelolaFitur.delete('/keuangan/pengeluaran/:id', (req, res) => {
  if (!(req.user.role === 'pengurus' && req.user.jabatan === 'bendahara') && !eAdmin(req.user.role)) {
    return res.status(403).json({ error: 'Hanya Bendahara yang berwenang menghapus catatan pengeluaran.' })
  }
  const info = db.prepare('delete from agenda_pengeluaran where id = ?').run(req.params.id)
  if (!info.changes) return res.status(404).json({ error: 'Catatan pengeluaran tidak ditemukan.' })
  res.status(204).end()
})

// ---------- 5. Folder Dokumentasi Kegiatan (CMS-10, BA-6) ----------

const dokOut = (r) => ({
  id: r.id,
  proposalId: r.proposal_id ?? undefined,
  namaKegiatan: r.nama_kegiatan,
  bidang: r.bidang,
  tanggalKegiatan: r.tanggal_kegiatan,
  tanggalSelesai: r.tanggal_selesai || undefined,
  lokasi: r.lokasi || undefined,
  ketuaPelaksana: r.ketua_pelaksana || undefined,
  namaFolder: r.nama_folder,
  tautanFolder: r.tautan_folder,
  cekSampul: r.cek_sampul === 1,
  cekKegiatan: r.cek_kegiatan === 1,
  cekMateri: r.cek_materi === 1,
  cekPeserta: r.cek_peserta === 1,
  cekPanitia: r.cek_panitia === 1,
  status: r.status,
  catatanValidator: r.catatan_validator || undefined,
  pengunggahNama: r.pengunggah_nama,
  validatorNama: r.validator_nama || undefined,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
})

kelolaFitur.get('/dokumentasi', (_req, res) => {
  const rows = db.prepare('select * from folder_dokumentasi order by tanggal_kegiatan desc, created_at desc').all()
  res.json(rows.map(dokOut))
})

const dokSchema = z.object({
  proposalId: z.string().trim().max(80).nullish().transform((v) => v || null),
  namaKegiatan: z.string().trim().min(3, 'Nama kegiatan minimal 3 huruf.').max(150),
  tanggalKegiatan: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal kegiatan harus TTTT-BB-HH.'),
  tanggalSelesai: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal selesai harus TTTT-BB-HH.').or(z.literal('')).optional(),
  lokasi: z.string().trim().max(150, 'Lokasi maksimal 150 huruf.').optional(),
  ketuaPelaksana: z.string().trim().max(120, 'Nama ketua pelaksana maksimal 120 huruf.').optional(),
  tautanFolder: z
    .string()
    .trim()
    .max(500)
    .refine((v) => {
      try {
        const u = new URL(v)
        return u.protocol === 'https:' || u.protocol === 'http:'
      } catch {
        return false
      }
    }, 'Tautan folder dokumentasi harus berawalan https:// atau http://.'),
  cekSampul: z.boolean().optional(),
  cekKegiatan: z.boolean().optional(),
  cekMateri: z.boolean().optional(),
  cekPeserta: z.boolean().optional(),
  cekPanitia: z.boolean().optional(),
})

kelolaFitur.post('/dokumentasi', (req, res) => {
  // Hanya pengurus yang mengajukan folder; bidang diambil dari akun, bukan dari isian.
  if (req.user.role !== 'pengurus' && !eAdmin(req.user.role)) return res.status(403).json({ error: 'Hanya pengurus yang dapat mengajukan folder dokumentasi.' })
  const bidang = kodeBidangUser(req.user)
  if (!bidang) return res.status(403).json({ error: 'Akun ini belum punya bidang, sehingga tidak bisa mengajukan folder dokumentasi.' })
  const parsed = dokSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const salahJadwal = cekJadwal(d.tanggalKegiatan, d.tanggalSelesai)
  if (salahJadwal) return res.status(400).json({ error: salahJadwal })
  const id = randomUUID()
  const namaFolder = formatNamaFolder(bidang, d.namaKegiatan, d.tanggalKegiatan)
  db.prepare(
    `insert into folder_dokumentasi (
      id, proposal_id, nama_kegiatan, bidang, tanggal_kegiatan, nama_folder, tautan_folder,
      cek_sampul, cek_kegiatan, cek_materi, cek_peserta, cek_panitia,
      status, pengunggah_id, pengunggah_nama, tanggal_selesai, lokasi, ketua_pelaksana
    ) values (?,?,?,?,?,?,?,?,?,?,?,?,'menunggu',?,?,?,?,?)`,
  ).run(
    id,
    d.proposalId,
    d.namaKegiatan,
    bidang,
    d.tanggalKegiatan,
    namaFolder,
    d.tautanFolder,
    d.cekSampul ? 1 : 0,
    d.cekKegiatan ? 1 : 0,
    d.cekMateri ? 1 : 0,
    d.cekPeserta ? 1 : 0,
    d.cekPanitia ? 1 : 0,
    req.user.id,
    req.user.nama,
    d.tanggalSelesai ?? '',
    d.lokasi ?? '',
    d.ketuaPelaksana ?? '',
  )
  res.status(201).json(dokOut(db.prepare('select * from folder_dokumentasi where id = ?').get(id)))
})

kelolaFitur.post('/dokumentasi/:id/validasi', (req, res) => {
  if (normalisasiBidang(req.user.bidang) !== 'HUMINKOM' && !eAdmin(req.user.role)) {
    return res.status(403).json({ error: 'Hanya HUMINKOM yang berwenang memvalidasi kelengkapan folder dokumentasi.' })
  }
  const cur = db.prepare('select * from folder_dokumentasi where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Folder dokumentasi tidak ditemukan.' })
  const parsed = z
    .object({
      cekSampul: z.boolean(),
      cekKegiatan: z.boolean(),
      cekMateri: z.boolean(),
      cekPeserta: z.boolean(),
      cekPanitia: z.boolean(),
      status: z.enum(['valid', 'revisi']),
      catatanValidator: z.string().trim().max(500).optional(),
    })
    .safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const semuaLengkap = d.cekSampul && d.cekKegiatan && d.cekMateri && d.cekPeserta && d.cekPanitia
  if (d.status === 'valid' && !semuaLengkap) {
    return res.status(400).json({ error: 'Seluruh 5 item checklist dokumentasi wajib lengkap sebelum dinyatakan valid.' })
  }
  const t = now()
  db.transaction(() => {
    db.prepare(
      `update folder_dokumentasi set
        cek_sampul = ?, cek_kegiatan = ?, cek_materi = ?, cek_peserta = ?, cek_panitia = ?,
        status = ?, catatan_validator = ?, validator_id = ?, validator_nama = ?, updated_at = ?
       where id = ?`,
    ).run(
      d.cekSampul ? 1 : 0,
      d.cekKegiatan ? 1 : 0,
      d.cekMateri ? 1 : 0,
      d.cekPeserta ? 1 : 0,
      d.cekPanitia ? 1 : 0,
      d.status,
      d.catatanValidator ?? '',
      req.user.id,
      req.user.nama,
      t,
      cur.id,
    )
    if (d.status === 'valid') {
      const sudahAda = db.prepare('select id from aset_media where folder_dokumentasi_id = ?').get(cur.id)
      if (!sudahAda) {
        db.prepare(
          `insert into aset_media (id, judul, kategori, bidang, tautan, deskripsi, folder_dokumentasi_id, pembuat_id, pembuat_nama)
           values (?,?,'dokumentasi',?,?,?,?,?,?)`,
        ).run(
          randomUUID(),
          `Dokumentasi: ${cur.nama_kegiatan}`,
          cur.bidang,
          cur.tautan_folder,
          `Folder baku: ${cur.nama_folder}`,
          cur.id,
          req.user.id,
          req.user.nama,
        )
      }
    }
  })()
  res.json(dokOut(db.prepare('select * from folder_dokumentasi where id = ?').get(cur.id)))
})

// ---------- 6. Pustaka Aset Media & Permintaan Aset (CMS-11) ----------

const asetOut = (r) => ({
  id: r.id,
  judul: r.judul,
  kategori: r.kategori,
  bidang: r.bidang,
  tautan: r.tautan,
  deskripsi: r.deskripsi,
  folderDokumentasiId: r.folder_dokumentasi_id ?? undefined,
  pembuatNama: r.pembuat_nama,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
})

kelolaFitur.get('/aset', (_req, res) => {
  res.json(db.prepare('select * from aset_media order by created_at desc').all().map(asetOut))
})

kelolaFitur.post('/aset', (req, res) => {
  if (normalisasiBidang(req.user.bidang) !== 'HUMINKOM' && !eAdmin(req.user.role)) {
    return res.status(403).json({ error: 'Hanya HUMINKOM yang dapat menambah pustaka aset media secara langsung. Bidang lain dapat mengajukan Permintaan Aset.' })
  }
  const parsed = z
    .object({
      judul: z.string().trim().min(3, 'Judul aset minimal 3 huruf.').max(150),
      kategori: z.enum(['logo', 'template', 'dokumentasi', 'publikasi', 'lainnya']),
      tautan: z.string().trim().url('Tautan aset harus berupa URL http/https yang sah.').max(500),
      deskripsi: z.string().trim().max(500).default(''),
    })
    .safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  // Bidang aset ditetapkan dari akun: HUMINKOM untuk pengelola pustaka, admin boleh memilih.
  const bidang = eAdmin(req.user.role) ? String(req.body?.bidang ?? 'HUMINKOM').trim().slice(0, 80) || 'HUMINKOM' : 'HUMINKOM'
  const id = randomUUID()
  db.prepare(
    `insert into aset_media (id, judul, kategori, bidang, tautan, deskripsi, pembuat_id, pembuat_nama)
     values (?,?,?,?,?,?,?,?)`,
  ).run(id, d.judul, d.kategori, bidang, d.tautan, d.deskripsi, req.user.id, req.user.nama)
  res.status(201).json(asetOut(db.prepare('select * from aset_media where id = ?').get(id)))
})

kelolaFitur.delete('/aset/:id', (req, res) => {
  if (normalisasiBidang(req.user.bidang) !== 'HUMINKOM' && !eAdmin(req.user.role)) {
    return res.status(403).json({ error: 'Hanya HUMINKOM yang dapat menghapus aset media.' })
  }
  const info = db.prepare('delete from aset_media where id = ?').run(req.params.id)
  if (!info.changes) return res.status(404).json({ error: 'Aset media tidak ditemukan.' })
  res.status(204).end()
})

const permintaanAsetOut = (r) => ({
  id: r.id,
  judulPermintaan: r.judul_permintaan,
  bidangPemohon: r.bidang_pemohon,
  kebutuhan: r.kebutuhan,
  tenggat: r.tenggat || undefined,
  tautanHasil: r.tautan_hasil || undefined,
  status: r.status,
  catatanValidator: r.catatan_validator || undefined,
  pemohonNama: r.pemohon_nama,
  validatorNama: r.validator_nama || undefined,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
})

kelolaFitur.get('/aset/permintaan', (_req, res) => {
  res.json(db.prepare('select * from permintaan_aset order by created_at desc').all().map(permintaanAsetOut))
})

kelolaFitur.post('/aset/permintaan', (req, res) => {
  const parsed = z
    .object({
      judulPermintaan: z.string().trim().min(3, 'Judul permintaan minimal 3 huruf.').max(150),
      kebutuhan: z.string().trim().min(5, 'Jelaskan kebutuhan aset minimal 5 huruf.').max(1000),
      tenggat: z.string().trim().max(20).optional().default(''),
    })
    .safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const id = randomUUID()
  db.prepare(
    `insert into permintaan_aset (id, judul_permintaan, bidang_pemohon, kebutuhan, tenggat, pemohon_id, pemohon_nama)
     values (?,?,?,?,?,?,?)`,
  ).run(id, d.judulPermintaan, req.user.bidang || 'Umum', d.kebutuhan, d.tenggat, req.user.id, req.user.nama)
  res.status(201).json(permintaanAsetOut(db.prepare('select * from permintaan_aset where id = ?').get(id)))
})

kelolaFitur.patch('/aset/permintaan/:id', (req, res) => {
  if (normalisasiBidang(req.user.bidang) !== 'HUMINKOM' && !eAdmin(req.user.role)) {
    return res.status(403).json({ error: 'Hanya HUMINKOM yang dapat memproses permintaan aset.' })
  }
  const cur = db.prepare('select * from permintaan_aset where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Permintaan aset tidak ditemukan.' })
  const parsed = z
    .object({
      status: z.enum(['menunggu', 'diproses', 'selesai', 'ditolak']),
      tautanHasil: z.string().trim().max(500).optional(),
      catatanValidator: z.string().trim().max(500).optional(),
    })
    .safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  db.prepare(
    `update permintaan_aset set status = ?, tautan_hasil = ?, catatan_validator = ?, validator_id = ?, validator_nama = ?, updated_at = ? where id = ?`,
  ).run(d.status, d.tautanHasil ?? cur.tautan_hasil, d.catatanValidator ?? cur.catatan_validator, req.user.id, req.user.nama, now(), cur.id)
  res.json(permintaanAsetOut(db.prepare('select * from permintaan_aset where id = ?').get(cur.id)))
})

// ---------- 6b. Management Asset HMSI & Peminjaman Asset HMSI (Sekum & Admin) ----------

const bolehKelolaAsset = (user) => Boolean(user && (eAdmin(user.role) || (user.role === 'pengurus' && user.jabatan === 'sekum')))

const asetBarangOut = (r) => ({
  id: r.id,
  kodeAset: r.kode_aset,
  namaBarang: r.nama_barang,
  kategori: r.kategori,
  jumlahTotal: r.jumlah_total,
  jumlahTersedia: r.jumlah_tersedia,
  kondisi: r.kondisi,
  lokasi: r.lokasi,
  keterangan: r.keterangan,
  pembuatNama: r.pembuat_nama,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
})

const asetMutasiOut = (r) => ({
  id: r.id,
  asetId: r.aset_id,
  namaBarang: r.nama_barang ?? '',
  kodeAset: r.kode_aset ?? '',
  jenis: r.jenis,
  jumlah: r.jumlah,
  tanggal: r.tanggal,
  pihak: r.pihak,
  bidangPeminjam: r.bidang_peminjam,
  tanggalKembaliRencana: r.tanggal_kembali_rencana || undefined,
  tanggalKembaliAktual: r.tanggal_kembali_aktual || undefined,
  status: r.status,
  catatan: r.catatan,
  pencatatNama: r.pencatat_nama,
  createdAt: r.created_at,
})

kelolaFitur.get('/aset/barang', (_req, res) => {
  const rows = db.prepare('select * from aset_barang order by nama_barang collate nocase asc, created_at desc').all()
  res.json(rows.map(asetBarangOut))
})

kelolaFitur.post('/aset/barang', (req, res) => {
  if (!bolehKelolaAsset(req.user)) {
    return res.status(403).json({ error: 'Hanya Sekretaris Umum atau Admin yang dapat mengelola asset barang HMSI.' })
  }
  const parsed = z
    .object({
      kodeAset: z.string().trim().max(50).optional().default(''),
      namaBarang: z.string().trim().min(2, 'Nama barang minimal 2 huruf.').max(150),
      kategori: z.enum(['elektronik', 'perlengkapan', 'atribut', 'dokumen', 'lainnya']).default('lainnya'),
      jumlahTotal: z.coerce.number().int().min(0, 'Jumlah tidak boleh negatif.').max(100000).default(0),
      kondisi: z.enum(['baik', 'rusak_ringan', 'rusak_berat', 'hilang']).default('baik'),
      lokasi: z.string().trim().max(150).optional().default(''),
      keterangan: z.string().trim().max(500).optional().default(''),
    })
    .safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const id = randomUUID()
  const tanggal = new Date().toISOString().slice(0, 10)
  db.transaction(() => {
    db.prepare(
      `insert into aset_barang (id, kode_aset, nama_barang, kategori, jumlah_total, jumlah_tersedia, kondisi, lokasi, keterangan, pembuat_id, pembuat_nama)
       values (?,?,?,?,?,?,?,?,?,?,?)`,
    ).run(id, d.kodeAset, d.namaBarang, d.kategori, d.jumlahTotal, d.jumlahTotal, d.kondisi, d.lokasi, d.keterangan, req.user.id, req.user.nama)
    if (d.jumlahTotal > 0) {
      db.prepare(
        `insert into aset_mutasi (id, aset_id, jenis, jumlah, tanggal, pihak, status, catatan, pencatat_id, pencatat_nama)
         values (?,?,?,?,?,?,?,?,?,?)`,
      ).run(randomUUID(), id, 'masuk', d.jumlahTotal, tanggal, 'Inventaris awal', 'selesai', d.keterangan || 'Stok awal saat pendataan asset', req.user.id, req.user.nama)
    }
  })()
  res.status(201).json(asetBarangOut(db.prepare('select * from aset_barang where id = ?').get(id)))
})

kelolaFitur.patch('/aset/barang/:id', (req, res) => {
  if (!bolehKelolaAsset(req.user)) {
    return res.status(403).json({ error: 'Hanya Sekretaris Umum atau Admin yang dapat mengubah asset barang HMSI.' })
  }
  const cur = db.prepare('select * from aset_barang where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Asset barang tidak ditemukan.' })
  const parsed = z
    .object({
      kodeAset: z.string().trim().max(50).optional(),
      namaBarang: z.string().trim().min(2, 'Nama barang minimal 2 huruf.').max(150).optional(),
      kategori: z.enum(['elektronik', 'perlengkapan', 'atribut', 'dokumen', 'lainnya']).optional(),
      kondisi: z.enum(['baik', 'rusak_ringan', 'rusak_berat', 'hilang']).optional(),
      lokasi: z.string().trim().max(150).optional(),
      keterangan: z.string().trim().max(500).optional(),
    })
    .safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  db.prepare(
    `update aset_barang set kode_aset = ?, nama_barang = ?, kategori = ?, kondisi = ?, lokasi = ?, keterangan = ?, updated_at = ? where id = ?`,
  ).run(
    d.kodeAset ?? cur.kode_aset,
    d.namaBarang ?? cur.nama_barang,
    d.kategori ?? cur.kategori,
    d.kondisi ?? cur.kondisi,
    d.lokasi ?? cur.lokasi,
    d.keterangan ?? cur.keterangan,
    now(),
    cur.id,
  )
  res.json(asetBarangOut(db.prepare('select * from aset_barang where id = ?').get(cur.id)))
})

kelolaFitur.delete('/aset/barang/:id', (req, res) => {
  if (!bolehKelolaAsset(req.user)) {
    return res.status(403).json({ error: 'Hanya Sekretaris Umum atau Admin yang dapat menghapus asset barang HMSI.' })
  }
  const info = db.prepare('delete from aset_barang where id = ?').run(req.params.id)
  if (!info.changes) return res.status(404).json({ error: 'Asset barang tidak ditemukan.' })
  res.status(204).end()
})

kelolaFitur.get('/aset/mutasi', (_req, res) => {
  const rows = db
    .prepare(
      `select m.*, b.nama_barang, b.kode_aset
       from aset_mutasi m
       join aset_barang b on b.id = m.aset_id
       order by m.tanggal desc, m.created_at desc`,
    )
    .all()
  res.json(rows.map(asetMutasiOut))
})

kelolaFitur.post('/aset/mutasi', (req, res) => {
  if (!bolehKelolaAsset(req.user)) {
    return res.status(403).json({ error: 'Hanya Sekretaris Umum atau Admin yang dapat mencatat barang masuk, keluar, atau peminjaman.' })
  }
  const parsed = z
    .object({
      asetId: z.string().trim().min(1, 'Pilih asset barang terlebih dahulu.'),
      jenis: z.enum(['masuk', 'keluar', 'pinjam']),
      jumlah: z.coerce.number().int().min(1, 'Jumlah minimal 1 unit.').max(100000),
      tanggal: z.string().trim().min(4, 'Tanggal wajib diisi.').max(20),
      pihak: z.string().trim().max(150).optional().default(''),
      bidangPeminjam: z.string().trim().max(100).optional().default(''),
      tanggalKembaliRencana: z.string().trim().max(20).optional().default(''),
      catatan: z.string().trim().max(500).optional().default(''),
    })
    .safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  if (d.jenis === 'pinjam' && d.pihak.trim().length < 2) {
    return res.status(400).json({ error: 'Nama peminjam wajib diisi minimal 2 huruf.' })
  }

  const aset = db.prepare('select * from aset_barang where id = ?').get(d.asetId)
  if (!aset) return res.status(404).json({ error: 'Asset barang tidak ditemukan.' })
  if ((d.jenis === 'keluar' || d.jenis === 'pinjam') && aset.jumlah_tersedia < d.jumlah) {
    return res.status(400).json({ error: `Stok tersedia (${aset.jumlah_tersedia}) tidak mencukupi untuk jumlah ${d.jumlah}.` })
  }

  const id = randomUUID()
  const status = d.jenis === 'pinjam' ? 'dipinjam' : 'selesai'
  db.transaction(() => {
    if (d.jenis === 'masuk') {
      db.prepare('update aset_barang set jumlah_total = jumlah_total + ?, jumlah_tersedia = jumlah_tersedia + ?, updated_at = ? where id = ?').run(
        d.jumlah,
        d.jumlah,
        now(),
        aset.id,
      )
    } else if (d.jenis === 'keluar') {
      db.prepare('update aset_barang set jumlah_total = jumlah_total - ?, jumlah_tersedia = jumlah_tersedia - ?, updated_at = ? where id = ?').run(
        d.jumlah,
        d.jumlah,
        now(),
        aset.id,
      )
    } else {
      db.prepare('update aset_barang set jumlah_tersedia = jumlah_tersedia - ?, updated_at = ? where id = ?').run(d.jumlah, now(), aset.id)
    }
    db.prepare(
      `insert into aset_mutasi (id, aset_id, jenis, jumlah, tanggal, pihak, bidang_peminjam, tanggal_kembali_rencana, status, catatan, pencatat_id, pencatat_nama)
       values (?,?,?,?,?,?,?,?,?,?,?,?)`,
    ).run(id, aset.id, d.jenis, d.jumlah, d.tanggal, d.pihak, d.bidangPeminjam, d.tanggalKembaliRencana, status, d.catatan, req.user.id, req.user.nama)
  })()

  const saved = db
    .prepare(
      `select m.*, b.nama_barang, b.kode_aset
       from aset_mutasi m
       join aset_barang b on b.id = m.aset_id
       where m.id = ?`,
    )
    .get(id)
  res.status(201).json(asetMutasiOut(saved))
})

kelolaFitur.patch('/aset/mutasi/:id/kembalikan', (req, res) => {
  if (!bolehKelolaAsset(req.user)) {
    return res.status(403).json({ error: 'Hanya Sekretaris Umum atau Admin yang dapat memproses pengembalian asset.' })
  }
  const cur = db.prepare('select * from aset_mutasi where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Data peminjaman tidak ditemukan.' })
  if (cur.jenis !== 'pinjam' || cur.status !== 'dipinjam') {
    return res.status(400).json({ error: 'Data ini bukan peminjaman aktif.' })
  }
  const tglKembali = String(req.body?.tanggalKembaliAktual ?? '').trim() || new Date().toISOString().slice(0, 10)
  const catatanTambahan = String(req.body?.catatan ?? '').trim()
  const catatanBaru = catatanTambahan ? (cur.catatan ? `${cur.catatan} | Kembali: ${catatanTambahan}` : `Kembali: ${catatanTambahan}`) : cur.catatan
  db.transaction(() => {
    db.prepare('update aset_barang set jumlah_tersedia = min(jumlah_total, jumlah_tersedia + ?), updated_at = ? where id = ?').run(
      cur.jumlah,
      now(),
      cur.aset_id,
    )
    db.prepare(`update aset_mutasi set status = 'dikembalikan', tanggal_kembali_aktual = ?, catatan = ? where id = ?`).run(
      tglKembali,
      catatanBaru,
      cur.id,
    )
  })()
  const saved = db
    .prepare(
      `select m.*, b.nama_barang, b.kode_aset
       from aset_mutasi m
       join aset_barang b on b.id = m.aset_id
       where m.id = ?`,
    )
    .get(cur.id)
  res.json(asetMutasiOut(saved))
})

// ---------- 6c. Management Surat Masuk & Surat Keluar (Sekum & Admin) ----------

const JENIS_SURAT = ['Surat Masuk', 'Surat Keluar', 'Surat Internal', 'Laporan', 'Lain-lain']

const suratOut = (r) => ({
  id: r.id,
  title: r.title,
  slug: r.slug,
  perihal: r.perihal || '',
  nomorSurat: r.nomor_surat || '',
  type: r.type,
  pihak: r.pihak || '',
  file: r.file || '',
  createdAt: r.created_at,
  updatedAt: r.updated_at,
})

const suratSchema = z.object({
  type: z.enum(JENIS_SURAT),
  nomorSurat: z.string().trim().min(2, 'Nomor surat wajib diisi.').max(120),
  perihal: z.string().trim().min(2, 'Perihal / jenis surat wajib diisi.').max(500),
  pihak: z.string().trim().max(300).optional().default(''),
  file: z.string().trim().max(500).optional().default(''),
})

const buatSlugSurat = (teks) =>
  String(teks || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'surat'

kelolaFitur.get('/surat', (req, res) => {
  const type = String(req.query?.type ?? '').trim()
  const q = String(req.query?.q ?? '').trim().toLowerCase()

  const clauses = []
  const params = []
  if (type && JENIS_SURAT.includes(type)) {
    clauses.push('type = ?')
    params.push(type)
  }
  if (q) {
    clauses.push('(lower(nomor_surat) like ? or lower(perihal) like ? or lower(coalesce(pihak, \'\')) like ? or lower(title) like ?)')
    const like = `%${q}%`
    params.push(like, like, like, like)
  }

  const where = clauses.length ? `where ${clauses.join(' and ')}` : ''
  const rows = db.prepare(`select * from archives ${where} order by id desc`).all(...params)

  const statsRows = db.prepare('select type, count(*) as c from archives group by type').all()
  const ringkasan = { total: 0, suratMasuk: 0, suratKeluar: 0, suratInternal: 0, lainnya: 0 }
  for (const s of statsRows) {
    ringkasan.total += s.c
    if (s.type === 'Surat Masuk') ringkasan.suratMasuk = s.c
    else if (s.type === 'Surat Keluar') ringkasan.suratKeluar = s.c
    else if (s.type === 'Surat Internal') ringkasan.suratInternal = s.c
    else ringkasan.lainnya += s.c
  }

  res.json({ items: rows.map(suratOut), ringkasan })
})

kelolaFitur.post('/surat', (req, res) => {
  if (!bolehKelolaAsset(req.user)) {
    return res.status(403).json({ error: 'Hanya Sekretaris Umum dan Admin yang dapat mencatat surat.' })
  }
  const parsed = suratSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Data tidak valid.' })
  const d = parsed.data
  const title = `${d.perihal} (${d.nomorSurat})`
  const slug = `${buatSlugSurat(d.nomorSurat)}-${Date.now().toString(36)}`
  const info = db
    .prepare(
      `insert into archives (title, slug, perihal, nomor_surat, type, file, pihak)
       values (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(title, slug, d.perihal, d.nomorSurat, d.type, d.file || 'Arsip Sekretariat', d.pihak || '')
  const saved = db.prepare('select * from archives where id = ?').get(info.lastInsertRowid)
  res.status(201).json(suratOut(saved))
})

kelolaFitur.patch('/surat/:id', (req, res) => {
  if (!bolehKelolaAsset(req.user)) {
    return res.status(403).json({ error: 'Hanya Sekretaris Umum dan Admin yang dapat mengubah data surat.' })
  }
  const cur = db.prepare('select * from archives where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Data surat tidak ditemukan.' })
  const parsed = suratSchema.partial().safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Data tidak valid.' })
  const d = parsed.data
  const nextType = d.type ?? cur.type
  const nextNomor = d.nomorSurat ?? cur.nomor_surat
  const nextPerihal = d.perihal ?? cur.perihal
  const nextPihak = d.pihak !== undefined ? d.pihak : (cur.pihak || '')
  const nextFile = d.file !== undefined ? d.file : cur.file
  const nextTitle = `${nextPerihal} (${nextNomor})`
  db.prepare(
    `update archives
     set type = ?, nomor_surat = ?, perihal = ?, pihak = ?, file = ?, title = ?, updated_at = strftime('%Y-%m-%d %H:%M:%S','now')
     where id = ?`,
  ).run(nextType, nextNomor, nextPerihal, nextPihak, nextFile, nextTitle, cur.id)
  const saved = db.prepare('select * from archives where id = ?').get(cur.id)
  res.json(suratOut(saved))
})

kelolaFitur.delete('/surat/:id', (req, res) => {
  if (!bolehKelolaAsset(req.user)) {
    return res.status(403).json({ error: 'Hanya Sekretaris Umum dan Admin yang dapat menghapus data surat.' })
  }
  const cur = db.prepare('select id from archives where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Data surat tidak ditemukan.' })
  db.prepare('delete from archives where id = ?').run(cur.id)
  res.json({ ok: true })
})

// ---------- 7. Manajemen Konten Sosial Media (CMS-9) ----------

const MAKS_GAMBAR = 10
const gambarDari = (id) => db.prepare('select id, file from konten_sosmed_foto where konten_id = ? order by created_at, rowid').all(id)
// HUMINKOM dan Admin selalu boleh; pengaju hanya selama kontennya belum tayang.
const bolehGambar = (user, r) => normalisasiBidang(user.bidang) === 'HUMINKOM' || eAdmin(user.role) || (r.pengaju_id === user.id && r.status !== 'tayang')

const sosmedOut = (r, user) => ({
  foto: gambarDari(r.id).map((g) => g.id),
  bisaFoto: bolehGambar(user, r),
  id: r.id,
  judul: r.judul,
  platform: r.platform,
  jenis: r.jenis,
  bidang: r.bidang,
  jadwalTayang: r.jadwal_tayang,
  tanggalPublish: r.tanggal_publish || undefined,
  tautanKonten: r.tautan_konten || undefined,
  tautanDesain: r.tautan_desain || undefined,
  takrir: r.takrir,
  status: r.status,
  catatanValidator: r.catatan_validator || undefined,
  pengajuNama: r.pengaju_nama,
  validatorNama: r.validator_nama || undefined,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
})

kelolaFitur.get('/sosmed', (req, res) => {
  res.json(db.prepare('select * from konten_sosmed order by jadwal_tayang desc, created_at desc').all().map((r) => sosmedOut(r, req.user)))
})

const sosmedSchema = z.object({
  judul: z.string().trim().min(3, 'Judul konten minimal 3 huruf.').max(150),
  platform: z.string().trim().min(1, 'Platform wajib diisi.').max(40, 'Nama platform maksimal 40 huruf.'),
  jenis: z.enum(['feed', 'reels', 'story', 'video', 'artikel', 'podcast']),
  bidang: z.string().trim().max(80).optional(),
  jadwalTayang: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Jadwal tayang harus berformat TTTT-BB-HH.'),
  tanggalPublish: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal publish harus berformat TTTT-BB-HH.').or(z.literal('')).optional(),
  tautanKonten: z.string().trim().max(500).optional().default(''),
  tautanDesain: z.string().trim().max(500).optional().default(''),
  takrir: z.string().trim().max(2000).optional().default(''),
  status: z.enum(['draf', 'terjadwal', 'tayang', 'revisi']).optional(),
})

kelolaFitur.post('/sosmed', (req, res) => {
  if (req.user.role !== 'pengurus' && !eAdmin(req.user.role)) return res.status(403).json({ error: 'Hanya pengurus yang dapat mengajukan konten sosial media.' })
  const parsed = sosmedSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const isHuminkom = normalisasiBidang(req.user.bidang) === 'HUMINKOM' || eAdmin(req.user.role)
  const id = randomUUID()
  db.prepare(
    `insert into konten_sosmed (
      id, judul, platform, jenis, bidang, jadwal_tayang, tautan_konten, tautan_desain, takrir, status, pengaju_id, pengaju_nama, tanggal_publish
    ) values (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
  ).run(
    id,
    d.judul,
    d.platform,
    d.jenis,
    isHuminkom ? (d.bidang || req.user.bidang || 'HUMINKOM') : (req.user.bidang || 'HUMINKOM'),
    d.jadwalTayang,
    d.tautanKonten,
    d.tautanDesain,
    d.takrir,
    isHuminkom ? (d.status ?? 'terjadwal') : 'draf',
    req.user.id,
    req.user.nama,
    d.tanggalPublish ?? '',
  )
  res.status(201).json(sosmedOut(db.prepare('select * from konten_sosmed where id = ?').get(id), req.user))
})

kelolaFitur.patch('/sosmed/:id', (req, res) => {
  if (normalisasiBidang(req.user.bidang) !== 'HUMINKOM' && !eAdmin(req.user.role)) {
    return res.status(403).json({ error: 'Hanya HUMINKOM yang berwenang memvalidasi atau mengubah status jadwal tayang sosial media.' })
  }
  const cur = db.prepare('select * from konten_sosmed where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Konten sosial media tidak ditemukan.' })
  const parsed = sosmedSchema
    .extend({ catatanValidator: z.string().trim().max(500).optional() })
    .partial()
    .safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  // .partial() tetap menjalankan .default(), jadi hanya kunci yang dikirim yang dipakai.
  const d = Object.fromEntries(Object.entries(parsed.data).filter(([k]) => Object.hasOwn(req.body, k)))
  db.prepare(
    `update konten_sosmed set
      judul = ?, platform = ?, jenis = ?, jadwal_tayang = ?, tanggal_publish = ?,
      tautan_konten = ?, tautan_desain = ?, takrir = ?, status = ?,
      catatan_validator = ?, validator_id = ?, validator_nama = ?, updated_at = ?
     where id = ?`,
  ).run(
    d.judul ?? cur.judul,
    d.platform ?? cur.platform,
    d.jenis ?? cur.jenis,
    d.jadwalTayang ?? cur.jadwal_tayang,
    d.tanggalPublish ?? cur.tanggal_publish,
    d.tautanKonten ?? cur.tautan_konten,
    d.tautanDesain ?? cur.tautan_desain,
    d.takrir ?? cur.takrir,
    d.status ?? cur.status,
    d.catatanValidator ?? cur.catatan_validator,
    req.user.id,
    req.user.nama,
    now(),
    cur.id,
  )
  res.json(sosmedOut(db.prepare('select * from konten_sosmed where id = ?').get(cur.id), req.user))
})

kelolaFitur.delete('/sosmed/:id', (req, res) => {
  if (normalisasiBidang(req.user.bidang) !== 'HUMINKOM' && !eAdmin(req.user.role)) {
    return res.status(403).json({ error: 'Hanya HUMINKOM yang dapat menghapus jadwal konten sosial media.' })
  }
  const gambar = gambarDari(req.params.id)
  const info = db.prepare('delete from konten_sosmed where id = ?').run(req.params.id)
  if (!info.changes) return res.status(404).json({ error: 'Konten sosial media tidak ditemukan.' })
  gambar.forEach((g) => removeImage(g.file))
  res.status(204).end()
})

const rawGambar = express.raw({ type: () => true, limit: config.maxImageBytes })
const ambilKonten = (req, res) => {
  const r = db.prepare('select * from konten_sosmed where id = ?').get(req.params.id)
  if (!r) res.status(404).json({ error: 'Konten sosial media tidak ditemukan.' })
  return r
}

kelolaFitur.post('/sosmed/:id/foto', (req, res, next) => {
  const r = ambilKonten(req, res)
  if (!r) return
  if (!bolehGambar(req.user, r)) return res.status(403).json({ error: 'Anda tidak bisa menambah gambar pada konten ini.' })
  rawGambar(req, res, async (err) => {
    try {
      if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'Gambar terlalu besar. Maksimal 10 MB.' })
      if (err) return next(err)
      if (gambarDari(r.id).length >= MAKS_GAMBAR) return res.status(409).json({ error: `Maksimal ${MAKS_GAMBAR} gambar per konten.` })
      const type = detectImage(req.body)
      const file = type && (await saveImage(req.body, type))
      if (!file) return res.status(415).json({ error: 'Berkas harus berupa gambar (JPG, PNG, atau WebP).' })
      const id = randomUUID()
      db.prepare('insert into konten_sosmed_foto (id, konten_id, file) values (?,?,?)').run(id, r.id, file)
      res.status(201).json({ id })
    } catch (e) {
      next(e)
    }
  })
})

kelolaFitur.get('/sosmed/:id/foto/:fotoId', (req, res) => {
  const g = db.prepare('select file from konten_sosmed_foto where id = ? and konten_id = ?').get(req.params.fotoId, req.params.id)
  if (!g) return res.status(404).json({ error: 'Gambar tidak ditemukan.' })
  res.setHeader('Cache-Control', 'private, max-age=3600')
  res.sendFile(join(imageDir, g.file))
})

kelolaFitur.delete('/sosmed/:id/foto/:fotoId', (req, res) => {
  const r = ambilKonten(req, res)
  if (!r) return
  if (!bolehGambar(req.user, r)) return res.status(403).json({ error: 'Anda tidak bisa menghapus gambar pada konten ini.' })
  const g = db.prepare('select file from konten_sosmed_foto where id = ? and konten_id = ?').get(req.params.fotoId, r.id)
  if (!g) return res.status(404).json({ error: 'Gambar tidak ditemukan.' })
  db.prepare('delete from konten_sosmed_foto where id = ?').run(req.params.fotoId)
  removeImage(g.file)
  res.json({ ok: true })
})

// ---------- 8. Seleksi Kandidat Pemilihan Ketua Umum (PUB-16) ----------

// Tambahkan kolom persyaratan SK MUBES V secara aman bila belum tersedia di tabel pemilihan_kandidat.
try {
  const cols = db.prepare('pragma table_info(pemilihan_kandidat)').all().map((c) => c.name)
  if (!cols.includes('semester')) db.exec('alter table pemilihan_kandidat add column semester integer')
  if (!cols.includes('ipk')) db.exec('alter table pemilihan_kandidat add column ipk real')
  if (!cols.includes('pengalaman_hmsi')) db.exec("alter table pemilihan_kandidat add column pengalaman_hmsi text not null default ''")
  if (!cols.includes('program_unggulan')) db.exec("alter table pemilihan_kandidat add column program_unggulan text not null default ''")
  if (!cols.includes('tema_esai')) db.exec("alter table pemilihan_kandidat add column tema_esai text not null default ''")
  if (!cols.includes('setuju_sk')) db.exec('alter table pemilihan_kandidat add column setuju_sk integer not null default 0')
  if (!cols.includes('foto_url')) db.exec("alter table pemilihan_kandidat add column foto_url text not null default ''")
} catch {
  /* tabel belum siap */
}

const kandidatOut = (r) => ({
  id: r.id,
  nama: r.nama,
  nim: r.nim,
  email: r.email,
  angkatan: r.angkatan,
  semester: r.semester ?? undefined,
  ipk: r.ipk ?? undefined,
  pengalamanHmsi: r.pengalaman_hmsi || undefined,
  programUnggulan: r.program_unggulan || undefined,
  temaEsai: r.tema_esai || undefined,
  setujuSk: r.setuju_sk === 1,
  visi: r.visi,
  misi: r.misi,
  linkGdrive: r.link_gdrive || undefined,
  berkasCv: r.berkas_cv || undefined,
  berkasPortofolio: r.berkas_portofolio || undefined,
  berkasSks: r.berkas_sks || undefined,
  cekCv: r.cek_cv === 1,
  cekPortofolio: r.cek_portofolio === 1,
  cekSks: r.cek_sks === 1,
  statusBerkas: r.status_berkas,
  catatanBerkas: r.catatan_berkas || undefined,
  pemeriksaBerkasNama: r.pemeriksa_berkas_nama || undefined,
  keputusanWawancara: r.keputusan_wawancara,
  catatanWawancara: r.catatan_wawancara || undefined,
  pewawancaraNama: r.pewawancara_nama || undefined,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
})

publikFitur.get('/pemilihan/kandidat-lolos', (_req, res) => {
  const rows = db.prepare("select * from pemilihan_kandidat where keputusan_wawancara = 'terima' order by nama collate nocase").all()
  res.json(
    rows.map((r) => ({
      id: r.id,
      nama: r.nama,
      nim: r.nim,
      angkatan: r.angkatan,
      visi: r.visi,
      misi: r.misi,
      fotoUrl: r.foto_url || undefined,
    })),
  )
})

publikFitur.post('/pemilihan/daftar', (req, res) => {
  const parsed = z
    .object({
      nama: z.string().trim().min(2, 'Nama minimal 2 huruf.').max(100),
      nim: z.string().trim().regex(/^\d{6,20}$/, 'NIM harus berupa angka 6 sampai 20 digit.'),
      email: z.string().trim().toLowerCase().email('Email tidak valid.').max(120),
      angkatan: z.string().trim().max(10).default(''),
      semester: z.coerce.number().int('Semester harus bilangan bulat.').min(3, 'Minimal duduk di semester 3.').max(6, 'Maksimal semester 6.').optional(),
      ipk: z.coerce.number().min(3.0, 'IPK minimal 3.00 sesuai SK MUBES V.').max(4.0, 'IPK maksimal 4.00.').optional(),
      pengalamanHmsi: z.string().trim().max(300).optional().default(''),
      programUnggulan: z.string().trim().max(2000).optional().default(''),
      temaEsai: z.string().trim().max(300).optional().default(''),
      setujuSk: z.boolean().optional().default(false),
      visi: z.string().trim().min(10, 'Visi minimal 10 huruf.').max(1000),
      misi: z.string().trim().min(10, 'Misi minimal 10 huruf.').max(2000),
      linkGdrive: z.string().trim().max(500).optional().default(''),
      berkasCv: z.string().trim().max(500).optional().default(''),
      berkasPortofolio: z.string().trim().max(500).optional().default(''),
      berkasSks: z.string().trim().max(500).optional().default(''),
    })
    .safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  if (db.prepare('select 1 from pemilihan_kandidat where nim = ?').get(d.nim)) {
    return res.status(409).json({ error: 'NIM ini sudah terdaftar sebagai bakal calon Ketua Umum.' })
  }
  const id = randomUUID()
  db.prepare(
    `insert into pemilihan_kandidat (
      id, nama, nim, email, angkatan, semester, ipk, pengalaman_hmsi, program_unggulan, tema_esai, setuju_sk,
      visi, misi, link_gdrive, berkas_cv, berkas_portofolio, berkas_sks
    ) values (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
  ).run(
    id,
    d.nama,
    d.nim,
    d.email,
    d.angkatan,
    d.semester ?? null,
    d.ipk ?? null,
    d.pengalamanHmsi,
    d.programUnggulan,
    d.temaEsai,
    d.setujuSk ? 1 : 0,
    d.visi,
    d.misi,
    d.linkGdrive,
    d.berkasCv,
    d.berkasPortofolio,
    d.berkasSks,
  )
  res.status(201).json({ ok: true, id })
})

// Berisi data pribadi calon, tautan berkas, dan catatan wawancara: hanya pemeriksa berkas dan panel pewawancara.
kelolaFitur.get('/pemilihan/kandidat', (req, res) => {
  if (!bolehPeriksaBerkasRekrutmen(req.user) && !adalahPanelPewawancara(req.user)) {
    return res.status(403).json({ error: 'Data calon Ketua Umum hanya dapat dilihat PAO, Admin, dan panel pewawancara.' })
  }
  res.json(db.prepare('select * from pemilihan_kandidat order by created_at desc').all().map(kandidatOut))
})

kelolaFitur.post('/pemilihan/kandidat/:id/berkas', (req, res) => {
  const bolehVerifikasi =
    req.user?.role === 'admin' || (req.user?.role === 'pengurus' && kodeBidangUser(req.user) === 'PAO')
  if (!bolehVerifikasi) {
    return res.status(403).json({ error: 'Hanya Bidang PAO atau Admin yang berwenang memverifikasi berkas bakal calon Ketua Umum.' })
  }
  const cur = db.prepare('select * from pemilihan_kandidat where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Kandidat tidak ditemukan.' })
  const parsed = z
    .object({
      cekCv: z.boolean().optional(),
      cekPortofolio: z.boolean().optional(),
      cekSks: z.boolean().optional(),
      statusBerkas: z.enum(['menunggu', 'terima', 'revisi', 'tolak']),
      catatanBerkas: z.string().trim().max(500).optional(),
    })
    .safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  db.prepare(
    `update pemilihan_kandidat set
      cek_cv = ?, cek_portofolio = ?, cek_sks = ?,
      status_berkas = ?, catatan_berkas = ?,
      pemeriksa_berkas_id = ?, pemeriksa_berkas_nama = ?, updated_at = ?
     where id = ?`,
  ).run(
    (d.cekCv ?? cur.cek_cv === 1) ? 1 : 0,
    (d.cekPortofolio ?? cur.cek_portofolio === 1) ? 1 : 0,
    (d.cekSks ?? cur.cek_sks === 1) ? 1 : 0,
    d.statusBerkas,
    d.catatanBerkas ?? cur.catatan_berkas ?? '',
    req.user.id,
    req.user.nama,
    now(),
    cur.id,
  )
  res.json(kandidatOut(db.prepare('select * from pemilihan_kandidat where id = ?').get(cur.id)))
})

kelolaFitur.post('/pemilihan/kandidat/:id/wawancara', (req, res) => {
  if (!adalahPanelPewawancara(req.user)) {
    return res.status(403).json({
      error: 'Keputusan wawancara kandidat Ketua Umum hanya dapat diberikan oleh Kaprodi, Pembina, Ketua Umum, Ketua Bidang PAO, atau Wakil Sekretaris Bidang PAO.',
    })
  }
  const cur = db.prepare('select * from pemilihan_kandidat where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Kandidat tidak ditemukan.' })
  const parsed = z
    .object({
      keputusan: z.enum(['terima', 'tolak']),
      catatan: z.string().trim().max(500).optional(),
    })
    .safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  db.prepare(
    `update pemilihan_kandidat set
      keputusan_wawancara = ?, catatan_wawancara = ?,
      pewawancara_id = ?, pewawancara_nama = ?, updated_at = ?
     where id = ?`,
  ).run(d.keputusan, d.catatan ?? cur.catatan_wawancara ?? '', req.user.id, req.user.nama, now(), cur.id)
  res.json(kandidatOut(db.prepare('select * from pemilihan_kandidat where id = ?').get(cur.id)))
})
