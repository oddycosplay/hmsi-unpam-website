// Katalog target role/sub-role, daftar fitur dashboard, dan hak akses bawaan
// berdasarkan docs/role-akses-diagram.drawio serta rute di DashboardLayout.tsx.

import { bolehBacaPesanKontak, kodeBidangUser } from './akses.js'

export const TARGET_ROLES = [
  {
    key: 'admin',
    label: 'Admin',
    grup: 'Sistem',
    deskripsi: 'Verifikasi pendaftaran akun, anggota, berkas rekrutmen, FAQ, konten, dan laporan.',
  },
  {
    key: 'pembina',
    label: 'Pembina',
    grup: 'Akademik',
    deskripsi: 'Antrean pemeriksaan & pengesahan proposal, evaluasi laporan berkala, kendala, proker, dan arsip.',
  },
  {
    key: 'kaprodi',
    label: 'Kaprodi',
    grup: 'Akademik',
    deskripsi: 'Pemantauan & validasi proposal, laporan berkala, kendala, rencana & kalender proker, serta arsip.',
  },
  {
    key: 'anggota',
    label: 'Anggota',
    grup: 'Keanggotaan',
    deskripsi: 'Pengajuan publikasi karya mahasiswa dan pelaporan kendala.',
  },
  {
    key: 'pengurus:ketum',
    label: 'Ketua Umum',
    grup: 'BPH (Inti)',
    deskripsi: 'Struktur periode berjalan, profil HMSI, pemilihan, pemeriksaan proposal, dan pemantauan konten & keuangan.',
  },
  {
    key: 'pengurus:sekum',
    label: 'Sekretaris Umum',
    grup: 'BPH (Inti)',
    deskripsi: 'Sekretariat: proposal, proker, berita acara, arsip, notulensi, agenda, asset management, profil & struktur.',
  },
  {
    key: 'pengurus:bendahara',
    label: 'Bendahara Umum',
    grup: 'BPH (Inti)',
    deskripsi: 'Kebendaharaan: penggalangan dana, keuangan kegiatan, proposal, pemeriksaan, arsip, notulensi, profil & struktur.',
  },
  {
    key: 'pengurus:PA',
    label: 'Bidang PA',
    grup: 'Bidang',
    deskripsi: 'Pengembangan Akademik: dashboard bidang, proposal, proker, berita acara, arsip, notulensi, dokumentasi, to-do & kalender.',
  },
  {
    key: 'pengurus:PAO',
    label: 'Bidang PAO',
    grup: 'Bidang',
    deskripsi: 'Pengembangan Aparatur Organisasi: operasional bidang PAO, pengelolaan Open Recruitment & pemeriksaan berkas pendaftar.',
  },
  {
    key: 'pengurus:HUMINKOM',
    label: 'Bidang HUMINKOM',
    grup: 'Bidang',
    deskripsi: 'Humas, Informasi & Komunikasi: berita, galeri, konten sosmed, sponsor/mitra, ajuan kerja sama & operasional bidang.',
  },
  {
    key: 'pengurus:KWH',
    label: 'Bidang KWH',
    grup: 'Bidang',
    deskripsi: 'Kewirausahaan: pengelolaan katalog & pesanan kewirausahaan serta operasional bidang.',
  },
  {
    key: 'pengurus:MB',
    label: 'Bidang MB',
    grup: 'Bidang',
    deskripsi: 'Minat & Bakat: pengelolaan prestasi, data bakat mahasiswa serta operasional bidang.',
  },
  {
    key: 'pengurus:BPH',
    label: 'Bidang BPH',
    grup: 'Bidang',
    deskripsi: 'Badan Pengurus Harian: BILAS, pemilihan Ketum, open recruitment, pendaftar rekrutmen & operasional bidang.',
  },
]

