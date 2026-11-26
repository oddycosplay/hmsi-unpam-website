import { Router } from 'express'
import { z } from 'zod'
import { bumpTokenVersion, requireAuth, requireRole } from '../auth.js'
import { db, toProfile } from '../db.js'
import bcrypt from 'bcryptjs'
import { eSuperAdmin } from '../akses.js'

const router = Router()
router.use(requireAuth, requireRole('admin'))

router.get('/profiles', (req, res) => {
  const status = z.enum(['pending', 'approved', 'rejected']).safeParse(req.query.status)
  if (!status.success) return res.status(400).json({ error: 'Status tidak valid.' })
  const rows = db
    .prepare("select * from users where status = ? and coalesce(role,'') not in ('admin','super_admin') order by created_at desc")
    .all(status.data)
  res.json(rows.map(toProfile))
})

const decideSchema = z.discriminatedUnion('approve', [
  z.object({
    approve: z.literal(true),
    role: z.enum(['pengurus', 'pembina', 'kaprodi']),
    jabatan: z.enum(['sekum', 'bendahara', 'ketum', 'wakil_kabid', 'kepala_bidang', 'anggota'], { error: 'Jabatan tidak valid.' }).nullish(),
    bidang: z.string().trim().max(80).optional(),
    departemen: z.string().trim().max(80).optional(),
    nim: z.string().trim().max(30).optional(),
  }),
  z.object({ approve: z.literal(false), alasan: z.string().trim().min(1).max(500) }),
])

router.post('/profiles/:id/decide', (req, res) => {
  const parsed = decideSchema.safeParse(req.body)
  if (!parsed.success) {
    const msg = parsed.error.issues.find((i) => i.path.includes('jabatan'))?.message
    return res.status(400).json({ error: msg ?? 'Keputusan tidak valid. Penolakan wajib disertai alasan.' })
  }
  const target = db.prepare('select * from users where id = ?').get(req.params.id)
  if (!target) return res.status(404).json({ error: 'Akun tidak ditemukan.' })
  if (target.role === 'admin' || target.role === 'super_admin') {
    return res.status(400).json({ error: 'Akun admin tidak bisa diubah di sini.' })
  }
  const d = parsed.data
  if (d.approve) {
    const bidangBaru = d.bidang !== undefined ? d.bidang : target.bidang
    const depBaru = d.departemen !== undefined ? d.departemen : (target.departemen ?? '')
    const nimBaru = d.nim !== undefined ? d.nim : target.nim
    db.prepare("update users set status = 'approved', role = ?, jabatan = ?, bidang = ?, departemen = ?, nim = ?, alasan = null where id = ?").run(
      d.role,
      d.role === 'pengurus' ? (d.jabatan ?? null) : null,
      bidangBaru,
      depBaru,
      nimBaru,
      target.id,
    )
  } else {
    db.prepare("update users set status = 'rejected', role = null, jabatan = null, alasan = ? where id = ?").run(d.alasan, target.id)
  }
  res.json(toProfile(db.prepare('select * from users where id = ?').get(target.id)))
})

// Daftar akun yang sudah disetujui, termasuk admin dan super admin. Hanya super admin yang mengubah peran.
router.get('/akun', (_req, res) => {
  const rows = db.prepare("select * from users where status = 'approved' order by role collate nocase, nama collate nocase").all()
  res.json(rows.map(toProfile))
})

const perananSchema = z.strictObject({
  role: z.enum(['super_admin', 'admin', 'pengurus', 'pembina', 'kaprodi'], { error: 'Peran tidak valid.' }),
  jabatan: z.enum(['sekum', 'bendahara', 'ketum', 'wakil_kabid', 'kepala_bidang', 'anggota']).nullish(),
})

