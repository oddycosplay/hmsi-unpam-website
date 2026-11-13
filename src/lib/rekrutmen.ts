export type StatusSeleksi = 'baru' | 'screening' | 'wawancara' | 'lulus' | 'tidak_lulus'
export type StatusBerkas = 'menunggu' | 'terima' | 'revisi' | 'tolak'

export const statusSeleksiLabel: Record<StatusSeleksi, string> = {
  baru: 'Baru masuk',
  screening: 'Seleksi berkas',
  wawancara: 'Wawancara',
  lulus: 'Lulus',
  tidak_lulus: 'Tidak lulus',
}
export const statusSeleksiTone: Record<StatusSeleksi, 'gray' | 'blue' | 'green' | 'red'> = {
  baru: 'gray',
  screening: 'blue',
  wawancara: 'blue',
  lulus: 'green',
  tidak_lulus: 'red',
}

export interface PanelWawancaraItem {
  nama: string
  peran: string
  keputusan: 'terima' | 'tolak'
  catatan: string
  waktu: string
}

export interface Pendaftar {
  id: string
  nama: string
  nim: string
  email: string
  bidangId?: string
  bidang: string
  alasan: string
  linkGdrive?: string
  berkasCv?: string
  berkasPortofolio?: string
  berkasSks?: string
  cekCv?: boolean
  cekPortofolio?: boolean
  cekSks?: boolean
  statusBerkas?: StatusBerkas
  catatanBerkas?: string
  pemeriksaBerkasNama?: string
  keputusanWawancara?: 'menunggu' | 'terima' | 'tolak'
  catatanWawancara?: string
  pewawancaraNama?: string
  panelWawancara?: PanelWawancaraItem[]
  status: StatusSeleksi
  catatan: string
  createdAt: string
  updatedAt: string
}

export interface RingkasBidang {
  id: string
  nama: string
  kuota?: number
  total: number
  lulus: number
}

export interface DaftarPendaftar {
  items: Pendaftar[]
  bidang: RingkasBidang[]
  perStatus: Record<StatusSeleksi, number>
}

export interface HasilStatus {
  nama: string
  bidang?: string
  diajukan: string
  hasil: 'diterima' | 'belum_diterima' | null
  statusBerkas?: StatusBerkas
  catatanBerkas?: string
  cekCv?: boolean
  cekPortofolio?: boolean
  cekSks?: boolean
  linkGdrive?: string
  berkasCv?: string
  berkasPortofolio?: string
  berkasSks?: string
  label: string
}
