export type Kategori = 'kegiatan' | 'prestasi' | 'pengumuman'
export type StatusTerbit = 'draf' | 'terbit'
export type Jenis = 'seminar' | 'workshop' | 'rekrutmen' | 'lainnya'
export type Pendaftaran = 'direncanakan' | 'segera' | 'dibuka' | 'ditutup'

export interface Berita {
  id: string
  judul: string
  ringkasan: string
  judulEn?: string
  ringkasanEn?: string
  isiEn?: string
  tanggal?: string
  lokasi?: string
  isi?: string
  kategori: Kategori
  status: StatusTerbit
  penulis?: string
  terbitAt?: string
  fotoUrls?: string[]
  videoId?: string
  albumId?: string
  albumVideos?: {
    id: string
    judul: string
    driveUrl: string
    videoUrl?: string
    embedUrl: string
    thumbnailUrl: string
    deskripsi: string
  }[]
  sampulUrl?: string
  createdAt: string
  updatedAt: string
}

export interface Agenda {
  id: string
  nama: string
  namaEn?: string
  lokasiEn?: string
  deskripsiEn?: string
  infoBayarEn?: string
  jenis: Jenis
  tanggal: string
  jam?: string
  lokasi: string
  deskripsi: string
  pendaftaran: Pendaftaran
  linkDaftar?: string
  posterUrl?: string
  kuota?: number
  biaya?: number
  infoBayar?: string
  labelBakat?: string
  terdaftar: number
  status: StatusTerbit
  createdAt: string
  updatedAt: string
}

export const kategoriLabel: Record<Kategori, string> = { kegiatan: 'Kegiatan', prestasi: 'Prestasi', pengumuman: 'Pengumuman' }
export const kategoriWarna: Record<Kategori, string> = { kegiatan: 'bg-brand-blue', prestasi: 'bg-brand-red', pengumuman: 'bg-ink' }
export const jenisLabel: Record<Jenis, string> = { seminar: 'Seminar', workshop: 'Workshop', rekrutmen: 'Rekrutmen', lainnya: 'Kegiatan' }
export const pendaftaranLabel: Record<Pendaftaran, string> = {
  direncanakan: 'Direncanakan',
  segera: 'Segera dibuka',
  dibuka: 'Pendaftaran dibuka',
  ditutup: 'Pendaftaran ditutup',
}

export const bulanSingkat = (tanggal: string) =>
  new Date(`${tanggal}T00:00:00`).toLocaleDateString('id-ID', { month: 'short' }).toUpperCase().replace('.', '')
export const hari = (tanggal: string) => String(new Date(`${tanggal}T00:00:00`).getDate())

export const agendaMeta = (a: Agenda) => [jenisLabel[a.jenis], a.lokasi, a.jam ? `${a.jam} WIB` : ''].filter(Boolean).join(' · ')

export interface Pendaftar {
  id: string
  nama: string
  nim: string
  email: string
  daftarAt: string
  hadir: boolean
  hadirAt?: string
  lunas: boolean
  lunasAt?: string
}

// Pendaftaran di portal terbuka bila status "dibuka" dan tidak memakai tautan luar.
export const daftarDiPortal = (a: Agenda) => a.pendaftaran === 'dibuka' && !a.linkDaftar
export const kuotaPenuh = (a: Agenda) => a.kuota != null && a.terdaftar >= a.kuota
