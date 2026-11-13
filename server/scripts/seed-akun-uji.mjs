// Membuat akun uji untuk setiap peran di lingkungan lokal.
// Jalankan dengan kata sandi yang kamu pilih sendiri, contoh (PowerShell):
//   $env:PASSWORD_UJI="kata-sandi-kamu"; node scripts/seed-akun-uji.mjs
// Skrip ini aman dijalankan ulang: akun yang sudah ada diperbarui, bukan diduplikasi.
import { fileURLToPath } from 'node:url'
import Database from 'better-sqlite3'
import bcrypt from 'bcryptjs'
import { randomUUID } from 'node:crypto'

const password = process.env.PASSWORD_UJI ?? ''
if (password.length < 8) {
  console.error('Isi PASSWORD_UJI dengan kata sandi minimal 8 karakter.')
  process.exit(1)
}

const db = new Database(fileURLToPath(new URL('../data/hmsi.db', import.meta.url)))
db.pragma('foreign_keys = ON')

const bidang = ['PA', 'PAO', 'HUMINKOM', 'KWH', 'MB', 'BPH']

// role: peran di sistem. jabatan: hanya untuk pengurus (sekum, bendahara, ketum, wakil_kabid).
const akun = [
  { email: 'admin.uji@hmsi.local', nama: 'Admin Uji', role: 'admin', peran_diajukan: 'pengurus' },
  { email: 'pembina.uji@hmsi.local', nama: 'Pembina Uji', role: 'pembina', peran_diajukan: 'pembina' },
  { email: 'kaprodi.uji@hmsi.local', nama: 'Kaprodi Uji', role: 'kaprodi', peran_diajukan: 'kaprodi' },
  { email: 'ketum.uji@hmsi.local', nama: 'Ketua Umum Uji', role: 'pengurus', jabatan: 'ketum', peran_diajukan: 'pengurus', bidang: 'BPH' },
  { email: 'sekum.uji@hmsi.local', nama: 'Sekretaris Umum Uji', role: 'pengurus', jabatan: 'sekum', peran_diajukan: 'pengurus', bidang: 'BPH' },
  { email: 'bendum.uji@hmsi.local', nama: 'Bendahara Uji', role: 'pengurus', jabatan: 'bendahara', peran_diajukan: 'pengurus', bidang: 'BPH' },
  ...bidang.map((kode) => ({
    email: `kabid-${kode.toLowerCase()}.uji@hmsi.local`,
    nama: `Kepala Bidang ${kode} Uji`,
    role: 'pengurus',
    peran_diajukan: 'pengurus',
    bidang: kode,
  })),
]

const hash = await bcrypt.hash(password, 12)
const cari = db.prepare('select id from users where lower(email) = lower(?)')
const tambah = db.prepare(
  `insert into users (id, email, nama, bidang, departemen, peran_diajukan, role, jabatan, status, password_hash, email_verified)
   values (?, ?, ?, ?, '', ?, ?, ?, 'approved', ?, 1)`,
)
const perbarui = db.prepare(
  `update users set nama = ?, bidang = ?, peran_diajukan = ?, role = ?, jabatan = ?, status = 'approved', password_hash = ?, email_verified = 1 where id = ?`,
)

db.transaction(() => {
  for (const a of akun) {
    const jabatan = a.role === 'pengurus' ? (a.jabatan ?? null) : null
    const bidangAkun = a.bidang ?? ''
    const ada = cari.get(a.email)
    if (ada) {
      perbarui.run(a.nama, bidangAkun, a.peran_diajukan, a.role, jabatan, hash, ada.id)
      console.log(`diperbarui: ${a.email} (${a.role}${jabatan ? ` / ${jabatan}` : ''}${bidangAkun ? ` / ${bidangAkun}` : ''})`)
    } else {
      tambah.run(randomUUID(), a.email, a.nama, bidangAkun, a.peran_diajukan, a.role, jabatan, hash)
      console.log(`dibuat: ${a.email} (${a.role}${jabatan ? ` / ${jabatan}` : ''}${bidangAkun ? ` / ${bidangAkun}` : ''})`)
    }
  }
})()

console.log(`Selesai. ${akun.length} akun uji siap dipakai.`)
