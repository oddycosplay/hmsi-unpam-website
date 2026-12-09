import type { Fase } from './pemilihan'
import type { StatusTerbit } from './konten'

export type JenisAlbum = 'seminar' | 'workshop' | 'rekrutmen' | 'ldko' | 'pkkmb' | 'makrab' | 'internal' | 'mubes' | 'minat_bakat' | 'hima_excursion' | 'rakasi' | 'eksternal' | 'lainnya'
export const jenisAlbumLabel: Record<JenisAlbum, string> = {
  seminar: 'Seminar',
  workshop: 'Workshop',
  rekrutmen: 'Rekrutmen',
  ldko: 'LDKO',
  pkkmb: 'PKKMB',
  makrab: 'MAKRAB',
  internal: 'INTERNAL',
  mubes: 'MUBES',
  minat_bakat: 'MINAT BAKAT',
  hima_excursion: 'HIMA EXCURSION',
  rakasi: 'RAKASI',
  eksternal: 'EKSTERNAL',
  lainnya: 'Lainnya',
}

export interface Album {
  id: string
  nama: string
  namaEn?: string
  deskripsiEn?: string
  jenis: JenisAlbum
  bidang?: string
  tanggal?: string
  deskripsi: string
  jumlah: number
  jumlahVideo?: number
  sampulUrl?: string
  status: StatusTerbit
  tautanDrive?: string // hanya dikirim ke dashboard
}
export interface Foto {
  id: string
  url: string
  keterangan: string
}
export type AlbumDetail = Album & { foto: Foto[]; video?: VideoGaleri[] }

export interface VideoGaleri {
  id: string
  judul: string
  driveUrl: string
  driveId: string
  videoUrl?: string
  embedUrl: string
  thumbnailUrl: string
  bidang?: string
  jenis: JenisAlbum
  tanggal?: string
  deskripsi: string
  albumId?: string
  status: StatusTerbit
  updatedAt?: string
}

export type KategoriAspirasi =
  | 'kegiatan'
  | 'akademik'
  | 'fasilitas'
  | 'dosen'
  | 'mahasiswa'
  | 'pengurus_hmsi'
  | 'pelecehan_seksual'
  | 'bullying'
  | 'lainnya'
export type StatusAspirasi = 'baru' | 'diteruskan' | 'ditanggapi' | 'ditolak'
export const kategoriAspirasiPrivat: readonly KategoriAspirasi[] = ['pelecehan_seksual', 'bullying']
export const isKategoriAspirasiPrivat = (k: KategoriAspirasi) => kategoriAspirasiPrivat.includes(k)
export const kategoriAspirasiLabel: Record<KategoriAspirasi, string> = {
  kegiatan: 'Kegiatan HMSI',
  akademik: 'Akademik dan perkuliahan',
  fasilitas: 'Fasilitas',
  dosen: 'Dosen',
  mahasiswa: 'Mahasiswa',
  pengurus_hmsi: 'Pengurus HMSI',
  pelecehan_seksual: 'Pelecehan Seksual',
  bullying: 'Bullying',
  lainnya: 'Lainnya',
}
export const statusAspirasiLabel: Record<StatusAspirasi, string> = { baru: 'Baru', diteruskan: 'Diteruskan ke bidang', ditanggapi: 'Ditanggapi', ditolak: 'Tidak ditampilkan' }
export interface Aspirasi {
  id: string
  kategori: KategoriAspirasi
  judul: string
  isi: string
  status: StatusAspirasi
  tanggapan: string
  privat?: boolean
  nama?: string
  email?: string
  createdAt: string
  updatedAt: string
}

export type JenisPrestasi = 'lomba' | 'karya' | 'publikasi' | 'mbkm' | 'lainnya'
export const jenisPrestasiLabel: Record<JenisPrestasi, string> = { lomba: 'Lomba', karya: 'Karya', publikasi: 'Publikasi atau jurnal', mbkm: 'MBKM', lainnya: 'Lainnya' }
export interface Prestasi {
  id: string
  jenis: JenisPrestasi
  tahun: number
  peringkat: string
  judul: string
  siapa: string
  link?: string
  status: StatusTerbit
  tingkat?: Tingkat
  bentuk?: Bentuk
  kategori?: KategoriPrestasi
  penyelenggara: string
  tanggal?: string
  fotoUrl?: string
}
export type Tingkat = 'lokal' | 'regional' | 'nasional' | 'internasional'
export type Bentuk = 'individu' | 'kelompok'
export type KategoriPrestasi = 'akademik' | 'non_akademik'
export const tingkatLabel: Record<Tingkat, string> = { lokal: 'Lokal', regional: 'Regional', nasional: 'Nasional', internasional: 'Internasional' }
export const bentukLabel: Record<Bentuk, string> = { individu: 'Individu', kelompok: 'Kelompok' }
export const kategoriPrestasiLabel: Record<KategoriPrestasi, string> = { akademik: 'Akademik', non_akademik: 'Non Akademik' }

export interface TahapRekrutmen {
  id: string
  nama: string
  urutan: number
  mulai?: string
  selesai?: string
  status: StatusTerbit
  fase: Fase
}
export interface BidangRekrutmen {
  id: string
  nama: string
  tugas: string
  kuota?: number
  urutan: number
  status: StatusTerbit
}
export interface Rekrutmen {
  judul: string
  dibuka: boolean
  terima: boolean
  hasilDiumumkan: boolean
  tutup?: string
  syarat: string
  linkDaftar?: string
  tahap: TahapRekrutmen[]
  bidang: BidangRekrutmen[]
}
