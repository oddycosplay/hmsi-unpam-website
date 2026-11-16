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

export interface Proposal {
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

// Tanggal paling awal kegiatan: satu bulan dari hari ini (cermin aturan server, hanya untuk petunjuk di formulir).
export function tanggalPalingAwal(): string {
  const now = new Date()
  const d = new Date(now.getFullYear(), now.getMonth() + 1, 1)
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
  d.setDate(Math.min(now.getDate(), last))
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}
