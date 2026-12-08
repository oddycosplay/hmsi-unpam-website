export type JenisDokumen = 'proposal' | 'lpj' | 'notulensi' | 'pendukung' | 'internal' | 'eksternal' | 'hmsi' | 'pengurus'
export type AksesDokumen = 'internal' | 'pengurus'

export const jenisDokumenLabel: Record<JenisDokumen, string> = {
  proposal: 'Proposal',
  lpj: 'Laporan (LPJ)',
  notulensi: 'Notulensi',
  pendukung: 'Pendukung',
  internal: 'Internal',
  eksternal: 'Eksternal',
  hmsi: 'HMSI',
  pengurus: 'Pengurus',
}
export const aksesLabel: Record<AksesDokumen, string> = { internal: 'Khusus bidang', pengurus: 'Semua pengurus' }
export const aksesPenjelasan: Record<AksesDokumen, string> = {
  internal: 'Pengunggah, pengurus sebidang, Sekretaris Umum, Pembina, Kaprodi, dan Super Admin.',
  pengurus: 'Seluruh pengurus semua bidang, Pembina, Kaprodi, dan Super Admin.',
}

export interface Dokumen {
  id: string
  proposalId?: string
  folderKey?: string
  nama: string
  tipe: string
  ukuran: number
  jenis: JenisDokumen
  akses: AksesDokumen
  oleh: string
  uploaderId: string
  createdAt: string
  tautanDrive?: string
  bisaUbah?: boolean
}
export interface Folder {
  proposalId: string | null
  folderKey?: string
  nama: string
  jumlah: number
  khususSekum?: boolean
  kategoriBidang?: boolean
  bisaUnggah?: boolean
}

export function ukuranLabel(b: number) {
  if (b < 1024) return `${b} B`
  if (b < 1024 * 1024) return `${Math.round(b / 1024)} KB`
  return `${(b / 1024 / 1024).toFixed(1).replace('.', ',')} MB`
}

export type StatusTugas = 'belum' | 'dikerjakan' | 'selesai'
export const statusTugasLabel: Record<StatusTugas, string> = { belum: 'Belum mulai', dikerjakan: 'Dikerjakan', selesai: 'Selesai' }
export const statusTugasTone: Record<StatusTugas, 'gray' | 'blue' | 'green'> = { belum: 'gray', dikerjakan: 'blue', selesai: 'green' }

export interface Tugas {
  id?: string
  nama: string
  pj: string
  tenggat?: string
  status: StatusTugas
}
export interface Notulensi {
  id: string
  judul: string
  tanggal: string
  jam: string
  lokasi: string
  bidang: string
  peserta: string
  pembahasan: string
  keputusan: string
  status: 'draf' | 'final'
  penulis: string
  penulisId: string
  updatedAt: string
  tugas?: Tugas[]
  tautanDrive?: string
  foto?: string[]
}
