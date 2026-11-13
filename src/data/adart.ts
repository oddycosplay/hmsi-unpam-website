// Isi diambil dari Anggaran Dasar dan Anggaran Rumah Tangga (AD/ART) HMSI Universitas Pamulang.
// Dokumen ini berlaku untuk semua periode, jadi disimpan sebagai data tetap, bukan di database.
// Ubah di sini bila AD/ART direvisi pada MUBES berikutnya.

export const SUMBER_ADART = 'Sumber: AD/ART HMSI Universitas Pamulang, pengesahan terakhir yang tercatat 11 Januari 2025 (pembaruan ke-4).'

export const IDENTITAS_ORGANISASI: { label: string; nilai: string; pasal: string }[] = [
  { label: 'Nama', nilai: 'Himpunan Mahasiswa Sistem Informasi, disingkat HMSI', pasal: 'AD Pasal 1' },
  { label: 'Didirikan', nilai: '24 Maret 2021 di Kota Tangerang Selatan, untuk waktu yang tidak ditentukan', pasal: 'AD Pasal 2' },
  { label: 'Berkedudukan', nilai: 'Universitas Pamulang', pasal: 'AD Pasal 2' },
  { label: 'Azas', nilai: 'Pancasila', pasal: 'AD Pasal 3' },
  { label: 'Sifat', nilai: 'Independen', pasal: 'AD Pasal 6' },
  { label: 'Status', nilai: 'Organisasi mahasiswa yang sah dan otonom pada Program Studi Sistem Informasi Universitas Pamulang', pasal: 'AD Pasal 7' },
  { label: 'Fungsi', nilai: 'Organisasi perkaderan', pasal: 'AD Pasal 8' },
  { label: 'Peran', nilai: 'Organisasi perjuangan Tri Dharma Perguruan Tinggi', pasal: 'AD Pasal 9' },
  { label: 'Kekuasaan tertinggi', nilai: 'Musyawarah Besar (MUBES)', pasal: 'AD Pasal 12' },
  { label: 'Kepemimpinan', nilai: 'Presidium HMSI', pasal: 'AD Pasal 13' },
]

export const TONGGAK_SEJARAH: { tanggal: string; judul: string; rincian: string }[] = [
  { tanggal: '24 Maret 2021', judul: 'HMSI didirikan', rincian: 'Di Kota Tangerang Selatan, berkedudukan di Universitas Pamulang.' },
  { tanggal: '6 Maret 2022', judul: 'Anggaran Dasar disahkan', rincian: 'Ditetapkan pada Rapat Istimewa di Universitas Pamulang.' },
  { tanggal: '14 Januari 2023', judul: 'Pembaruan ke-2', rincian: 'Di Villa Inti Persada, Pamulang.' },
  { tanggal: '6 Januari 2024', judul: 'Pembaruan ke-3', rincian: 'Di Villa Sawo Cogreg.' },
  { tanggal: '11 Januari 2025', judul: 'Pembaruan ke-4', rincian: 'Di Villa Griya Dakwah Muhammadiyah.' },
]

export const RAKUSO: { huruf: string; arti: string }[] = [
  { huruf: 'R', arti: 'Rasional' },
  { huruf: 'A', arti: 'Analisis' },
  { huruf: 'K', arti: 'Kritis' },
  { huruf: 'U', arti: 'Universal' },
  { huruf: 'S', arti: 'Sistematis' },
  { huruf: 'O', arti: 'Objektif' },
]

export const MUKADIMAH_RINGKAS =
  'Mahasiswa HMSI diharapkan memiliki sifat RAKUSO agar mampu membawa perubahan positif sebagai mahasiswa, anggota masyarakat, warga negara, dan insan beragama, dengan menjunjung tinggi nilai Tri Dharma Perguruan Tinggi.'

export const TUJUAN_HMSI =
  'Terbinanya mahasiswa akademis yang mampu menciptakan dan mengembangkan teknologi bermanfaat, serta bertanggung jawab atas intelektualitas yang dimiliki dan diridhoi Tuhan Yang Maha Esa.'

