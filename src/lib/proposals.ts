import { normKodeBidang } from './types'
export type ProposalStatus = 'draf' | 'menunggu' | 'revisi' | 'disetujui' | 'ditolak'
export type JenisProposal = 'workshop_seminar' | 'kegiatan_lain'

export type Tahap = 'sekum' | 'bendahara' | 'ketum' | 'pembina' | 'kaprodi'
export const urutanTahap: Tahap[] = ['sekum', 'bendahara', 'ketum', 'pembina', 'kaprodi']
export const tahapNama: Record<Tahap, string> = {
  sekum: 'Sekretaris Umum',
  bendahara: 'Bendahara',
  ketum: 'Ketua Umum',
  pembina: 'Pembimbing',
  kaprodi: 'Pembina',
}

export const jenisProposalLabel: Record<JenisProposal, string> = {
  workshop_seminar: 'Workshop / Seminar (Khusus Pengembangan Akademik)',
  kegiatan_lain: 'Kegiatan Lainnya',
}

// Pilihan awal jenis kegiatan per bidang. Jenis tambahan yang pernah dipakai bidang ikut muncul dari server.
const JENIS_PER_BIDANG: Record<string, string[]> = {
  PA: ['Seminar', 'Workshop', 'Pelatihan Teknologi', 'Kajian dan Diskusi', 'Lomba Akademik'],
  PAO: ['LDKO', 'Makrab', 'Rekrutmen Anggota', 'Upgrading Pengurus', 'MUBES'],
  HUMINKOM: ['InterHima Connect', 'Studi Banding / HIMA Excursion', 'Safari HIMA', 'PKKMB', 'Publikasi dan Dokumentasi', 'Pelatihan Desain dan Media'],
  KWH: ['Bazar', 'Penjualan Produk', 'Pelatihan Kewirausahaan', 'Kerja Sama Mitra'],
  MB: ['Turnamen Olahraga', 'Kegiatan Keagamaan', 'Pentas Seni', 'Latihan Rutin'],
  BPH: ['Rapat Kerja', 'Rapat Pleno', 'MUBES', 'Dies Natalis'],
}
export const jenisKegiatanBidang = (bidang?: string) => [...(JENIS_PER_BIDANG[normKodeBidang(bidang)] ?? []), 'Kegiatan Lainnya']

export const namaJenis = (p: { jenis?: JenisProposal; jenisKegiatan?: string }) => p.jenisKegiatan || jenisProposalLabel[p.jenis ?? 'kegiatan_lain']

export interface RincianKegiatan {
  jenisKegiatan: string
  tanggalPelaksanaan: string
  tanggalSelesai: string
  jamMulai: string
  jamSelesai: string
  lokasi: string
  ketuaPelaksana: string
}

export interface Proposal extends Partial<Omit<RincianKegiatan, 'tanggalPelaksanaan'>> {
  id: string
  namaKegiatan: string
  jenis?: JenisProposal
  bidang: string
  tanggalPelaksanaan: string
  penanggungJawab: string
  deskripsi: string
  status: ProposalStatus
  tahap?: Tahap
  tahapLabel?: string
  giliranSaya?: boolean
  menungguHari?: number
  terlambat?: boolean
  catatan?: string
  berkasNama?: string
  pengusulId: string
  pengusulNama?: string
  diajukanAt?: string
  diputuskanAt?: string
  createdAt: string
  updatedAt: string
}

export interface ProposalEvent {
  id: number
  aktor: string
  aksi: 'dibuat' | 'berkas_diganti' | 'dikirim' | 'dikembalikan' | 'diajukan_kembali' | 'diteruskan' | 'dilewati' | 'disetujui' | 'divalidasi' | 'ditolak_permanen'
  tahap?: Tahap
  catatan?: string
  waktu: string
}

export interface ProposalDetail extends Proposal {
  riwayat: ProposalEvent[]
  bisaDiubah: boolean
}

export interface Pemeriksa {
  tahap: Tahap
  label: string
  nama: string
  waktu?: string
}

export interface Pengesahan extends Proposal {
  pembina: string
  kaprodi?: string
  pemeriksa: Pemeriksa[]
  disetujuiAt?: string
}

export interface TemplatePengesahan {
  berkasNama: string | null
  diunggahOleh: string | null
  updatedAt: string | null
}

export const statusInfo: Record<ProposalStatus, { label: string; tone: 'blue' | 'green' | 'red' | 'gray' }> = {
  draf: { label: 'Draf', tone: 'gray' },
  menunggu: { label: 'Menunggu pemeriksaan', tone: 'blue' },
  revisi: { label: 'Perlu revisi', tone: 'red' },
  disetujui: { label: 'Disetujui', tone: 'green' },
  ditolak: { label: 'Ditolak permanen', tone: 'red' },
}

export const aksiLabel: Record<ProposalEvent['aksi'], string> = {
  dibuat: 'Draf dibuat',
  berkas_diganti: 'Berkas diunggah',
  dikirim: 'Dikirim untuk diperiksa',
  dikembalikan: 'Dikembalikan untuk revisi',
  diajukan_kembali: 'Diajukan kembali',
  diteruskan: 'Disetujui dan diteruskan',
  dilewati: 'Tahap dilewati',
  disetujui: 'Disetujui',
  divalidasi: 'Divalidasi akhir oleh Kaprodi',
  ditolak_permanen: 'Ditolak permanen',
}

// Mengikuti bahasa yang dipilih (lang di <html> diatur BahasaProvider); default Indonesia.
const lokal = () => (document.documentElement.lang === 'en' ? 'en-GB' : 'id-ID')

export const fmtTanggal = (d: string) =>
  new Date(`${d.slice(0, 10)}T00:00:00`).toLocaleDateString(lokal(), { day: 'numeric', month: 'long', year: 'numeric' })

export const fmtWaktu = (iso: string) =>
  new Date(iso).toLocaleString(lokal(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

// "8 Januari 2027 s.d. 10 Januari 2027, 09:00-12:00". Bagian yang kosong dilewati.
export function fmtJadwal(mulai: string, selesai?: string, jamMulai?: string, jamSelesai?: string) {
  const tanggal = selesai && selesai !== mulai ? `${fmtTanggal(mulai)} s.d. ${fmtTanggal(selesai)}` : fmtTanggal(mulai)
  return jamMulai ? `${tanggal}, ${jamMulai}${jamSelesai ? `-${jamSelesai}` : ''}` : tanggal
}

// Tanggal paling awal kegiatan: satu bulan dari hari ini (cermin aturan server, hanya untuk petunjuk di formulir).
export function tanggalPalingAwal(): string {
  const now = new Date()
  const d = new Date(now.getFullYear(), now.getMonth() + 1, 1)
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
  d.setDate(Math.min(now.getDate(), last))
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
