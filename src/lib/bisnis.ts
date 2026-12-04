import type { StatusTerbit } from './konten'

export type TipeMitra = 'sponsor' | 'mitra' | 'media'
export type BentukKerjasama = 'sponsor' | 'kolaborasi' | 'media' | 'lainnya'
export type StatusAjuan = 'baru' | 'dihubungi' | 'selesai'

export type KelompokMitra = 'internal' | 'eksternal'
export const kelompokMitraLabel: Record<KelompokMitra, string> = { internal: 'Internal', eksternal: 'Eksternal' }

export interface Mitra {
  id: string
  nama: string
  tipe: TipeMitra
  kelompok: KelompokMitra
  bentukKerjasama: string
  contactPerson?: string
  email?: string
  website?: string
  logoUrl?: string
  status: StatusTerbit
}

export interface Usaha {
  id: string
  nama: string
  deskripsi: string
  harga?: number
  stok?: number
  linkPesan?: string
  fotoUrl?: string
  status: StatusTerbit
}

export interface UsahaPerubahan {
  id: string
  usahaId: string
  namaUsahaLama?: string
  aksi: 'ubah' | 'hapus'
  nama?: string
  deskripsi?: string
  harga?: number
  linkPesan?: string
  alasan: string
  status: 'menunggu' | 'disetujui' | 'ditolak'
  pengajuId: string
  pengajuNama: string
  validatorNama?: string
  catatanValidator?: string
  createdAt: string
  updatedAt: string
}

export interface Ajuan {
  id: string
  instansi: string
  kontak: string
  email: string
  telepon?: string
  bentuk: BentukKerjasama
  pesan: string
  status: StatusAjuan
  createdAt: string
}

export const tipeLabel: Record<TipeMitra, string> = { sponsor: 'Sponsor', mitra: 'Mitra', media: 'Media partner' }
export const bentukLabel: Record<BentukKerjasama, string> = { sponsor: 'Sponsor kegiatan', kolaborasi: 'Kolaborasi kegiatan', media: 'Media partner', lainnya: 'Lainnya' }
export const ajuanLabel: Record<StatusAjuan, string> = { baru: 'Baru', dihubungi: 'Sudah dihubungi', selesai: 'Selesai' }

/** Jumlah uang (total, saldo): nol tetap tertulis Rp 0. */
export const uang = (n: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)
/** Harga atau biaya tiket: nol berarti gratis. */
export const rupiah = (n: number) => (n === 0 ? 'Gratis' : uang(n))
