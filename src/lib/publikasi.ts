export type JenisPublikasi = 'jurnal' | 'prosiding' | 'artikel' | 'karya_tulis' | 'laporan'

export const jenisOpsi: { value: JenisPublikasi; label: string }[] = [
  { value: 'jurnal', label: 'Jurnal' },
  { value: 'prosiding', label: 'Prosiding' },
  { value: 'artikel', label: 'Artikel' },
  { value: 'karya_tulis', label: 'Karya tulis' },
  { value: 'laporan', label: 'Laporan penelitian' },
]

export interface Publikasi {
  id: string
  judul: string
  penulis: string
  jenis: JenisPublikasi
  jenisLabel: string
  tahun: number
  abstrak: string
  kataKunci: string[]
  tautan?: string
  berkasNama?: string
  berkasTipe?: 'PDF' | 'DOCX'
  kegiatan?: string
  terbitAt?: string
  // hanya pada kelola
  status?: 'draf' | 'terbit'
  updatedAt?: string
}

export interface DaftarPublikasi {
  items: Publikasi[]
  tahun: number[]
}
