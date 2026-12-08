// Data contoh untuk bagian landing yang belum dikelola lewat database. Berita dan agenda sudah dari API.
// Teks dalam [kurung siku] adalah placeholder yang belum diisi.

// Menu navigasi berbentuk pohon. Node tanpa `href` hanya membuka submenu.
// Submenu "Struktur pengurus" diisi otomatis per periode dari API (lihat Navbar).
export type MenuNode = {
  label: string
  href?: string
  anak?: MenuNode[]
  dinamis?: 'periode'
  terkunci?: boolean
  judulPanel?: string
  pengantar?: string
  deskripsi?: string
}

// Nama tiap angkatan. `deskripsi` diisi pengurus bila sudah ada. Tambah angkatan lain di sini.
// tahun, periode, dan foto diisi pengurus bila sudah ada; tampilan menyesuaikan.
export const ANGKATAN_NAMA: { slug: string; nama: string; deskripsi?: string; tahun?: string; periode?: string; foto?: string }[] = [
  { slug: 'lebah', nama: 'Lebah', tahun: '2026' },
  { slug: 'golden', nama: 'Golden' },
  { slug: 'sirius', nama: 'Sirius' },
  { slug: 'jati', nama: 'Jati' },
  { slug: 'pokel', nama: 'Pokel' },
]

// Tiga warna identitas HMSI sesuai dokumen Atribut Organisasi HMSI UNPAM.
export const WARNA_IDENTITAS: { nama: string; hex: string; makna?: string; terang?: boolean }[] = [
  {
    nama: 'Merah',
    hex: '#D7263D',
    makna: 'Warna merah berarti berani dan melambangkan tubuh manusia, serta menjadi warna Merah Delima penuh pada Baju PDH HMSI.',
  },
  {
    nama: 'Biru Dongker',
    hex: '#1E3A8A',
    makna: 'Warna biru dongker digunakan sebagai warna penuh pada Bendera HMSI dan warna resmi Stempel HMSI.',
  },
  {
    nama: 'Putih',
    hex: '#FFFFFF',
    terang: true,
    makna: 'Warna putih berarti suci dan melambangkan jiwa manusia, serta menjadi warna tulisan resmi pada Bendera HMSI.',
  },
]

// Periode kepengurusan yang selalu tampil di submenu Struktur pengurus, walau datanya belum diisi.
 export const PERIODE_KEPENGURUSAN = ['2027-2028', '2026-2027', '2025-2026', '2023-2024', '2022-2023']
export const PERIODE_TERKUNCI = new Set(['2022-2023', '2023-2024'])

// Item di bawah "Filosofi logo". `src` gambar bila sudah ada; `deskripsi` diisi pengurus bila sudah ada.
export const FILOSOFI_LOGO: { slug: string; nama: string; src?: string; deskripsi?: string; terkunci?: boolean }[] = [
  {
    slug: 'lambang',
    nama: 'Lambang HMSI',
    src: '/hmsi-logo.png',
    deskripsi: [
      'Bentuk:',
      'Lambang HMSI Unpam berupa segi lima berbentuk bintang berwarna merah putih yang di dalamnya terdapat lingkaran gerigi mesin dan di dalamnya terdapat tulisan "Himpunan Mahasiswa Sistem Informasi Universitas Pamulang", serta di dalam lingkaran gerigi tersebut terdapat garis putih, lambang browser, dan tulisan HMSI.',
      '',
      'Makna:',
      '• Bentuk bintang diidentikkan dengan simbol spiritual atau agama.',
      '• Warna bendera merah dan putih diartikan warna merah berarti berani dan putih berarti suci. Merah melambangkan tubuh manusia, sedangkan putih melambangkan jiwa manusia.',
      '• Roda bergerigi menggambarkan upaya keras yang ditempuh secara terus-menerus.',
      '• Bumi dan satelit menggambarkan akses inti dari jurusan Sistem Informasi yang berkaitan dengan jaringan di dunia.',
    ].join('\n'),
  },
  {
    slug: 'baju-hmsi',
    nama: 'Filosofi baju HMSI',
    src: '/atribut/baju-pdh-hmsi.png',
    deskripsi: [
      'Bentuk: Kemeja (PDH — Pakaian Dinas Harian)',
      'Warna Bahan: Merah Delima Penuh',
      'Nama Bahan: American Drill',
      '',
      'Isi / Detail:',
      'Di atas saku dada sebelah kanan terdapat Nama Anggota, sebelah kiri terdapat Nomor Baku Anggota, lengan sebelah kanan terdapat Lambang Bendera Merah Putih, dan lengan sebelah kiri terdapat Lambang HMSI.',
    ].join('\n'),
  },
  {
    slug: 'maskot',
    nama: 'Maskot HMSI',
    src: '/atribut/maskot-hmsi.jpg',
    deskripsi: [
      'Maskot HMSI berwujud serigala yang mengenakan kemeja merah bertuliskan HMSI dan celana biru dongker.',
      'Tangan terkepal ke atas menggambarkan semangat dan kebersamaan anggota.',
      '',
      '[Filosofi dan nama maskot belum diisi pengurus.]',
    ].join('\n'),
  },
  {
    slug: 'bendera',
    nama: 'Bendera HMSI',
    src: '/atribut/bendera-hmsi.png',
    deskripsi: [
      'Bentuk: Panjang : Lebar = 225 cm : 150 cm',
      'Warna: Biru Dongker Sepenuhnya',
      'Isi: Lambang HMSI dan bertuliskan "HIMPUNAN MAHASISWA SISTEM INFORMASI UNIVERSITAS PAMULANG" berwarna putih sesuai lampiran.',
    ].join('\n'),
  },
  {
    slug: 'lanyard',
    nama: 'Lanyard Anggota',
    src: '/atribut/lanyard-hmsi.png',
    deskripsi: [
      'Bentuk: Tali Persegi Panjang',
      'Ukuran: Panjang : Lebar = 90 cm : 2 cm',
      'Isi: Desain resmi lanyard anggota HMSI Universitas Pamulang sesuai lampiran.',
    ].join('\n'),
  },
  {
    slug: 'kta',
    nama: 'Kartu Tanda Anggota (KTA)',
    src: '/atribut/kta-hmsi.png',
    deskripsi: [
      'Bentuk: Empat Persegi Panjang (sisi depan menampilkan foto, nama, dan nomor anggota; sisi belakang memuat Ketentuan KTA HMSI dan QR code).',
      '',
      'Ketentuan KTA HMSI:',
      '1. Masa aktif KTA berlaku selama mahasiswa semester 1–8.',
      '2. Kartu ini sebagai bukti keanggotaan Himpunan Mahasiswa Sistem Informasi (HMSI).',
      '3. Kartu ini milik organisasi HMSI-UNPAM dan diberikan kepada anggota sebagai bentuk legitimasi keanggotaan.',
      '4. Kartu ini tidak dapat dipindahtangankan dengan cara apa pun.',
      '5. Segala bentuk kebijakan organisasi akan diberikan atau diprioritaskan kepada anggota yang memiliki kartu anggota.',
      '6. Segala bentuk pemalsuan kartu identitas ini akan dikenakan sanksi akademik.',
    ].join('\n'),
  },
]

