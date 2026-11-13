export type Luaran = 'berita' | 'opini' | 'prestasi' | 'karya' | 'publikasi' | 'tidak_ada'
export const luaranLabel: Record<Luaran, string> = {
  berita: 'Artikel berita',
  opini: 'Artikel opini',
  prestasi: 'Prestasi',
  karya: 'Karya',
  publikasi: 'Publikasi atau jurnal',
  tidak_ada: 'Tidak ada luaran',
}

export interface BeritaAcaraData {
  id: string
  jumlahPeserta?: number
  ringkasan: string
  luaran: Luaran
  luaranJudul: string
  luaranLink?: string
  publikasiId?: string
  publikasiJudul?: string
  totalBiaya?: number
  catatan: string
  status: 'draf' | 'lengkap'
  updatedAt: string
}

export interface BaRow {
  proposalId: string
  namaKegiatan: string
  bidang: string
  penanggungJawab: string
  tanggal: string
  periode?: string
  sudahWaktunya: boolean
  ba: BeritaAcaraData | null
}

export interface Pemantauan {
  proposalId: string
  namaKegiatan: string
  bidang: string
  tanggal: string
  proposal: 'menunggu' | 'revisi' | 'disetujui' | 'ditolak'
  kegiatan: 'terlaksana' | 'terjadwal' | 'belum'
  ba: 'lengkap' | 'kurang' | 'nanti'
}

export const rupiah = (n?: number) => (n == null ? '-' : `Rp ${n.toLocaleString('id-ID')}`)
