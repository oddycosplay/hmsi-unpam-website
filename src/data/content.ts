// Data contoh untuk bagian landing yang belum dikelola lewat database. Berita dan agenda sudah dari API.
// Teks dalam [kurung siku] adalah placeholder yang belum diisi.

// Menu navigasi berbentuk pohon. Node tanpa `href` hanya membuka submenu.
// Submenu "Struktur pengurus" diisi otomatis per periode dari API (lihat Navbar).
export type MenuNode = { label: string; href?: string; anak?: MenuNode[]; dinamis?: 'periode'; terkunci?: boolean }

// Nama tiap angkatan. `deskripsi` diisi pengurus bila sudah ada. Tambah angkatan lain di sini.
// tahun, periode, dan foto diisi pengurus bila sudah ada; tampilan menyesuaikan.
export const ANGKATAN_NAMA: { slug: string; nama: string; deskripsi?: string; tahun?: string; periode?: string; foto?: string }[] = [
  { slug: 'sirius', nama: 'Sirius' },
  { slug: 'golden', nama: 'Golden' },
]

// Tiga warna identitas HMSI. Makna diisi pengurus; kosong berarti belum diisi.
export const WARNA_IDENTITAS: { nama: string; hex: string; makna?: string }[] = [
  { nama: 'Merah', hex: '#D7263D' },
  { nama: 'Biru', hex: '#1E40AF' },
  { nama: 'Hitam', hex: '#0E1116' },
]

// Periode kepengurusan yang selalu tampil di submenu Struktur pengurus, walau datanya belum diisi.
export const PERIODE_KEPENGURUSAN = ['2026-2027', '2025-2026']

// Item di bawah "Filosofi logo". `src` gambar bila sudah ada; `deskripsi` diisi pengurus bila sudah ada.
export const FILOSOFI_LOGO: { slug: string; nama: string; src?: string; deskripsi?: string }[] = [
  { slug: 'hmsi', nama: 'Logo HMSI', src: '/hmsi-logo.png' },
  { slug: 'baju-hmsi', nama: 'Filosofi baju HMSI' },
  { slug: 'maskot', nama: 'Maskot HMSI' },
  { slug: 'lambang', nama: 'Lambang HMSI' },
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
        anak: FILOSOFI_LOGO.map((f) => ({ label: f.nama, href: `/profil/filosofi-logo/${f.slug}` })),
      },
      { label: 'Visi dan misi', href: '/profil/visi-misi' },
      { label: 'Dasar organisasi (AD/ART)', href: '/profil/ad-art' },
      { label: 'Struktur pengurus', href: '/profil/struktur', anak: [], dinamis: 'periode' },
    ],
  },
  {
    label: 'Pemilihan',
    anak: [
      { label: 'Informasi', href: '/pemilihan/informasi' },
      { label: 'Timeline', href: '/pemilihan/timeline' },
      { label: 'Persyaratan', href: '/pemilihan/persyaratan' },
      { label: 'Voting online', href: '/pemilihan/voting-online' },
      { label: 'Hasil', href: '/pemilihan/hasil' },
    ],
  },
  {
    label: 'Kewirausahaan',
    href: '/kewirausahaan',
    anak: [
      { label: 'Katalog produk', href: '/kewirausahaan/katalog' },
      { label: 'Ajukan kerja sama', href: '/kewirausahaan/ajuan' },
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
    label: 'Program kerja',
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
  { title: 'Hubungi kami', sub: 'Tanya dan kirim masukan', href: '/kontak', color: 'bg-brand-blue' },
]
