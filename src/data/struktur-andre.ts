import type { Pengurus } from '../lib/profil'

// Daftar pengurus untuk bagan ketua umum ANDRE, periode 2026-2027, sesuai tabel yang dikirim pengurus.
export const STRUKTUR_ANDRE: { bagian: string; posisi: { jabatan: string; nama: string; departemen?: string }[] }[] = [
  {
    bagian: 'Pimpinan Inti (BPH)',
    posisi: [
      { jabatan: 'Ketua Umum', nama: 'Andra Nurahman Rosyidin' },
      { jabatan: 'Sekretaris Umum', nama: 'M Azril Surya R' },
      { jabatan: 'Bendahara Umum', nama: 'Atika Rahmawati' },
    ],
  },
  {
    bagian: 'Bidang PAO',
    posisi: [
      { jabatan: 'Kabid PAO', nama: 'Hanif Syuhada' },
      { jabatan: 'Wasekbid PAO', nama: 'Siti Amidah' },
      { jabatan: 'Kepala Departemen', nama: 'Alfasahdan Redho Fahlevi', departemen: 'Departemen Kaderisasi' },
      { jabatan: 'Anggota', nama: 'Abdul Khamid', departemen: 'Departemen Kaderisasi' },
      { jabatan: 'Kepala Departemen', nama: 'Arini Rizka Siregar', departemen: 'Departemen Aparatur' },
      { jabatan: 'Anggota', nama: 'Putri Malika', departemen: 'Departemen Aparatur' },
      { jabatan: 'Kepala Departemen', nama: 'Indra Maulana Putra', departemen: 'Departemen SDM (Sumber Daya Manusia)' },
      { jabatan: 'Anggota', nama: 'Sri Ayu Ningsih', departemen: 'Departemen SDM (Sumber Daya Manusia)' },
      { jabatan: 'Anggota', nama: 'Andana Aulia Putri', departemen: 'Departemen SDM (Sumber Daya Manusia)' },
    ],
  },
  {
    bagian: 'Bidang PA',
    posisi: [
      { jabatan: 'Kabid PA', nama: 'Apriliah Hasnita' },
      { jabatan: 'Wasekbid PA', nama: 'Najla Fitriyani' },
    ],
  },
  {
    bagian: 'Bidang Huminkom',
    posisi: [
      { jabatan: 'Kabid Huminkom', nama: 'Muhammad Kharmasih Diandra Kusuma' },
      { jabatan: 'Wasekbid Huminkom', nama: 'Queen Nu Ray' },
    ],
  },
  {
    bagian: 'Bidang MB',
    posisi: [
      { jabatan: 'Kabid MB', nama: 'Bayu Agung Kuncoro' },
      { jabatan: 'Wasekbid MB', nama: 'Endang' },
    ],
  },
  {
    bagian: 'Bidang KWH',
    posisi: [
      { jabatan: 'Kabid KWH', nama: 'Abdul Ahmad Badawi' },
      { jabatan: 'Wasekbid KWH', nama: 'Aliyan Nazwa' },
    ],
  },
]

// Bentuk Pengurus agar bisa ditampilkan dengan komponen bagan yang sama dengan periode lain.
const KODE_BIDANG: Record<string, string> = { 'Bidang PAO': 'PAO', 'Bidang PA': 'PA', 'Bidang Huminkom': 'HUMINKOM', 'Bidang MB': 'MB', 'Bidang KWH': 'KWH' }

export function strukturAndreSebagaiPengurus(): Pengurus[] {
  let urutan = 0
  return STRUKTUR_ANDRE.flatMap((g) =>
    g.posisi.map((p) => {
      urutan += 1
      const bidang = KODE_BIDANG[g.bagian] ?? 'BPH'
      const jabatan = p.jabatan.replace(/^Kabid /, 'Kepala Bidang ').replace(/^Wasekbid /, 'Wakil Sekretaris Bidang ')
      return {
        id: `andre-${urutan}`,
        nama: p.nama,
        jabatan,
        bidang,
        departemen: p.departemen,
        periode: '2026-2027',
        urutan,
        status: 'terbit' as const,
        updatedAt: '',
      }
    }),
  )
}