export const FITUR_CATALOG = [
  // Manajemen Akun & Sistem
  {
    key: '/dashboard/admin',
    label: 'Persetujuan akun',
    kategori: 'Manajemen Akun & Sistem',
    route: '/dashboard/admin',
    deskripsi: 'Verifikasi dan persetujuan pendaftaran akun baru portal HMSI.',
  },
  {
    key: '/dashboard/admin/anggota',
    label: 'Daftarkan anggota',
    kategori: 'Manajemen Akun & Sistem',
    route: '/dashboard/admin/anggota',
    deskripsi: 'Pendaftaran akun anggota dan pengelolaan daftar anggota HMSI.',
  },
  {
    key: '/dashboard/admin/faq',
    label: 'FAQ',
    kategori: 'Manajemen Akun & Sistem',
    route: '/dashboard/admin/faq',
    deskripsi: 'Kelola pertanyaan dan jawaban FAQ pada portal publik.',
  },
  {
    key: '/dashboard/laporan',
    label: 'Laporan berkala',
    kategori: 'Manajemen Akun & Sistem',
    route: '/dashboard/laporan',
    deskripsi: 'Rekapitulasi dan evaluasi laporan berkala kegiatan HMSI.',
  },
  {
    key: '/dashboard/kendala',
    label: 'Laporan kendala',
    kategori: 'Manajemen Akun & Sistem',
    route: '/dashboard/kendala',
    deskripsi: 'Pelaporan dan tindak lanjut kendala bidang HIMA maupun sistem website.',
  },

  // Administrasi & Proposal
  {
    key: '/dashboard/bidang',
    label: 'Dashboard bidang',
    kategori: 'Administrasi & Proposal',
    route: '/dashboard/bidang',
    deskripsi: 'Ringkasan aktivitas, proker, dan progres harian bidang pengurus.',
  },
  {
    key: '/dashboard/pengurus',
    label: 'Proposal',
    kategori: 'Administrasi & Proposal',
    route: '/dashboard/pengurus',
    deskripsi: 'Penyusunan, pengajuan, dan pelacakan status proposal kegiatan.',
  },
  {
    key: '/dashboard/pemeriksaan',
    label: 'Pemeriksaan proposal',
    kategori: 'Administrasi & Proposal',
    route: '/dashboard/pemeriksaan',
    deskripsi: 'Antrean pemeriksaan dan persetujuan berjenjang proposal pengurus.',
  },
  {
    key: '/dashboard/pembina',
    label: 'Antrean pemeriksaan',
    kategori: 'Administrasi & Proposal',
    route: '/dashboard/pembina',
    deskripsi: 'Antrean pemeriksaan dan pengesahan proposal oleh Pembina.',
  },
  {
    key: '/dashboard/kaprodi',
    label: 'Pemantauan & Validasi',
    kategori: 'Administrasi & Proposal',
    route: '/dashboard/kaprodi',
    deskripsi: 'Pemantauan dan validasi akhir proposal kegiatan oleh Kaprodi.',
  },
  {
    key: '/dashboard/pengurus/proker',
    label: 'Program kerja',
    kategori: 'Administrasi & Proposal',
    route: '/dashboard/pengurus/proker',
    deskripsi: 'Pengelolaan daftar program kerja per periode dan bidang.',
  },
  {
    key: '/dashboard/rencana-proker',
    label: 'Rencana proker',
    kategori: 'Administrasi & Proposal',
    route: '/dashboard/rencana-proker',
    deskripsi: 'Pemantauan rencana program kerja HMSI untuk Pembina dan Kaprodi.',
  },
  {
    key: '/dashboard/kalender-proker',
    label: 'Kalender program kerja',
    kategori: 'Administrasi & Proposal',
    route: '/dashboard/kalender-proker',
    deskripsi: 'Tampilan jadwal kalender program kerja lintas bulan.',
  },
  {
    key: '/dashboard/pengurus/todo',
    label: 'To-do bidang',
    kategori: 'Administrasi & Proposal',
    route: '/dashboard/pengurus/todo',
    deskripsi: 'Daftar tugas dan tindak lanjut operasional internal bidang.',
  },
  {
    key: '/dashboard/pengurus/berita-acara',
    label: 'Berita acara',
    kategori: 'Administrasi & Proposal',
    route: '/dashboard/pengurus/berita-acara',
    deskripsi: 'Input dan pelaporan berita acara pelaksanaan kegiatan.',
  },
  {
    key: '/dashboard/arsip-berita-acara',
    label: 'Arsip berita acara',
    kategori: 'Administrasi & Proposal',
    route: '/dashboard/arsip-berita-acara',
    deskripsi: 'Arsip berita acara kegiatan yang telah selesai dilaksanakan.',
  },
  {
    key: '/dashboard/arsip-dokumen',
    label: 'Arsip dokumen',
    kategori: 'Administrasi & Proposal',
    route: '/dashboard/arsip-dokumen',
    deskripsi: 'Penyimpanan dan pencarian arsip dokumen LPJ, proposal, dan pendukung.',
  },
  {
    key: '/dashboard/notulensi',
    label: 'Notulensi',
    kategori: 'Administrasi & Proposal',
    route: '/dashboard/notulensi',
    deskripsi: 'Pencatatan notulensi rapat beserta daftar tugas tindak lanjut.',
  },
  {
    key: '/dashboard/pengurus/dokumentasi',
    label: 'Folder dokumentasi',
    kategori: 'Administrasi & Proposal',
    route: '/dashboard/pengurus/dokumentasi',
    deskripsi: 'Pengelolaan folder dokumentasi kegiatan oleh pimpinan bidang.',
  },

  // Konten & Media
  {
    key: '/dashboard/pengurus/berita',
    label: 'Berita',
    kategori: 'Konten & Media',
    route: '/dashboard/pengurus/berita',
    deskripsi: 'Penulisan, penyuntingan, dan publikasi artikel berita HMSI.',
  },
  {
    key: '/dashboard/pengurus/agenda',
    label: 'Agenda',
    kategori: 'Konten & Media',
    route: '/dashboard/pengurus/agenda',
    deskripsi: 'Pengelolaan agenda kegiatan, pendaftaran peserta, dan absensi.',
  },
  {
    key: '/dashboard/pengurus/pengumuman',
    label: 'Pengumuman',
    kategori: 'Konten & Media',
    route: '/dashboard/pengurus/pengumuman',
    deskripsi: 'Penerbitan pengumuman singkat beserta penanda penting.',
  },
  {
    key: '/dashboard/pengurus/galeri',
    label: 'Galeri',
    kategori: 'Konten & Media',
    route: '/dashboard/pengurus/galeri',
    deskripsi: 'Pengelolaan album dan foto dokumentasi kegiatan portal.',
  },
  {
    key: '/dashboard/pengurus/sosmed',
    label: 'Konten sosmed',
    kategori: 'Konten & Media',
    route: '/dashboard/pengurus/sosmed',
    deskripsi: 'Perencanaan dan pencatatan publikasi konten media sosial.',
  },
  {
    key: '/dashboard/pengurus/aset',
    label: 'Pustaka aset',
    kategori: 'Konten & Media',
    route: '/dashboard/pengurus/aset',
    deskripsi: 'Pengelolaan pustaka aset media dan permintaan aset desain oleh HUMINKOM.',
  },
  {
    key: '/dashboard/pengurus/asset-management',
    label: 'Asset management',
    kategori: 'Konten & Media',
    route: '/dashboard/pengurus/asset-management',
    deskripsi: 'Pengelolaan inventaris asset barang HMSI, barang masuk/keluar, dan peminjaman asset.',
  },
  {
    key: '/dashboard/pengurus/surat',
    label: 'Surat masuk & keluar',
    kategori: 'Administrasi',
    route: '/dashboard/pengurus/surat',
    deskripsi: 'Pencatatan dan pengarsipan surat masuk, surat keluar, dan penomoran resmi HMSI.',
  },
  {
    key: '/dashboard/pengurus/prestasi',
    label: 'Prestasi',
    kategori: 'Konten & Media',
    route: '/dashboard/pengurus/prestasi',
    deskripsi: 'Pencatatan dan publikasi prestasi mahasiswa Sistem Informasi.',
  },
  {
    key: '/dashboard/pengurus/publikasi',
    label: 'Publikasi',
    kategori: 'Konten & Media',
    route: '/dashboard/pengurus/publikasi',
    deskripsi: 'Kurasi dan publikasi karya ilmiah mahasiswa di portal.',
  },
  {
    key: '/dashboard/anggota/publikasi',
    label: 'Publikasi saya',
    kategori: 'Konten & Media',
    route: '/dashboard/anggota/publikasi',
    deskripsi: 'Pengajuan karya ilmiah atau artikel oleh akun anggota.',
  },
  {
    key: '/dashboard/pengurus/aspirasi',
    label: 'BILAS',
    kategori: 'Konten & Media',
    route: '/dashboard/pengurus/aspirasi',
    deskripsi: 'Peninjauan dan tindak lanjut aspirasi mahasiswa (BILAS).',
  },
  {
    key: '/dashboard/pengurus/pesan-kontak',
    label: 'Pesan kontak',
    kategori: 'Konten & Media',
    route: '/dashboard/pengurus/pesan-kontak',
    deskripsi: 'Kotak masuk pesan yang dikirim melalui halaman kontak publik.',
  },
  {
    key: '/dashboard/pengurus/bakat',
    label: 'Data bakat',
    kategori: 'Konten & Media',
    route: '/dashboard/pengurus/bakat',
    deskripsi: 'Pendataan minat dan bakat mahasiswa bidang olahraga, seni, dan rohani.',
  },

  // Organisasi & Keuangan
  {
    key: '/dashboard/pengurus/profil',
    label: 'Profil HMSI',
    kategori: 'Organisasi & Keuangan',
    route: '/dashboard/pengurus/profil',
    deskripsi: 'Penyuntingan visi, misi, sejarah, dan profil organisasi HMSI.',
  },
  {
    key: '/dashboard/pengurus/struktur',
    label: 'Struktur pengurus',
    kategori: 'Organisasi & Keuangan',
    route: '/dashboard/pengurus/struktur',
    deskripsi: 'Pengelolaan struktur kepengurusan HMSI per periode.',
  },
  {
    key: '/dashboard/pengurus/pemilihan',
    label: 'Pemilihan Ketum',
    kategori: 'Organisasi & Keuangan',
    route: '/dashboard/pengurus/pemilihan',
    deskripsi: 'Pengelolaan tahapan, kandidat, panel wawancara, dan hasil pemilihan Ketum.',
  },
  {
    key: '/dashboard/pengurus/rekrutmen',
    label: 'Open Recruitment',
    kategori: 'Organisasi & Keuangan',
    route: '/dashboard/pengurus/rekrutmen',
    deskripsi: 'Pengaturan jadwal, syarat, bidang, dan status Open Recruitment.',
  },
  {
    key: '/dashboard/pengurus/pendaftar-rekrutmen',
    label: 'Pendaftar rekrutmen',
    kategori: 'Organisasi & Keuangan',
    route: '/dashboard/pengurus/pendaftar-rekrutmen',
    deskripsi: 'Pemeriksaan berkas, seleksi, dan penilaian pendaftar Open Recruitment.',
  },
  {
    key: '/dashboard/pengurus/mitra',
    label: 'Sponsor dan mitra',
    kategori: 'Organisasi & Keuangan',
    route: '/dashboard/pengurus/mitra',
    deskripsi: 'Pengelolaan daftar sponsor, media partner, dan mitra kerjasama.',
  },
  {
    key: '/dashboard/pengurus/ajuan',
    label: 'Ajuan kerja sama',
    kategori: 'Organisasi & Keuangan',
    route: '/dashboard/pengurus/ajuan',
    deskripsi: 'Tindak lanjut ajuan kemitraan dan sponsor yang masuk dari publik.',
  },
  {
    key: '/dashboard/pengurus/usaha',
    label: 'Kewirausahaan',
    kategori: 'Organisasi & Keuangan',
    route: '/dashboard/pengurus/usaha',
    deskripsi: 'Pengelolaan katalog produk, stok, dan pesanan kewirausahaan HMSI.',
  },
  {
    key: '/dashboard/pengurus/dana',
    label: 'Penggalangan dana',
    kategori: 'Organisasi & Keuangan',
    route: '/dashboard/pengurus/dana',
    deskripsi: 'Pengelolaan kampanye dan mutasi transparansi penggalangan dana.',
  },
  {
    key: '/dashboard/pengurus/keuangan',
    label: 'Keuangan kegiatan',
    kategori: 'Organisasi & Keuangan',
    route: '/dashboard/pengurus/keuangan',
    deskripsi: 'Pencatatan kas, status lunas peserta, dan pengeluaran kegiatan.',
  },
]

