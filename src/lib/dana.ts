export type FaseDana = 'akan' | 'berjalan' | 'selesai'
export const faseDanaLabel: Record<FaseDana, string> = { akan: 'Akan dimulai', berjalan: 'Sedang berjalan', selesai: 'Selesai' }
export const faseDanaTone: Record<FaseDana, 'gray' | 'green' | 'blue'> = { akan: 'gray', berjalan: 'green', selesai: 'blue' }

export interface Mutasi {
  id: string
  jenis: 'masuk' | 'keluar'
  tanggal: string
  jumlah: number
  keterangan: string
  pihak: string
  tampilNama?: boolean
}
export interface Dana {
  id: string
  judul: string
  deskripsi: string
  target?: number
  mulai: string
  selesai?: string
  infoRekening: string
  ditutup: boolean
  fase: FaseDana
  status?: 'draf' | 'terbit'
  lingkup?: 'eksternal' | 'internal'
  terkumpul: number
  terpakai: number
  sisa: number
  jumlahDonasi: number
}
export type DanaDetail = Dana & { mutasi: Mutasi[] }

export const rp = (n: number) => `Rp ${n.toLocaleString('id-ID')}`
export const persen = (a: number, b?: number) => (b ? Math.min(100, Math.round((a / b) * 100)) : 0)
