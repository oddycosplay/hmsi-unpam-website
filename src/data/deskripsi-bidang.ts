import type { KodeBidang } from '../lib/types'

// Uraian tugas tiap bidang, diringkas dari tabel tugas bidang di docs/PRD.md.
export const DESKRIPSI_BIDANG: Record<KodeBidang, string> = {
  PA: 'Mengembangkan kemampuan akademik mahasiswa. Bidang ini satu-satunya yang mengajukan proposal workshop dan seminar.',
  PAO: 'Mengurus open recruitment dan pemilihan calon Ketua Umum, mulai dari pengumuman, pendaftaran, dan wawancara hingga pengumuman peserta.',
  HUMINKOM: 'Mengurus konten website dan media sosial, dokumentasi kegiatan, kerja sama mitra, penggalangan dana, BILAS, dan validasi produk.',
  KWH: 'Mengembangkan produk dan usaha penjualan HMSI. Perubahan produk dicek lebih dulu oleh HUMINKOM.',
  MB: 'Mewadahi minat dan bakat mahasiswa lewat kegiatan seperti futsal, badminton, dance, dan kegiatan lainnya.',
  BPH: 'Badan Pengurus Harian. Mengawasi program kerja seluruh bidang dan menjaga koordinasi antarpengurus.',
}