export const navLinks: MenuNode[] = [
  {
    label: 'Informasi',
    anak: [
      { label: 'Berita', href: '/berita' },
      { label: 'Agenda', href: '/agenda' },
      { label: 'Pengumuman', href: '/pengumuman' },
      { label: 'Galeri', href: '/galeri' },
      { label: 'Prestasi', href: '/prestasi' },
      { label: 'Publikasi', href: '/publikasi' },
    ],
  },
  {
    label: 'Tentang Kami',
    href: '/profil',
    anak: [
      {
        label: 'Sejarah',
        anak: [
          { label: 'Sejarah HMSI', href: '/profil/sejarah' },
          {
            label: 'Sejarah nama per angkatan',
            href: '/profil/sejarah/angkatan',
            anak: ANGKATAN_NAMA.map((a) => ({ label: a.nama, terkunci: true })),
          },
        ],
      },
      {
        label: 'Filosofi logo',
        href: '/profil/filosofi-logo',
        anak: FILOSOFI_LOGO.map((f) =>
          f.terkunci
            ? { label: f.nama, terkunci: true }
            : { label: f.nama, href: `/profil/filosofi-logo/${f.slug}` }
        ),
      },
      { label: 'Visi dan misi', href: '/profil/visi-misi' },
      { label: 'Dasar organisasi (AD/ART)', href: '/profil/ad-art' },
      { label: 'Struktur pengurus', href: '/profil/struktur', anak: [], dinamis: 'periode' },
    ],
  },
  {
    label: 'Pemilihan',
    judulPanel: 'INFORMASI',
    pengantar: 'Tahapan, syarat, jadwal voting, dan hasil pemilihan Ketua Umum HMSI.',
    anak: [
      { label: 'Informasi', href: '/pemilihan/informasi', deskripsi: 'Ringkasan status pendaftaran dan profil Ketua Umum.' },
      { label: 'Timeline', href: '/pemilihan/timeline', deskripsi: 'Jadwal lengkap setiap tahap pemilihan Ketua Umum.' },
      { label: 'Persyaratan', href: '/pemilihan/persyaratan', deskripsi: 'Syarat utama dan ketentuan calon Ketua Umum HMSI.' },
      { label: 'Voting online', href: '/pemilihan/voting-online', deskripsi: 'Jadwal dan tata cara pemungutan suara daring.' },
      { label: 'Hasil', href: '/pemilihan/hasil', deskripsi: 'Rekapitulasi suara dan pengumuman Ketua Umum terpilih.' },
    ],
  },
  {
    label: 'Kewirausahaan',
    href: '/kewirausahaan',
    anak: [
      { label: 'Katalog produk', href: '/kewirausahaan/katalog' },
    ],
  },
  {
    label: 'Kemitraan',
    href: '/partnership',
    anak: [
      { label: 'Sponsor dan mitra', href: '/partnership/mitra' },
      { label: 'Jadi mitra', href: '/partnership/jadi-mitra' },
    ],
  },
  {
    label: 'Laporan',
    href: '/program-kerja',
    anak: [
      { label: 'Program kerja', href: '/program-kerja' },
      { label: 'Arsip kegiatan', href: '/arsip' },
      { label: 'BILAS', href: '/bilas' },
      { label: 'Transparansi dana', href: '/transparansi-dana' },
    ],
  },
  { label: 'Rekrutmen', href: '/rekrutmen' },
]

export const quickAccess = [
  { title: 'Lihat agenda', sub: 'Kegiatan yang bisa kamu ikuti', href: '/agenda', color: 'bg-brand-blue' },
  { title: 'Baca berita', sub: 'Kabar terbaru HMSI', href: '/berita', color: 'bg-brand-red' },
  { title: 'Galeri kegiatan', sub: 'Dokumentasi kegiatan', href: '/galeri', color: 'bg-ink' },
  { title: 'BILAS', sub: 'Bilik aspirasi mahasiswa', href: '/bilas', color: 'bg-brand-red' },
  { title: 'Hubungi kami', sub: 'Tanya dan kirim masukan', href: '/kontak', color: 'bg-brand-blue' },
]
