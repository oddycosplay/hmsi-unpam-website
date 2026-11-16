export type Profil = { tentang: string; visi: string; misi: string; sejarah: string; filosofiLogo: string; periode: string; tentangEn?: string; visiEn?: string; misiEn?: string }
export type Pengurus = {
  id: string
  nama: string
  jabatan: string
  bidang: string
  departemen?: string
  periode?: string
  fotoUrl?: string
  urutan: number
  status: 'draf' | 'terbit'
  updatedAt: string
}
