export interface Pengumuman {
  id: string
  judul: string
  isi: string
  penting: boolean
  berlakuSampai?: string
  gambarUrl?: string
  terbitAt?: string
  // hanya pada kelola
  status?: 'draf' | 'terbit'
  berakhir?: boolean
  updatedAt?: string
}