// Visi dan misi HMSI, sesuai teks dari pengurus.
export const VISI_HMSI =
  'Terbinanya mahasiswa akademis yang mampu menciptakan dan mengembangkan teknologi bermanfaat, serta bertanggungjawab atas intelektualitas yang dimiliki dan diridhoi Tuhan Yang Maha Esa.'

export const MISI_HMSI: string[] = [
  'Menjadi wadah mahasiswa yang memiliki potensi kreatif dalam bidang IPTEK.',
  'Membina pola pikir mahasiswa yang intelektual dan rasional.',
  'Mengaktualisasikan ilmu dalam menganalisis suatu permasalahan yang ada.',
  'Menciptakan pola pikir mahasiswa yang kritis dalam menyampaikan suatu pandangan.',
]

export const KEANGGOTAAN: { nama: string; siapa: string; hak: string; masa: string }[] = [
  {
    nama: 'Anggota Muda',
    siapa: 'Seluruh mahasiswa Sistem Informasi yang aktif dan terdaftar di Universitas Pamulang.',
    hak: 'Hak bicara dan hak partisipasi.',
    masa: 'Berakhir saat dinyatakan lulus dari Program Studi Sistem Informasi.',
  },
  {
    nama: 'Anggota Biasa',
    siapa: 'Mahasiswa Sistem Informasi yang dinyatakan lulus Latihan Dasar Kepemimpinan Organisasi (LDKO).',
    hak: 'Hak bicara, hak suara, hak partisipasi, dan hak untuk dipilih.',
    masa: 'Sejak lulus LDKO sampai 1 tahun setelah masa studi berakhir.',
  },
  {
    nama: 'Anggota Luar Biasa',
    siapa: 'Alumni HMSI yang telah habis masa keanggotaannya.',
    hak: 'Hak mengajukan saran, usul, dan pertanyaan kepada pengurus secara lisan dan tulisan.',
    masa: 'Mekanisme penetapan diatur dalam ketentuan tersendiri.',
  },
]

export const KEWAJIBAN_ANGGOTA: string[] = [
  'Menjaga nama baik organisasi HMSI.',
  'Menjalankan tujuan HMSI.',
  'Menjunjung tinggi etika, sopan santun, dan moralitas dalam menjalankan aktivitas organisasi.',
  'Tunduk dan patuh pada AD dan ART serta berpartisipasi dalam kegiatan HMSI yang sesuai dengan AD dan ART.',
  'Membayar uang pangkal dan iuran anggota (khusus anggota biasa).',
  'Menghormati simbol dan atribut organisasi.',
]

// ART Pasal 9. Nama jabatan ditulis sesuai ART.
export const KELEMBAGAAN: { nama: string; peran?: string }[] = [
  { nama: 'Dewan Pembina', peran: 'Memberi dukungan moril dan materil serta bimbingan, dan berwenang menegur pengurus yang melanggar (ART Pasal 10).' },
  { nama: 'Dewan Pengawas dan Konsultasi Pengurus (DPKP)', peran: 'Mengawasi kinerja pengurus dalam menjalankan AD/ART dan ketetapan MUBES (ART Pasal 31).' },
  { nama: 'Ketua Umum' },
  { nama: 'Sekretaris Umum' },
  { nama: 'Bendahara Umum' },
  { nama: 'Ketua Bidang' },
  { nama: 'Wakil Sekretaris Bidang' },
  { nama: 'Departemen Bidang' },
]