// Menghapus akun. Akun yang sudah pernah dipakai untuk membuat data (proposal, berita, dan sebagainya) tidak bisa dihapus permanen;
// untuk akun itu, status diubah menjadi ditolak sehingga tidak bisa masuk, sementara riwayat tetap tersimpan.
router.delete('/akun/:id', (req, res) => {
  if (req.user.role !== 'super_admin') return res.status(403).json({ error: 'Hanya super admin yang dapat menghapus akun.' })
  const target = db.prepare('select id, nama, role from users where id = ?').get(req.params.id)
  if (!target) return res.status(404).json({ error: 'Akun tidak ditemukan.' })
  if (target.id === req.user.id) return res.status(400).json({ error: 'Akun yang sedang dipakai tidak bisa dihapus.' })
  if (target.role === 'super_admin') return res.status(400).json({ error: 'Akun super admin tidak bisa dihapus dari sini.' })
  try {
    db.prepare('delete from users where id = ?').run(target.id)
    return res.json({ hasil: 'dihapus', nama: target.nama })
  } catch (e) {
    if (!String(e.message).includes('FOREIGN KEY')) throw e
    db.prepare("update users set status = 'rejected' where id = ?").run(target.id)
    return res.json({ hasil: 'dinonaktifkan', nama: target.nama })
  }
})

router.patch('/akun/:id/peran', (req, res) => {
  if (!eSuperAdmin(req.user.role)) return res.status(403).json({ error: 'Hanya super admin yang bisa mengatur peran akun.' })
  const parsed = perananSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Data tidak valid.' })
  const target = db.prepare('select * from users where id = ?').get(req.params.id)
  if (!target || target.status !== 'approved') return res.status(404).json({ error: 'Akun tidak ditemukan.' })
  const { role, jabatan } = parsed.data
  if (target.id === req.user.id && role !== 'super_admin') {
    return res.status(400).json({ error: 'Peran super admin sendiri tidak bisa diturunkan.' })
  }
  if (target.role === 'super_admin' && role !== 'super_admin') {
    const jumlah = db.prepare("select count(*) n from users where role = 'super_admin' and status = 'approved'").get().n
    if (jumlah <= 1) return res.status(400).json({ error: 'Harus tersisa minimal satu super admin.' })
  }
  db.prepare('update users set role = ?, jabatan = ? where id = ?').run(role, role === 'pengurus' ? (jabatan ?? null) : null, target.id)
  if (target.role !== role) bumpTokenVersion(target.id)
  res.json(toProfile(db.prepare('select * from users where id = ?').get(target.id)))
})

// Super admin mengatur jabatan akun. Hak akses jabatan (misalnya Bendahara) hanya berlaku untuk akun berperan pengurus.
const jabatanSchema = z.strictObject({
  jabatan: z.enum(['sekum', 'bendahara', 'ketum', 'wakil_kabid', 'kepala_bidang', 'anggota'], { error: 'Jabatan tidak valid.' }).nullish(),
})

router.patch('/akun/:id/jabatan', (req, res) => {
  if (!eSuperAdmin(req.user.role)) return res.status(403).json({ error: 'Hanya super admin yang bisa mengatur jabatan akun.' })
  const parsed = jabatanSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Data tidak valid.' })
  const target = db.prepare('select * from users where id = ?').get(req.params.id)
  if (!target || target.status !== 'approved') return res.status(404).json({ error: 'Akun tidak ditemukan.' })
  db.prepare('update users set jabatan = ? where id = ?').run(parsed.data.jabatan ?? null, target.id)
  res.json(toProfile(db.prepare('select * from users where id = ?').get(target.id)))
})

// Super admin mengganti kata sandi akun. Kata sandi lama tidak pernah bisa dilihat; yang tersimpan hanya hash-nya.
const kataSandiSchema = z.strictObject({ password: z.string().min(8, 'Kata sandi minimal 8 karakter.').max(200, 'Kata sandi terlalu panjang.') })

// Status keanggotaan pengurus: aktif, nonaktif, atau demisioner. Hanya untuk tampilan dan daftar, tidak mengubah izin masuk.
// Super admin mengatur divisi (bidang) akun. Kosong berarti tidak punya divisi.
const bidangSchema = z.strictObject({
  bidang: z.enum(['', 'PA', 'PAO', 'HUMINKOM', 'KWH', 'MB', 'BPH'], { error: 'Divisi tidak valid.' }),
})

