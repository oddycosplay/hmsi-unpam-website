export type KodeBidangTimeline = 'PAO' | 'PA' | 'HUMINKOM' | 'MB' | 'KWH'

export const BULAN_TIMELINE_2026 = [
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const

export const WARNA_PENYESUAIAN = '#980000'

export interface MetadataBidangTimeline {
  kode: KodeBidangTimeline
  nama: string
  warna: string
  teksGelap: boolean
  subtotalAnggaran: number
}

export const BIDANG_TIMELINE_2026: Record<KodeBidangTimeline, MetadataBidangTimeline> = {
  PAO: {
    kode: 'PAO',
    nama: 'Pengembangan Aparatur Organisasi (PAO)',
    warna: '#E06666',
    teksGelap: false,
    subtotalAnggaran: 23_600_000,
  },
  PA: {
    kode: 'PA',
    nama: 'Pengembangan Akademik (PA)',
    warna: '#FF9900',
    teksGelap: true,
    subtotalAnggaran: 5_100_000,
  },
  HUMINKOM: {
    kode: 'HUMINKOM',
    nama: 'Hubungan Masyarakat, Informasi & Komunikasi (HUMINKOM)',
    warna: '#FFD966',
    teksGelap: true,
    subtotalAnggaran: 2_000_000,
  },
  MB: {
    kode: 'MB',
    nama: 'Minat Bakat (MB)',
    warna: '#93C47D',
    teksGelap: true,
    subtotalAnggaran: 9_000_000,
  },
  KWH: {
    kode: 'KWH',
    nama: 'Kewirausahaan (KWH)',
    warna: '#76A5AF',
    teksGelap: true,
    subtotalAnggaran: 525_000,
  },
}

export const URUTAN_BIDANG_TIMELINE: KodeBidangTimeline[] = ['PAO', 'PA', 'HUMINKOM', 'MB', 'KWH']

export interface ItemTimelineProker2026 {
  no: number
  bidang: KodeBidangTimeline
  nama: string
  /** Indeks minggu 0..39 (bulanIdx * 4 + (minggu - 1)), 0 = Maret M1, 39 = Desember M4 */
  utama: number[]
  /** Indeks minggu dengan warna penyesuaian (#980000) */
  penyesuaian: number[]
  tanggal: string
  tanggalSelesai?: string
  estimasiBiaya: number
  jadwalTeks: string
}

const range = (start: number, end: number) => Array.from({ length: end - start + 1 }, (_, i) => start + i)

export const TIMELINE_PROKER_2026: ItemTimelineProker2026[] = [
  {
    no: 1,
    bidang: 'PAO',
    nama: 'Mekanisme Pengambilan PDL (MPP)',
    utama: [11],
    penyesuaian: [],
    tanggal: '2026-05-25',
    estimasiBiaya: 300_000,
    jadwalTeks: 'Mei Minggu 4',
  },
  {
    no: 2,
    bidang: 'PAO',
    nama: 'PAO Insight Class',
    utama: [14, 24],
    penyesuaian: [],
    tanggal: '2026-06-15',
    tanggalSelesai: '2026-09-07',
    estimasiBiaya: 600_000,
    jadwalTeks: 'Juni Minggu 3 & September Minggu 1',
  },
  {
    no: 3,
    bidang: 'PAO',
    nama: 'On Boarding',
    utama: [29],
    penyesuaian: [28],
    tanggal: '2026-10-05',
    tanggalSelesai: '2026-10-14',
    estimasiBiaya: 300_000,
    jadwalTeks: 'Oktober Minggu 1–2',
  },
  {
    no: 4,
    bidang: 'PAO',
    nama: 'LDKO',
    utama: [30],
    penyesuaian: [31, 32],
    tanggal: '2026-10-19',
    tanggalSelesai: '2026-11-07',
    estimasiBiaya: 8_000_000,
    jadwalTeks: 'Oktober Minggu 3–4 & November Minggu 1',
  },
  {
    no: 5,
    bidang: 'PAO',
    nama: 'Upgrading',
    utama: [31, 32],
    penyesuaian: [33],
    tanggal: '2026-10-26',
    tanggalSelesai: '2026-11-14',
    estimasiBiaya: 300_000,
    jadwalTeks: 'Oktober Minggu 4 & November Minggu 1–2',
  },
  {
    no: 7,
    bidang: 'PAO',
    nama: 'Makrab & INAU',
    utama: [33],
    penyesuaian: [34],
    tanggal: '2026-11-09',
    tanggalSelesai: '2026-11-21',
    estimasiBiaya: 8_000_000,
    jadwalTeks: 'November Minggu 2–3',
  },
  {
    no: 8,
    bidang: 'PAO',
    nama: 'TEKSID',
    utama: [35],
    penyesuaian: [32],
    tanggal: '2026-11-02',
    tanggalSelesai: '2026-11-28',
    estimasiBiaya: 300_000,
    jadwalTeks: 'November Minggu 1 & 4',
  },
  {
    no: 9,
    bidang: 'PAO',
    nama: 'MUBES',
    utama: [36],
    penyesuaian: [],
    tanggal: '2026-12-07',
    estimasiBiaya: 6_000_000,
    jadwalTeks: 'Desember Minggu 1',
  },
  {
    no: 10,
    bidang: 'PA',
    nama: 'IMPACT SI',
    utama: [5],
    penyesuaian: [],
    tanggal: '2026-04-13',
    estimasiBiaya: 600_000,
    jadwalTeks: 'April Minggu 2',
  },
  {
    no: 11,
    bidang: 'PA',
    nama: 'SHASTECH VII',
    utama: [12],
    penyesuaian: [],
    tanggal: '2026-06-01',
    estimasiBiaya: 2_000_000,
    jadwalTeks: 'Juni Minggu 1',
  },
  {
    no: 12,
    bidang: 'PA',
    nama: 'SHASTECH VIII',
    utama: [27],
    penyesuaian: [28],
    tanggal: '2026-09-28',
    tanggalSelesai: '2026-10-07',
    estimasiBiaya: 2_000_000,
    jadwalTeks: 'September Minggu 4 & Oktober Minggu 1',
  },
  {
    no: 13,
    bidang: 'PA',
    nama: 'Learning Evaluation',
    utama: [17, 39],
    penyesuaian: [],
    tanggal: '2026-07-13',
    tanggalSelesai: '2026-12-28',
    estimasiBiaya: 500_000,
    jadwalTeks: 'Juli Minggu 2 & Desember Minggu 4',
  },
  {
    no: 14,
    bidang: 'PA',
    nama: 'BILAS (Bilik Aspirasi)',
    utama: [9, 16, 32, 38],
    penyesuaian: [],
    tanggal: '2026-05-11',
    tanggalSelesai: '2026-12-21',
    estimasiBiaya: 0,
    jadwalTeks: 'Mei M2, Juli M1, November M1, Desember M3',
  },
  {
    no: 15,
    bidang: 'HUMINKOM',
    nama: 'HMSI Media Exposure',
    utama: range(0, 39),
    penyesuaian: [],
    tanggal: '2026-03-01',
    tanggalSelesai: '2026-12-28',
    estimasiBiaya: 900_000,
    jadwalTeks: 'Maret Minggu 1 – Desember Minggu 4',
  },
  {
    no: 16,
    bidang: 'HUMINKOM',
    nama: 'HMSI Strategic Partnership',
    utama: range(0, 39),
    penyesuaian: [],
    tanggal: '2026-03-01',
    tanggalSelesai: '2026-12-28',
    estimasiBiaya: 600_000,
    jadwalTeks: 'Maret Minggu 1 – Desember Minggu 4',
  },
  {
    no: 17,
    bidang: 'HUMINKOM',
    nama: 'Interhima Connect',
    utama: [5, 9, 17, 22],
    penyesuaian: [26, 27, 30],
    tanggal: '2026-04-13',
    tanggalSelesai: '2026-10-21',
    estimasiBiaya: 500_000,
    jadwalTeks: 'April M2, Mei M2, Juli M2, Agustus M3, September M3–M4, Oktober M3',
  },
  {
    no: 18,
    bidang: 'MB',
    nama: 'Dies Natalis (Anniversary)',
    utama: [5],
    penyesuaian: [],
    tanggal: '2026-04-13',
    estimasiBiaya: 5_000_000,
    jadwalTeks: 'April Minggu 2',
  },
  {
    no: 19,
    bidang: 'MB',
    nama: 'RAKASI (Ramadhan Kareem)',
    utama: [0],
    penyesuaian: [],
    tanggal: '2026-03-02',
    estimasiBiaya: 3_000_000,
    jadwalTeks: 'Maret Minggu 1',
  },
  {
    no: 20,
    bidang: 'MB',
    nama: 'Kajian Keagamaan',
    utama: [25, 35],
    penyesuaian: [27],
    tanggal: '2026-09-14',
    tanggalSelesai: '2026-11-28',
    estimasiBiaya: 1_000_000,
    jadwalTeks: 'September Minggu 2 & 4, November Minggu 4',
  },
  {
    no: 21,
    bidang: 'MB',
    nama: 'Fun Olahraga (SI MABAR)',
    utama: [3, 7, 11, 15, 19, 23, 26, 31, 34],
    penyesuaian: [],
    tanggal: '2026-03-23',
    tanggalSelesai: '2026-11-21',
    estimasiBiaya: 1_800_000,
    jadwalTeks: 'Maret–Agustus M4, September M3, Oktober M4, November M3',
  },
  {
    no: 22,
    bidang: 'KWH',
    nama: 'FESINKERSI',
    utama: [12, 27],
    penyesuaian: [],
    tanggal: '2026-06-01',
    tanggalSelesai: '2026-09-28',
    estimasiBiaya: 525_000,
    jadwalTeks: 'Juni Minggu 1 & September Minggu 4',
  },
  {
    no: 23,
    bidang: 'KWH',
    nama: 'SIKARYA',
    utama: range(0, 35),
    penyesuaian: [],
    tanggal: '2026-03-01',
    tanggalSelesai: '2026-11-28',
    estimasiBiaya: 0,
    jadwalTeks: 'Maret Minggu 1 – November Minggu 4',
  },
  {
    no: 24,
    bidang: 'KWH',
    nama: 'SIPRENEUR',
    utama: range(0, 35),
    penyesuaian: [],
    tanggal: '2026-03-01',
    tanggalSelesai: '2026-11-28',
    estimasiBiaya: 0,
    jadwalTeks: 'Maret Minggu 1 – November Minggu 4',
  },
]

export interface ItemAnggaranBidang {
  nama: string
  estimasiBiaya: number
}

export interface KelompokAnggaran2026 {
  bidang: KodeBidangTimeline
  items: ItemAnggaranBidang[]
  subtotal: number
}

export const ANGGARAN_PROKER_2026: KelompokAnggaran2026[] = [
  {
    bidang: 'PAO',
    items: [
      { nama: 'On Boarding', estimasiBiaya: 300_000 },
      { nama: 'Latihan Dasar Kepemimpinan Organisasi (LDKO)', estimasiBiaya: 8_000_000 },
      { nama: 'Mekanisme Pengambilan PDL (MPP)', estimasiBiaya: 300_000 },
      { nama: 'Upgrading Pengurus', estimasiBiaya: 300_000 },
      { nama: 'Makrab dan Inagurasi', estimasiBiaya: 8_000_000 },
      { nama: 'Musyawarah Besar (MUBES)', estimasiBiaya: 6_000_000 },
      { nama: 'PAO Insight Class (2x Kegiatan)', estimasiBiaya: 600_000 },
      { nama: 'Simulasi Teknik Persidangan', estimasiBiaya: 300_000 },
    ],
    subtotal: 23_600_000,
  },
  {
    bidang: 'PA',
    items: [
      { nama: 'SHASTECH (Season 1 & 2)', estimasiBiaya: 4_000_000 },
      { nama: 'IMPACT SI (Bootcamp)', estimasiBiaya: 600_000 },
      { nama: 'Learning Evaluation', estimasiBiaya: 500_000 },
      { nama: 'BILAS (Bilik Aspirasi)', estimasiBiaya: 0 },
    ],
    subtotal: 5_100_000,
  },
  {
    bidang: 'HUMINKOM',
    items: [
      { nama: 'HMSI Media Exposure', estimasiBiaya: 900_000 },
      { nama: 'HMSI Strategic Partnership', estimasiBiaya: 600_000 },
      { nama: 'Interhima Connect', estimasiBiaya: 500_000 },
      { nama: 'Enchant by HMSI', estimasiBiaya: 0 },
    ],
    subtotal: 2_000_000,
  },
  {
    bidang: 'MB',
    items: [
      { nama: 'Dies Natalis (Anniversary)', estimasiBiaya: 5_000_000 },
      { nama: 'RAKASI (Ramadhan Kareem)', estimasiBiaya: 3_000_000 },
      { nama: 'Kajian Keagamaan (2x Kegiatan)', estimasiBiaya: 1_000_000 },
      { nama: 'Fun Olahraga (9 x latihan)', estimasiBiaya: 1_350_000 },
      { nama: 'Fun Olahraga (1 x pendaftaran lomba)', estimasiBiaya: 450_000 },
    ],
    subtotal: 9_000_000,
  },
  {
    bidang: 'KWH',
    items: [
      { nama: 'FESINKERSI', estimasiBiaya: 525_000 },
      { nama: 'SIKARYA', estimasiBiaya: 0 },
      { nama: 'SIPRENEUR', estimasiBiaya: 0 },
    ],
    subtotal: 525_000,
  },
]

export const TOTAL_ANGGARAN_PROKER_2026 = 40_225_000