export const FORUM_RAPAT: { nama: string; fungsi: string; jadwal: string }[] = [
  {
    nama: 'Musyawarah Besar (MUBES)',
    fungsi: 'Forum kekuasaan tertinggi. Meminta laporan pertanggungjawaban pengurus, menetapkan pedoman HMSI, memilih Ketua Umum sekaligus formateur beserta dua mide formateur, dan memilih anggota DPKP.',
    jadwal: 'Satu kali dalam satu periode.',
  },
  {
    nama: 'Rapat Harian',
    fungsi: 'Forum darurat untuk hal yang sangat genting, antara lain rekonstruksi kepengurusan dan pemberhentian Ketua Umum.',
    jadwal: 'Bila diperlukan. Sah bila dihadiri 50% + 1 anggota biasa.',
  },
  {
    nama: 'Rapat Kerja',
    fungsi: 'Merumuskan program kerja setiap bidang untuk satu periode.',
    jadwal: 'Minimal satu kali dalam satu periode.',
  },
  {
    nama: 'Rapat Pleno',
    fungsi: 'Evaluasi satu semester kepengurusan: meninjau program kerja yang sudah dan sedang berjalan.',
    jadwal: 'Minimal satu kali dalam satu periode.',
  },
  {
    nama: 'Rapat Presidium',
    fungsi: 'Koordinasi dan evaluasi bulanan setiap bidang. Pesertanya Ketua Umum, Sekretaris Umum, Bendahara Umum, Ketua Bidang, dan Wakil Sekretaris Bidang.',
    jadwal: 'Minimal satu kali dalam satu bulan.',
  },
]

export const KEPENGURUSAN: string[] = [
  'Masa jabatan pengurus 1 (satu) tahun sejak pelantikan atau serah terima jabatan pengurus demisioner.',
  'Formasi pengurus sekurang-kurangnya Ketua Umum, Sekretaris Umum, Bendahara Umum, bidang-bidang, dan departemen.',
  'Pengurus menyampaikan laporan kerja dan laporan pertanggungjawaban setiap 6 bulan kepada pengurus HMSI, DPKP, dan Ketua Program Studi Sistem Informasi.',
  'Calon Ketua Umum minimal duduk di semester 3 dan maksimal semester 7, pernah menjadi pengurus HMSI, dan lulus LDKO minimal 1 semester sebelumnya.',
  'Pengurus tidak dapat menjabat sebagai personalia untuk periode ketiga kalinya, kecuali Ketua Umum.',
  'Pengurus HMSI yang berada di semester 7 atau lebih dinyatakan demisioner setelah laporan pertanggungjawaban dibahas di MUBES.',
]

export const DPKP_INFO: string[] = [
  'Beranggotakan sekurang-kurangnya 5 orang dengan 1 koordinator yang dipilih dari dan oleh anggota DPKP.',
  'Dipilih dan ditetapkan pada MUBES. Masa jabatan satu periode kepengurusan.',
  'Bersidang sedikitnya 2 kali dalam satu periode, difasilitasi oleh pengurus HMSI.',
  'Bertugas menjaga tegaknya AD/ART, mengawasi pelaksanaannya oleh pengurus, memberi saran dan masukan, melaporkan hasil pengawasan, dan menyiapkan draf materi MUBES.',
]

export const ALUMNI_INFO =
  'Alumni HMSI bernaung dalam Ikatan Keluarga Besar Alumni (IKABA HMSI). HMSI dan alumni memiliki hubungan historis dan aspiratif. Alumni berkewajiban menjaga nama baik HMSI, meneruskan tujuannya, dan membantu HMSI mewujudkannya.'

export const PRINSIP_KEUANGAN: { nama: string; arti: string }[] = [
  { nama: 'Halal', arti: 'Dana tidak diperoleh dengan cara yang bertentangan dengan nilai keagamaan.' },
  { nama: 'Transparan', arti: 'Sumber, besaran, dan penggunaan dana terbuka untuk publik.' },
  { nama: 'Bertanggung jawab', arti: 'Setiap dana dapat dipertanggungjawabkan secara tertulis dan, bila perlu, dengan bukti nyata.' },
  { nama: 'Efektif', arti: 'Dana digunakan untuk mewujudkan tujuan HMSI.' },
  { nama: 'Efisien', arti: 'Dana digunakan tidak melebihi kebutuhan.' },
  { nama: 'Berkesinambungan', arti: 'Upaya memperoleh dan memakai dana tidak merusak sumber pendanaan jangka panjang.' },
]

export const PEMBAGIAN_IURAN = 'Uang pangkal dan iuran anggota dialokasikan 70% untuk kebutuhan pengurus HMSI dan 30% untuk kas HMSI (ART Pasal 35).'