router.patch('/akun/:id/bidang', (req, res) => {
  if (!eSuperAdmin(req.user.role)) return res.status(403).json({ error: 'Hanya super admin yang bisa mengatur divisi akun.' })
  const parsed = bidangSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Data tidak valid.' })
  const target = db.prepare('select * from users where id = ?').get(req.params.id)
  if (!target || target.status !== 'approved') return res.status(404).json({ error: 'Akun tidak ditemukan.' })
  db.prepare('update users set bidang = ? where id = ?').run(parsed.data.bidang, target.id)
  res.json(toProfile(db.prepare('select * from users where id = ?').get(target.id)))
})

router.patch('/akun/:id/status-anggota', (req, res) => {
  if (!eSuperAdmin(req.user.role)) return res.status(403).json({ error: 'Hanya super admin yang bisa mengatur status keanggotaan akun.' })
  const parsed = z.strictObject({ statusAnggota: z.enum(['aktif', 'nonaktif', 'demisioner'], { error: 'Status anggota tidak valid.' }) }).safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Data tidak valid.' })
  const r = db.prepare('update users set status_anggota = ? where id = ?').run(parsed.data.statusAnggota, req.params.id)
  if (!r.changes) return res.status(404).json({ error: 'Akun tidak ditemukan.' })
  res.json({ id: req.params.id, statusAnggota: parsed.data.statusAnggota })
})

router.patch('/akun/:id/kata-sandi', async (req, res) => {
  if (!eSuperAdmin(req.user.role)) return res.status(403).json({ error: 'Hanya super admin yang bisa mengganti kata sandi akun.' })
  const parsed = kataSandiSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Kata sandi tidak valid.' })
  const target = db.prepare('select id from users where id = ?').get(req.params.id)
  if (!target) return res.status(404).json({ error: 'Akun tidak ditemukan.' })
  const hash = await bcrypt.hash(parsed.data.password, 12)
  db.prepare('update users set password_hash = ? where id = ?').run(hash, target.id)
  bumpTokenVersion(target.id)
  res.json({ ok: true })
})

// Anggota HMSI didaftarkan admin: akun langsung aktif dengan peran anggota (hanya dapat mengajukan publikasi).
router.post('/anggota', async (req, res) => {
  const parsed = z
    .object({
      nama: z.string().trim().min(3, 'Nama minimal 3 huruf.').max(120),
      email: z.string().trim().toLowerCase().email('Email tidak valid.').max(160),
      nim: z.string().trim().max(30).default(''),
      password: z.string().min(8, 'Kata sandi awal minimal 8 karakter.').max(100),
      jabatan: z.enum(['sekum', 'bendahara', 'ketum', 'wakil_kabid', 'kepala_bidang', 'anggota'], { error: 'Jabatan tidak valid.' }).nullish(),
      kategori: z.enum(['anggota', 'pengurus', 'pembina', 'kaprodi'], { error: 'Jenis akun tidak valid.' }).default('anggota'),
      bidang: z.string().trim().max(80).default(''),
    })
    .safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Data tidak valid.' })
  const d = parsed.data
  if (db.prepare('select 1 from users where email = ?').get(d.email)) return res.status(409).json({ error: 'Email sudah terdaftar.' })
  const id = (await import('node:crypto')).randomUUID()
  // Pembina dan Kaprodi tidak punya bidang atau jabatan; pengurus dan anggota boleh punya bidang dan jabatan.
  const pengurus = d.kategori === 'pengurus' || d.kategori === 'anggota'
  const bidang = pengurus ? d.bidang : ''
  const jabatan = pengurus ? (d.jabatan ?? null) : null
  const peranDiajukan = d.kategori === 'pembina' || d.kategori === 'kaprodi' ? d.kategori : 'pengurus'
  db.prepare("insert into users (id, email, nama, nim, password_hash, email_verified, role, status, peran_diajukan, bidang, jabatan) values (?,?,?,?,?,1,?,'approved',?,?,?)").run(
    id, d.email, d.nama, d.kategori === 'anggota' ? d.nim : '', await bcrypt.hash(d.password, 12), d.kategori, peranDiajukan, bidang, jabatan,
  )
  res.status(201).json({ id, email: d.email, nama: d.nama, role: d.kategori, jabatan: jabatan ?? undefined })
})

export default router
