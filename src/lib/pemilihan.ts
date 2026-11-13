export type Fase = 'belum' | 'akan' | 'berlangsung' | 'selesai'
export interface Tahap {
  id: string
  nama: string
  urutan: number
  mulai?: string
  selesai?: string
  keterangan: string
  status: 'draf' | 'terbit'
  fase: Fase
}
export const faseLabel: Record<Fase, string> = { belum: 'Jadwal menyusul', akan: 'Akan datang', berlangsung: 'Sedang berlangsung', selesai: 'Selesai' }

const tgl = (t: string) => new Date(`${t}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
export function rentang(t: Pick<Tahap, 'mulai' | 'selesai'>) {
  if (!t.mulai) return 'Jadwal menyusul'
  return t.selesai && t.selesai !== t.mulai ? `${tgl(t.mulai)} – ${tgl(t.selesai)}` : tgl(t.mulai)
}
