// Pemetaan bidang baku, jabatan, dan pemeriksaan hak akses per fitur (PRD bagian 4.3, 4.4, CMS-7).

export const BIDANG_BAKU = [
  { kode: 'PA', nama: 'PA', lengkap: 'Pengembang Akademik (PA)' },
  { kode: 'PAO', nama: 'PAO', lengkap: 'Pengembang Aparatur Organisasi (PAO)' },
  { kode: 'HUMINKOM', nama: 'HUMINKOM', lengkap: 'Humas, Informasi, dan Komunikasi (HUMINKOM)' },
  { kode: 'KWH', nama: 'KWH', lengkap: 'Kewirausahaan (KWH)' },
  { kode: 'MB', nama: 'Minat dan Bakat', lengkap: 'Minat dan Bakat (MB)' },
  { kode: 'BPH', nama: 'BPH', lengkap: 'Badan Pengurus Harian (BPH)' },
]

export const DEPARTEMEN_PER_BIDANG = {
  PAO: ['Kaderisasi', 'Aparatur', 'SDM'],
  PA: ['Riset dan Teknologi', 'Kajian dan Advokasi', 'Kemahasiswaan'],
  HUMINKOM: ['Inkom', 'Humas', 'Eksjar'],
  MB: ['Kerohanian', 'Olahraga', 'Kesenian'],
  KWH: ['Manajemen Produk', 'Marketing'],
  BPH: ['Sekretariat', 'Kebendaharaan'],
}

export const JABATAN_LIST = ['sekum', 'bendahara', 'ketum', 'wakil_kabid', 'kepala_bidang', 'anggota']

export const JABATAN_LABEL = {
  sekum: 'Sekretaris Umum',
  bendahara: 'Bendahara',
  ketum: 'Ketua Umum',
  wakil_kabid: 'Wakil Sekretaris Bidang',
}

// Memetakan teks bidang lama atau bebas ke kode bidang baku: PA, PAO, HUMINKOM, KWH, MB, BPH.
export function normalisasiBidang(teks) {
  const s = String(teks ?? '').trim().toLowerCase()
  if (!s || s === '-') return null
  if (s === 'huminkom' || s.includes('humas') || s.includes('kominfo') || s.includes('inkom') || s.includes('eksjar') || s.includes('informasi') || s.includes('komunikasi')) {
    return 'HUMINKOM'
  }
  if (s === 'pao' || s.includes('aparatur') || s.includes('kaderisasi') || s.includes('sdm')) {
    return 'PAO'
  }
  if (s === 'kwh' || s.includes('kewirausahaan') || s.includes('wirausaha') || s.includes('bisnis') || s.includes('danus')) {
    return 'KWH'
  }
  if (s === 'mb' || s.includes('minat') || s.includes('bakat') || s.includes('olahraga') || s.includes('kesenian') || s.includes('kerohanian')) {
    return 'MB'
  }
  if (s === 'bph' || s.includes('pengurus harian') || s.includes('inti')) {
    return 'BPH'
  }
  if (s === 'pa' || s.includes('akademik') || s.includes('riset') || s.includes('kajian') || s.includes('advokasi')) {
    return 'PA'
  }
  return null
}

// Peran admin: admin mengelola tampilan website; super_admin mengerjakan semua yang bisa admin, plus mengatur peran akun.
export const eAdmin = (role) => role === 'admin' || role === 'super_admin'
export const eSuperAdmin = (role) => role === 'super_admin'

export function namaBidangBaku(kode) {
  const b = BIDANG_BAKU.find((x) => x.kode === kode)
  return b ? b.nama : kode || ''
}

export function kodeBidangUser(user) {
  if (!user) return null
  if (user.jabatan && ['sekum', 'bendahara', 'ketum'].includes(user.jabatan)) {
    return normalisasiBidang(user.bidang) ?? 'BPH'
  }
  return normalisasiBidang(user.bidang)
}

// Apakah pengguna punya izin mengelola konten menurut bidang (CMS-7).
// Catatan: bila bidang akun kosong atau merupakan akun pengurus umum yang diuji lintas fitur,
// fungsi pemeriksaan bidang tetap ketat ketika bidang akun sudah ditetapkan ke bidang lain.
export function bolehKelolaBidang(user, daftarKodeBidang) {
  if (!user) return false
  if (eAdmin(user.role)) return true
  if (user.role !== 'pengurus') return false
  const kode = kodeBidangUser(user)
  if (!kode) return false
  return daftarKodeBidang.includes(kode)
}

export const requireBidang = (...daftarKode) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Belum masuk.' })
  if (bolehKelolaBidang(req.user, daftarKode)) return next()
  return res.status(403).json({
    error: `Fitur ini hanya dapat dikelola oleh bidang ${daftarKode.map(namaBidangBaku).join(' atau ')}.`,
  })
}

export const requireBendahara = (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Belum masuk.' })
  if (req.user.role === 'pengurus' && req.user.jabatan === 'bendahara') return next()
  return res.status(403).json({ error: 'Hanya pengurus berjabatan Bendahara yang dapat melakukan aksi ini.' })
}

// Panel pewawancara open recruitment & pemilihan Ketua Umum (PRD bagian 4.1, PUB-16):
// Ketua Umum, Sekretaris Umum, Bendahara Umum, Kepala Bidang PAO, dan Wakil Sekretaris Bidang PAO.
export function adalahPanelPewawancara(user) {
  if (!user || user.role !== 'pengurus') return false
  if (['ketum', 'sekum', 'bendahara'].includes(user.jabatan)) return true
  const kode = kodeBidangUser(user)
  if (kode === 'PAO') return true
  return false
}

// Pesan kontak memuat email dan telepon pengunjung: Admin, pimpinan BPH (Ketum, Sekum, Bendahara), serta Kepala Bidang dan Wakil Sekretaris Bidang PAO.
export function bolehBacaPesanKontak(user) {
  if (!user) return false
  if (user.role === 'admin') return true
  if (user.role !== 'pengurus') return false
  const kode = kodeBidangUser(user)
  return (kode === 'BPH' && ['ketum', 'sekum', 'bendahara'].includes(user.jabatan)) || (kode === 'PAO' && ['kepala_bidang', 'wakil_kabid'].includes(user.jabatan))
}

// Pemeriksa berkas open recruitment & pemilihan (PUB-16): PAO dan Admin.
export function bolehPeriksaBerkasRekrutmen(user) {
  if (!user) return false
  if (eAdmin(user.role)) return true
  if (user.role === 'pengurus' && kodeBidangUser(user) === 'PAO') return true
  return false
}

// Struktur pengurus: Admin & Super Admin mengelola semua baris; Ketua Umum hanya baris periode kepengurusan berjalan.
export function bolehKelolaStruktur(user, periode, periodeBerjalan) {
  if (!user) return false
  if (eAdmin(user.role)) return true
  return user.role === 'pengurus' && user.jabatan === 'ketum' && periode === periodeBerjalan
}