const BASE_BIDANG_AKSES = [
  '/dashboard/bidang',
  '/dashboard/pengurus',
  '/dashboard/pemeriksaan',
  '/dashboard/pengurus/proker',
  '/dashboard/pengurus/berita-acara',
  '/dashboard/arsip-berita-acara',
  '/dashboard/arsip-dokumen',
  '/dashboard/notulensi',
  '/dashboard/pengurus/dokumentasi',
  '/dashboard/pengurus/todo',
  '/dashboard/kalender-proker',
  '/dashboard/pengurus/pengumuman',
  '/dashboard/pengurus/publikasi',
  '/dashboard/kendala',
]

export const DEFAULT_AKSES = {
  admin: [
    '/dashboard/admin',
    '/dashboard/admin/anggota',
    '/dashboard/admin/faq',
    '/dashboard/pengurus/pendaftar-rekrutmen',
    '/dashboard/pengurus/struktur',
    '/dashboard/pengurus/berita',
    '/dashboard/pengurus/agenda',
    '/dashboard/pengurus/pesan-kontak',
    '/dashboard/pengurus/todo',
    '/dashboard/laporan',
    '/dashboard/kendala',
  ],
  pembina: [
    '/dashboard/pembina',
    '/dashboard/laporan',
    '/dashboard/kendala',
    '/dashboard/rencana-proker',
    '/dashboard/arsip-berita-acara',
    '/dashboard/arsip-dokumen',
    '/dashboard/pengurus/surat',
    '/dashboard/notulensi',
  ],
  kaprodi: [
    '/dashboard/kaprodi',
    '/dashboard/laporan',
    '/dashboard/kendala',
    '/dashboard/rencana-proker',
    '/dashboard/kalender-proker',
    '/dashboard/arsip-berita-acara',
    '/dashboard/arsip-dokumen',
    '/dashboard/pengurus/surat',
    '/dashboard/notulensi',
  ],
  anggota: [
    '/dashboard/anggota/publikasi',
    '/dashboard/kendala',
  ],
  'pengurus:ketum': [
    '/dashboard/pengurus',
    '/dashboard/pemeriksaan',
    '/dashboard/pengurus/proker',
    '/dashboard/kalender-proker',
    '/dashboard/pengurus/berita-acara',
    '/dashboard/pengurus/berita',
    '/dashboard/pengurus/galeri',
    '/dashboard/pengurus/aspirasi',
    '/dashboard/pengurus/pesan-kontak',
    '/dashboard/pengurus/publikasi',
    '/dashboard/pengurus/profil',
    '/dashboard/pengurus/struktur',
    '/dashboard/pengurus/pemilihan',
    '/dashboard/pengurus/rekrutmen',
    '/dashboard/pengurus/pendaftar-rekrutmen',
    '/dashboard/pengurus/usaha',
    '/dashboard/pengurus/dana',
    '/dashboard/pengurus/keuangan',
    '/dashboard/kendala',
    '/dashboard/laporan',
  ],
  'pengurus:sekum': [
    '/dashboard/bidang',
    '/dashboard/pengurus',
    '/dashboard/pemeriksaan',
    '/dashboard/pengurus/proker',
    '/dashboard/kalender-proker',
    '/dashboard/pengurus/berita-acara',
    '/dashboard/arsip-berita-acara',
    '/dashboard/arsip-dokumen',
    '/dashboard/pengurus/surat',
    '/dashboard/notulensi',
    '/dashboard/pengurus/pengumuman',
    '/dashboard/pengurus/agenda',
    '/dashboard/pengurus/asset-management',
    '/dashboard/pengurus/aspirasi',
    '/dashboard/pengurus/pesan-kontak',
    '/dashboard/pengurus/publikasi',
    '/dashboard/pengurus/profil',
    '/dashboard/pengurus/struktur',
    '/dashboard/pengurus/pemilihan',
    '/dashboard/pengurus/rekrutmen',
    '/dashboard/pengurus/pendaftar-rekrutmen',
    '/dashboard/kendala',
    '/dashboard/laporan',
  ],
  'pengurus:bendahara': [
    '/dashboard/bidang',
    '/dashboard/pengurus',
    '/dashboard/pemeriksaan',
    '/dashboard/arsip-berita-acara',
    '/dashboard/arsip-dokumen',
    '/dashboard/pengurus/surat',
    '/dashboard/notulensi',
    '/dashboard/pengurus/aspirasi',
    '/dashboard/pengurus/pesan-kontak',
    '/dashboard/pengurus/profil',
    '/dashboard/pengurus/struktur',
    '/dashboard/pengurus/pemilihan',
    '/dashboard/pengurus/pendaftar-rekrutmen',
    '/dashboard/pengurus/dana',
    '/dashboard/pengurus/keuangan',
    '/dashboard/kendala',
    '/dashboard/laporan',
  ],
  'pengurus:PA': [...BASE_BIDANG_AKSES],
  'pengurus:PAO': [
    ...BASE_BIDANG_AKSES,
    '/dashboard/pengurus/rekrutmen',
    '/dashboard/pengurus/pendaftar-rekrutmen',
  ],
  'pengurus:HUMINKOM': [
    ...BASE_BIDANG_AKSES,
    '/dashboard/pengurus/berita',
    '/dashboard/pengurus/galeri',
    '/dashboard/pengurus/sosmed',
    '/dashboard/pengurus/aset',
    '/dashboard/pengurus/mitra',
    '/dashboard/pengurus/ajuan',
  ],
  'pengurus:KWH': [
    ...BASE_BIDANG_AKSES,
    '/dashboard/pengurus/usaha',
  ],
  'pengurus:MB': [
    ...BASE_BIDANG_AKSES,
    '/dashboard/pengurus/prestasi',
    '/dashboard/pengurus/bakat',
  ],
  'pengurus:BPH': [
    ...BASE_BIDANG_AKSES,
    '/dashboard/pengurus/aspirasi',
    '/dashboard/pengurus/pemilihan',
    '/dashboard/pengurus/rekrutmen',
    '/dashboard/pengurus/pendaftar-rekrutmen',
    '/dashboard/laporan',
  ],
}

