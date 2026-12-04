// Urutan peran: super admin mengatur akses dan peran akun; admin mengelola tampilan website;
// lalu pembina, kaprodi, dan pengurus. Mahasiswa tanpa login adalah pengunjung publik.
export type Role = 'super_admin' | 'admin' | 'pembina' | 'kaprodi' | 'pengurus' | 'anggota'
export type RequestedRole = Exclude<Role, 'super_admin' | 'admin' | 'anggota'>
export const URUTAN_PERAN: Role[] = ['super_admin', 'admin', 'pembina', 'kaprodi', 'pengurus']

// Admin dan super admin sama-sama punya akses admin; super admin tambahan mengatur peran akun.
export const eAdminUser = (role?: Role | null) => role === 'admin' || role === 'super_admin'
export const eSuperAdminUser = (role?: Role | null) => role === 'super_admin'
export type Jabatan = 'sekum' | 'bendahara' | 'ketum' | 'wakil_kabid' | 'kepala_bidang' | 'anggota'
export type AccountStatus = 'pending' | 'approved' | 'rejected'
export type KodeBidang = 'PA' | 'PAO' | 'HUMINKOM' | 'KWH' | 'MB' | 'BPH'

export interface Profile {
  id: string
  email: string
  nama: string
  nim: string
  username?: string
  statusAnggota?: 'aktif' | 'nonaktif' | 'demisioner'
  posisi?: string
  bidang: string
  kodeBidang?: KodeBidang
  departemen?: string
  peranDiajukan: RequestedRole
  role: Role | null
  jabatan?: Jabatan
  status: AccountStatus
  alasan?: string
  fotoUrl?: string
  avatar?: string
  aksesFitur?: string[]
  createdAt: string
}

export interface SignUpInput {
  nama: string
  nim: string
  bidang: string
  departemen?: string
  email: string
  password: string
  peranDiajukan: RequestedRole
  username: string
  statusAnggota?: 'aktif' | 'nonaktif' | 'demisioner'
  posisi?: 'Anggota'
}

export const roleLabel: Record<Role, string> = {
  super_admin: 'Super admin',
  admin: 'Admin',
  pengurus: 'Pengurus',
  pembina: 'Pembimbing',
  kaprodi: 'Pembina',
  anggota: 'Anggota',
}

export const jabatanLabel: Record<Jabatan, string> = {
  sekum: 'Sekretaris Umum',
  bendahara: 'Bendahara',
  ketum: 'Ketua Umum',
  wakil_kabid: 'Wakil Sekretaris Bidang',
  kepala_bidang: 'Kepala bidang',
  anggota: 'Anggota',
}

export const BIDANG_BAKU: { kode: KodeBidang; nama: string; singkat: string }[] = [
  { kode: 'PA', nama: 'Pengembangan Akademik', singkat: 'PA' },
  { kode: 'PAO', nama: 'Pengembangan Aparatur Organisasi', singkat: 'PAO' },
  { kode: 'HUMINKOM', nama: 'Hubungan Masyarakat Informasi dan Komunikasi', singkat: 'HUMINKOM' },
  { kode: 'KWH', nama: 'Kewirausahaan', singkat: 'KWH' },
  { kode: 'MB', nama: 'Minat dan Bakat', singkat: 'MB' },
  { kode: 'BPH', nama: 'Badan Pengurus Harian', singkat: 'BPH' },
]

export const DEPARTEMEN_PER_BIDANG: Record<KodeBidang, string[]> = {
  PA: ['Departemen Riset dan Teknologi', 'Departemen Kajian dan Advokasi', 'Departemen Kemahasiswaan'],
  PAO: ['Departemen Kaderisasi', 'Departemen Aparatur', 'Departemen SDM'],
  HUMINKOM: ['Departemen Inkom', 'Departemen Humas', 'Departemen Eksjar'],
  KWH: ['Departemen Manajemen Produk', 'Departemen Marketing'],
  MB: ['Departemen Kerohanian', 'Departemen Olahraga', 'Departemen Kesenian'],
  BPH: ['Sekretariat', 'Kebendaharaan'],
}

export function normKodeBidang(raw?: string | null): KodeBidang | '' {
  const s = String(raw ?? '').trim().toLowerCase()
  if (!s) return ''
  if (s === 'pa' || s.includes('akademik') || s.includes('ristek') || s.includes('pendidikan')) return 'PA'
  if (s === 'pao' || s.includes('aparatur') || s.includes('psdm') || s.includes('kaderisasi')) return 'PAO'
  if (s === 'huminkom' || s.includes('humas') || s.includes('kominfo') || s.includes('informasi') || s.includes('media')) return 'HUMINKOM'
  if (s === 'kwh' || s.includes('wirausaha') || s.includes('kewirausahaan') || s.includes('bisnis') || s.includes('danus')) return 'KWH'
  if (s === 'mb' || s.includes('minat') || s.includes('bakat') || s.includes('seni') || s.includes('olahraga')) return 'MB'
  if (s === 'bph' || s.includes('pengurus harian') || s.includes('inti')) return 'BPH'
  return ''
}

export function adalahPanelWawancara(u?: Profile | null): boolean {
  if (!u) return false
  if (eAdminUser(u.role) || u.role === 'kaprodi' || u.role === 'pembina') return true
  if (u.role === 'pengurus') {
    if (u.jabatan === 'ketum') return true
    if (normKodeBidang(u.bidang) === 'PAO') return true
  }
  return false
}

// Peran untuk ditampilkan: akun dengan jabatan ditulis "Pengurus · Bendahara" atau "Anggota · Bendahara".
export function peranTeks(p: Pick<Profile, 'role' | 'jabatan' | 'peranDiajukan'>): string {
  const base = roleLabel[p.role ?? p.peranDiajukan]
  return p.jabatan ? `${base} · ${jabatanLabel[p.jabatan]}` : base
}
