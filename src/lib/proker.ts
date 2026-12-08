export type StatusProker = 'rencana' | 'persiapan' | 'proposal_disusun' | 'diperiksa' | 'revisi' | 'terjadwal' | 'terlaksana' | 'batal'

export const statusProkerLabel: Record<StatusProker, string> = {
  rencana: 'Direncanakan',
  persiapan: 'Dipersiapkan',
  proposal_disusun: 'Proposal disusun',
  diperiksa: 'Proposal diperiksa',
  revisi: 'Proposal direvisi',
  terjadwal: 'Terjadwal',
  terlaksana: 'Terlaksana',
  batal: 'Dibatalkan',
}
export const statusProkerTone: Record<StatusProker, 'gray' | 'blue' | 'green' | 'red'> = {
  rencana: 'gray',
  persiapan: 'blue',
  proposal_disusun: 'blue',
  diperiksa: 'blue',
  revisi: 'red',
  terjadwal: 'blue',
  terlaksana: 'green',
  batal: 'red',
}

export interface Proker {
  id: string
  periode: string
  bidang: string
  nama: string
  deskripsi: string
  tanggal?: string
  tanggalSelesai?: string
  lokasi?: string
  penanggungJawab?: string
  status: StatusProker
  beritaId?: string
  albumId?: string
  // hanya tampil untuk pengurus, Pembina, Kaprodi
  proposalId?: string
  batal?: boolean
  terbit?: 'draf' | 'terbit'
  penulisId?: string
}
export interface ProkerPublik {
  sekarang: string
  periode: string[]
  items: Proker[]
  jumlahDiarsipkan?: Record<string, number>
}

// Periode kepengurusan berjalan dari Juli sampai Juni.
export function periodeSekarang(d = new Date()) {
  const awal = d.getMonth() >= 6 ? d.getFullYear() : d.getFullYear() - 1
  return `${awal}-${awal + 1}`
}
export const periodeLabel = (p: string) => p.replace('-', '/')

export function kelompokBidang(items: Proker[]) {
  const m = new Map<string, Proker[]>()
  for (const i of items) m.set(i.bidang, [...(m.get(i.bidang) ?? []), i])
  return [...m.entries()]
}
