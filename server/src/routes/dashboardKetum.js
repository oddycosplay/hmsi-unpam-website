import { Router } from 'express'
import { requireAuth } from '../auth.js'
import { db } from '../db.js'
import { BIDANG_BAKU, eSuperAdmin, kodeBidangUser, namaBidangBaku, normalisasiBidang } from '../akses.js'
import { periodeSekarang } from './proker.js'

// Ringkasan read-only untuk dashboard Ketua Umum & dashboard masing-masing bidang/BPH.
export const dashboardKetum = Router()

const todayWIB = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())
const periodeValid = (v) => /^\d{4}-\d{4}$/.test(v) && Number(v.slice(5)) === Number(v.slice(0, 4)) + 1

function cekKetum(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Belum masuk.' })
  if (eSuperAdmin(req.user.role) || (req.user.role === 'pengurus' && req.user.jabatan === 'ketum')) return next()
  return res.status(403).json({ error: 'Dashboard ini hanya untuk Ketua Umum.' })
}

function cekPengurusAtauAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Belum masuk.' })
  if (eSuperAdmin(req.user.role) || req.user.role === 'admin' || req.user.role === 'pengurus') return next()
  return res.status(403).json({ error: 'Akses ditolak.' })
}

// Kode bidang baku bila dikenali; selain itu bidang bebas ditampung apa adanya.
const kodeDari = (teks) => normalisasiBidang(teks) ?? (String(teks ?? '').trim() || null)

function bucketKosong(kode) {
  const baku = BIDANG_BAKU.find((b) => b.kode === kode)
  return {
    kode,
    nama: baku ? namaBidangBaku(kode) : kode,
    kpi: { pengurusAkun: 0, anggotaStruktur: 0, todo: { selesai: 0, total: 0 } },
    proposal: { draf: 0, menunggu: 0, revisi: 0, ditolak: 0, disetujui: 0, diajukan: 0 },
    proker: { rencana: 0, terlaksana: 0, terjadwal: 0, batal: 0 },
  }
}

function hitungRingkasanKepengurusan(periodeDiminta) {
  const hari = todayWIB()
  const tersedia = [...new Set([
    ...db.prepare('select distinct periode from proker').all().map((r) => r.periode),
    ...db.prepare('select distinct periode from struktur').all().map((r) => r.periode),
  ])].sort().reverse()
  const diminta = String(periodeDiminta ?? '').trim()
  const periode = periodeValid(diminta) ? diminta : (tersedia[0] ?? periodeSekarang(hari))

  const bucket = new Map()
  const ambil = (teks) => {
    const kode = kodeDari(teks)
    if (!kode) return null
    if (!bucket.has(kode)) bucket.set(kode, bucketKosong(kode))
    return bucket.get(kode)
  }
  // Urutan awal: semua bidang baku selalu tampil, meski kosong.
  for (const b of BIDANG_BAKU) ambil(b.kode)

  // KPI pengurus: akun pengurus aktif per bidang (akun jabatan tanpa bidang masuk BPH).
  const akun = db.prepare("select id, bidang, jabatan from users where role = 'pengurus' and status = 'approved'").all()
  for (const u of akun) {
    const kode = kodeBidangUser(u)
    const b = kode && ambil(kode)
    if (b) b.kpi.pengurusAkun++
  }

  // KPI struktur: anggota pengurus yang tercatat pada periode terpilih.
  for (const s of db.prepare('select bidang from struktur where periode = ?').all(periode)) {
    const b = ambil(s.bidang)
    if (b) b.kpi.anggotaStruktur++
  }

  // To-do per bidang: jumlah yang sudah selesai dan total.
  for (const t of db.prepare('select bidang, selesai from todo').all()) {
    const b = ambil(t.bidang)
    if (!b) continue
    b.kpi.todo.total++
    if (t.selesai) b.kpi.todo.selesai++
  }

  // Kinerja proposal (seluruh waktu, karena proposal belum memiliki periode).
  for (const p of db.prepare('select bidang, status, diajukan_at from proposals').all()) {
    const b = ambil(p.bidang)
    if (!b) continue
    if (p.diajukan_at) b.proposal.diajukan++
    if (p.status in b.proposal) b.proposal[p.status]++
  }

  // Proker pada periode terpilih. Terlaksana: proposal disetujui dan tanggal kegiatannya sudah lewat.
  const jadwalRows = db
    .prepare(
      `select k.id, k.bidang, k.nama, k.periode, k.batal, k.status as terbit, k.tanggal, k.proposal_id,
              p.status as p_status, p.tanggal_pelaksanaan as p_tanggal
         from proker k left join proposals p on p.id = k.proposal_id
        where k.periode = ?
        order by k.bidang collate nocase, coalesce(k.tanggal, p.tanggal_pelaksanaan, '9999-99-99'), k.nama collate nocase`,
    )
    .all(periode)
  const jadwal = []
  for (const r of jadwalRows) {
    const b = ambil(r.bidang)
    const tgl = r.tanggal ?? r.p_tanggal ?? null
    let status
    if (r.batal) status = 'batal'
    else if (!r.proposal_id) status = 'rencana'
    else if (r.p_status === 'disetujui') status = tgl && tgl <= hari ? 'terlaksana' : 'terjadwal'
    else status = 'persiapan'
    if (b) {
      b.proker.rencana += r.batal ? 0 : 1
      if (r.batal) b.proker.batal++
      if (status === 'terlaksana') b.proker.terlaksana++
      if (status === 'terjadwal') b.proker.terjadwal++
    }
    jadwal.push({ id: r.id, bidang: kodeDari(r.bidang) ?? '', nama: r.nama, periode: r.periode, tanggal: tgl, status, terbit: r.terbit === 'terbit' })
  }

  const bidang = [...bucket.values()].map((b) => ({ ...b, bakuBidang: BIDANG_BAKU.some((x) => x.kode === b.kode) }))
  return { hariIni: hari, periode, periodeTersedia: tersedia, bidang, jadwal }
}