export const VALID_TARGET_KEYS = new Set(TARGET_ROLES.map((t) => t.key))
export const VALID_FITUR_KEYS = new Set(FITUR_CATALOG.map((f) => f.key))

// Memetakan akun pengguna ke targetKey pada matriks akses fitur.
export function resolveTargetKey(user) {
  if (!user || !user.role) return null
  if (user.role === 'super_admin') return 'super_admin'
  if (VALID_TARGET_KEYS.has(user.role)) return user.role
  if (user.role === 'pengurus') {
    if (user.jabatan && ['ketum', 'sekum', 'bendahara'].includes(user.jabatan)) {
      return `pengurus:${user.jabatan}`
    }
    const kode = kodeBidangUser(user)
    if (kode && VALID_TARGET_KEYS.has(`pengurus:${kode}`)) {
      return `pengurus:${kode}`
    }
    return 'pengurus:BPH'
  }
  return null
}

// Membangun peta boolean lengkap (Record<fiturKey, boolean>) untuk satu targetKey.
export function getTargetAksesMap(targetKey, db) {
  const defaults = new Set(DEFAULT_AKSES[targetKey] ?? [])
  const overrides = db
    ? db.prepare('select fitur_key, aktif from role_akses_fitur where target_key = ?').all(targetKey)
    : []
  for (const row of overrides) {
    if (!VALID_FITUR_KEYS.has(row.fitur_key)) continue
    if (row.aktif === 1) defaults.add(row.fitur_key)
    else defaults.delete(row.fitur_key)
  }
  const map = {}
  for (const f of FITUR_CATALOG) {
    map[f.key] = defaults.has(f.key)
  }
  return map
}

