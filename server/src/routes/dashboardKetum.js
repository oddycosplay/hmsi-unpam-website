import { Router } from 'express'
import { requireAuth } from '../auth.js'
import { db } from '../db.js'
import { BIDANG_BAKU, eSuperAdmin, kodeBidangUser, namaBidangBaku, normalisasiBidang } from '../akses.js'
import { periodeSekarang } from './proker.js'

// Ringkasan read-only untuk dashboard Ketua Umum: KPI per bidang, kinerja proposal dan proker, serta jadwal proker.
// Hanya Ketua Umum dan Super Admin yang boleh mengakses.
export const dashboardKetum = Router()

const todayWIB = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())
const periodeValid = (v) => /^\d{4}-\d{4}$/.test(v) && Number(v.slice(5)) === Number(v.slice(0, 4)) + 1

function cekKetum(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Belum masuk.' })
  if (eSuperAdmin(req.user.role) || (req.user.role === 'pengurus' && req.user.jabatan === 'ketum')) return next()
  return res.status(403).json({ error: 'Dashboard ini hanya untuk Ketua Umum.' })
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

dashboardKetum.get('/dashboard-ketum', requireAuth, cekKetum, (req, res) => {
  const hari = todayWIB()
  const tersedia = [...new Set([
    ...db.prepare('select distinct periode from proker').all().map((r) => r.periode),
    ...db.prepare('select distinct periode from struktur').all().map((r) => r.periode),
  ])].sort().reverse()
  const diminta = String(req.query.periode ?? '').trim()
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
  res.json({ hariIni: hari, periode, periodeTersedia: tersedia, bidang, jadwal })
})
