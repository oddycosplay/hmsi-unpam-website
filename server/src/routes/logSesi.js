import { Router } from 'express'
import { z } from 'zod'
import { requireAuth, requireRole } from '../auth.js'
import { db } from '../db.js'


// Khusus super admin: log login, akun yang sedang online, trafik per akun, dan izin masuk per akun.
export const logSesi = Router()
logSesi.use(requireAuth, requireRole('super_admin'))

const ONLINE_MENIT = 15
const hariWIB = (offsetHari = 0) => {
  const d = new Date(Date.now() + offsetHari * 86400000)
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(d)
}

logSesi.get('/log-sesi', (_req, res) => {
  const batas = new Date(Date.now() - ONLINE_MENIT * 60000).toISOString()
  const hariIni = hariWIB()
  const mingguAwal = hariWIB(-6)
  const akun = db.prepare("select id, nama, email, role, jabatan, login_aktif from users where status = 'approved' order by nama collate nocase").all()
  const trafikHariIni = Object.fromEntries(db.prepare('select user_id, jumlah from trafik where tanggal = ?').all(hariIni).map((r) => [r.user_id, r.jumlah]))
  const trafikMingguan = db
    .prepare('select user_id, sum(jumlah) as total, max(terakhir_at) as terakhir from trafik where tanggal >= ? group by user_id')
    .all(mingguAwal)
  const mingguan = Object.fromEntries(trafikMingguan.map((r) => [r.user_id, r]))
  const terakhirLogin = Object.fromEntries(
    db.prepare("select user_id, max(created_at) as at from log_sesi where peristiwa = 'masuk' group by user_id").all().map((r) => [r.user_id, r.at]),
  )
  const online = akun
    .filter((u) => mingguan[u.id]?.terakhir && mingguan[u.id].terakhir >= batas)
    .map((u) => ({ id: u.id, nama: u.nama, role: u.role, jabatan: u.jabatan, terakhirAktif: mingguan[u.id].terakhir, jumlahHariIni: trafikHariIni[u.id] ?? 0 }))
  res.json({
    hariIni,
    onlineMenit: ONLINE_MENIT,
    online,
    akun: akun.map((u) => ({
      id: u.id,
      nama: u.nama,
      email: u.email,
      role: u.role,
      jabatan: u.jabatan ?? null,
      bolehMasuk: u.login_aktif !== 0,
      terakhirMasuk: terakhirLogin[u.id] ?? null,
      terakhirAktif: mingguan[u.id]?.terakhir ?? null,
      trafikHariIni: trafikHariIni[u.id] ?? 0,
      trafik7Hari: mingguan[u.id]?.total ?? 0,
    })),
    kejadian: db.prepare('select nama, email, peristiwa, ip, agen, created_at from log_sesi order by created_at desc limit 200').all(),
  })
})

const izinSchema = z.object({ bolehMasuk: z.boolean({ error: 'Izin masuk harus benar atau salah.' }) })
logSesi.patch('/akun/:id/izin-masuk', (req, res) => {
  const parsed = izinSchema.safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Data tidak valid.' })
  const target = db.prepare('select id, nama, email, role, login_aktif from users where id = ?').get(req.params.id)
  if (!target) return res.status(404).json({ error: 'Akun tidak ditemukan.' })
  if (target.id === req.user.id && !parsed.data.bolehMasuk) return res.status(409).json({ error: 'Tidak dapat menonaktifkan akun sendiri.' })
  if (target.role === 'super_admin' && !parsed.data.bolehMasuk) {
    const lain = db.prepare("select count(*) as n from users where role = 'super_admin' and status = 'approved' and login_aktif != 0 and id != ?").get(target.id).n
    if (lain === 0) return res.status(409).json({ error: 'Super admin terakhir tidak boleh dinonaktifkan.' })
  }
  db.prepare('update users set login_aktif = ? where id = ?').run(parsed.data.bolehMasuk ? 1 : 0, target.id)
  res.json({ id: target.id, bolehMasuk: parsed.data.bolehMasuk })
})