const hitungScalar = (sql, ...params) => {
  try {
    const row = db.prepare(sql).get(...params)
    return Number(Object.values(row ?? {})[0] ?? 0)
  } catch {
    return 0
  }
}

dashboardKetum.get('/dashboard-ketum', requireAuth, cekKetum, (req, res) => {
  res.json(hitungRingkasanKepengurusan(req.query.periode))
})

dashboardKetum.get('/dashboard-bidang', requireAuth, cekPengurusAtauAdmin, (req, res) => {
  const bolehLintas = eSuperAdmin(req.user.role) || req.user.role === 'admin' || req.user.jabatan === 'ketum'
  const kodeAkun = kodeBidangUser(req.user) ?? 'HUMINKOM'
  const dimintaBidang = kodeDari(req.query.bidang)
  const kodeTarget = bolehLintas && dimintaBidang ? dimintaBidang : kodeAkun
  const jabatan = req.user.jabatan ?? ''

  const ringkasan = hitungRingkasanKepengurusan(req.query.periode)
  const bidang = ringkasan.bidang.find((b) => b.kode === kodeTarget) ?? bucketKosong(kodeTarget)
  const jadwal = ringkasan.jadwal.filter((j) => j.bidang === kodeTarget)

  const khusus = {}
  if (kodeTarget === 'BPH') {
    if (jabatan === 'sekum' || bolehLintas) {
      const totalProkerAll = ringkasan.bidang.reduce((s, b) => s + b.proker.rencana, 0)
      const terlaksanaAll = ringkasan.bidang.reduce((s, b) => s + b.proker.terlaksana, 0)
      khusus.sekum = {
        dokumen: hitungScalar('select count(*) from dokumen'),
        notulensi: hitungScalar('select count(*) from notulensi'),
        beritaAcara: hitungScalar('select count(*) from berita_acara'),
        agenda: hitungScalar("select count(*) from agenda where status = 'terbit'"),
        proposalMenunggu: hitungScalar("select count(*) from proposals where status = 'menunggu' and tahap = 'sekum'"),
        proposalRevisi: hitungScalar("select count(*) from proposals where status = 'revisi' and tahap = 'sekum'"),
        prokerSemuaBidang: { rencana: totalProkerAll, terlaksana: terlaksanaAll },
      }
    }
    if (jabatan === 'bendahara' || bolehLintas) {
      khusus.bendahara = {
        proposalMenunggu: hitungScalar("select count(*) from proposals where status = 'menunggu' and tahap = 'bendahara'"),
        proposalRevisi: hitungScalar("select count(*) from proposals where status = 'revisi' and tahap = 'bendahara'"),
        danaKampanye: hitungScalar("select count(*) from dana where status = 'terbit' and coalesce(lingkup, 'eksternal') = 'eksternal'"),
        danaMasuk: hitungScalar("select coalesce(sum(jumlah), 0) from dana_mutasi where jenis = 'masuk'"),
        danaKeluar: hitungScalar("select coalesce(sum(jumlah), 0) from dana_mutasi where jenis = 'keluar'"),
        pengeluaranKegiatan: hitungScalar('select coalesce(sum(jumlah), 0) from agenda_pengeluaran'),
        transaksiPengeluaran: hitungScalar('select count(*) from agenda_pengeluaran'),
      }
    }
  } else if (kodeTarget === 'HUMINKOM') {
    khusus.huminkom = {
      berita: hitungScalar("select count(*) from berita where status = 'terbit'"),
      pengumuman: hitungScalar("select count(*) from pengumuman where status = 'terbit'"),
      album: hitungScalar("select count(*) from album where status = 'terbit'"),
      video: hitungScalar("select count(*) from video_galeri where status = 'terbit'"),
      sosmed: hitungScalar('select count(*) from konten_sosmed'),
    }
  } else if (kodeTarget === 'PA') {
    khusus.pa = {
      publikasi: hitungScalar("select count(*) from publikasi where status = 'terbit'"),
    }
  } else if (kodeTarget === 'PAO') {
    khusus.pao = {
      pendaftarRekrutmen: hitungScalar('select count(*) from rekrutmen_pendaftar'),
      kandidatKetum: hitungScalar('select count(*) from pemilihan_kandidat'),
    }
  } else if (kodeTarget === 'KWH') {
    khusus.kwh = {
      usaha: hitungScalar("select count(*) from usaha where status = 'terbit'"),
      mitra: hitungScalar("select count(*) from mitra where status = 'terbit'"),
      ajuanKerjasama: hitungScalar('select count(*) from ajuan_kerjasama'),
    }
  } else if (kodeTarget === 'MB') {
    khusus.mb = {
      prestasi: hitungScalar("select count(*) from prestasi where status = 'terbit'"),
      agendaBakat: hitungScalar("select count(*) from agenda where label_bakat is not null and label_bakat != ''"),
    }
  }

  res.json({
    hariIni: ringkasan.hariIni,
    periode: ringkasan.periode,
    periodeTersedia: ringkasan.periodeTersedia,
    jabatan,
    bidang,
    jadwal,
    khusus,
  })
})