// Membangun seluruh matriks Record<targetKey, Record<fiturKey, boolean>>.
export function getFullAksesMatrix(db) {
  const rows = db ? db.prepare('select target_key, fitur_key, aktif from role_akses_fitur').all() : []
  const byTarget = new Map()
  for (const r of rows) {
    if (!VALID_TARGET_KEYS.has(r.target_key) || !VALID_FITUR_KEYS.has(r.fitur_key)) continue
    if (!byTarget.has(r.target_key)) byTarget.set(r.target_key, new Map())
    byTarget.get(r.target_key).set(r.fitur_key, r.aktif === 1)
  }
  const matrix = {}
  for (const t of TARGET_ROLES) {
    const defSet = new Set(DEFAULT_AKSES[t.key] ?? [])
    const ov = byTarget.get(t.key)
    const map = {}
    for (const f of FITUR_CATALOG) {
      map[f.key] = ov?.has(f.key) ? ov.get(f.key) : defSet.has(f.key)
    }
    matrix[t.key] = map
  }
  return matrix
}

// Mengembalikan array kunci fitur aktif untuk pengguna tertentu (dipakai pada /api/auth/me dan login).
export function getEffectiveAksesFitur(user, db) {
  if (!user || !user.role) return []
  if (user.role === 'super_admin') {
    return FITUR_CATALOG.map((f) => f.key).filter((k) => k !== '/dashboard/pengurus/pesan-kontak')
  }
  const targetKey = resolveTargetKey(user)
  if (!targetKey || !VALID_TARGET_KEYS.has(targetKey)) return []
  const map = getTargetAksesMap(targetKey, db)
  // Aturan tetap per jabatan yang tidak bisa dinyatakan matriks per bidang: menu mengikuti hak di server.
  if (user.role === 'pengurus') {
    map['/dashboard/pengurus/pesan-kontak'] = bolehBacaPesanKontak(user)
    if (user.jabatan === 'anggota') {
      map['/dashboard/pemeriksaan'] = false
      map['/dashboard/pengurus/dokumentasi'] = false
    }
  }
  return FITUR_CATALOG.map((f) => f.key).filter((k) => map[k])
}
