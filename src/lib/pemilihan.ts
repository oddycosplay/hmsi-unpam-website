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

// Pendaftaran dibuka bila ada tahap yang namanya memuat "daftar" dan sedang berlangsung.
export function pendaftaranDibuka(daftar: Tahap[]) {
  return daftar.some((t) => /daftar/i.test(t.nama) && t.fase === 'berlangsung')
}

// Sisa hari sampai pendaftaran ditutup (WIB). Null bila tidak sedang dibuka atau tanggal selesai belum ada.
export function sisaHariPendaftaran(daftar: Tahap[]) {
  const t = daftar.find((x) => /daftar/i.test(x.nama) && x.fase === 'berlangsung')
  const akhir = t?.selesai ?? t?.mulai
  if (!akhir) return null
  return Math.ceil((new Date(`${akhir}T23:59:59+07:00`).getTime() - Date.now()) / 86400000)
}

export interface KetumPublik {
  nama: string
  periode: string
  foto: string
  visi: string
  misi: string
}
export interface HasilCalon {
  id: string
  nama: string
  urutan: number
  suaraOnline: number | null
  suaraOffline: number | null
  total: number | null
  terpilih: boolean
}
export interface HasilPublik {
  dibuka: boolean
  tahap: Fase | null
  items: HasilCalon[]
  terpilih: HasilCalon | null
}
export interface PendaftaranKetumPublik {
  linkDaftar: string
  barcodeUrl: string
}
