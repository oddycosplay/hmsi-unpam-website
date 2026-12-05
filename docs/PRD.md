# PRD: Portal HMSI UNPAM

| | |
| --- | --- |
| Produk | Portal web Himpunan Mahasiswa Sistem Informasi (HMSI) Universitas Pamulang |
| Penyusun | Muhammad Oddy Rizky (Sistem Informasi, program MBKM di BRIN) |
| Sumber kebutuhan | Berita Acara Wawancara Analisis Kebutuhan, Rabu 23 September 2026 (narasumber: Pembina HMSI dan Ketua Umum HMSI periode 2026-2027), jawaban HMSI 26 Oktober 2026, arahan penyusun pada prototipe dashboard kepala bidang (28 Oktober 2026), serta naskah AD/ART HMSI dari penyusun (10 November 2026) |
| Status | Draf 5 (diperbarui 10 November 2026: isi AD/ART HMSI dimasukkan ke situs sebagai halaman Dasar organisasi, dan sebutan Wakil Kepala Bidang diganti Wakil Sekretaris Bidang sesuai ART Pasal 9. Sebelumnya, 29 Oktober 2026: struktur kepengurusan HMSI dimasukkan (bagian 4.4), jabatan Wakil Sekretaris Bidang berlaku untuk semua bidang. Sebelumnya, 28 Oktober 2026: panel pewawancara open recruitment ditetapkan, tombol Keluar di semua dashboard) |
| Dokumen terkait | `DESIGN.md`, `MVP.md` |

## 1. Latar belakang

Informasi dan kegiatan HMSI tersebar di beberapa media terpisah. Kegiatan disampaikan lewat grup WhatsApp ke ketua kelas lalu diteruskan ke mahasiswa, dipublikasikan di Instagram dan Threads, dan pendaftaran kegiatan memakai Google Forms (contoh: SASTECH). Koordinasi dengan Program Studi dan Pembina masih manual dan umumnya tatap muka. Pengajuan proposal dan bimbingan dilakukan langsung, dokumen berbentuk cetak, dan rekap dokumentasi kegiatan belum terintegrasi.

Hasilnya, informasi tidak terpusat, program kerja dan progresnya sulit dipantau, riwayat pengajuan tidak tercatat, dan berita acara (yang saat ini mengacu pada LPJ) sulit ditelusuri kembali.

## 2. Masalah yang diselesaikan

1. Mahasiswa tidak punya satu tempat resmi untuk membaca berita, agenda, dan pendaftaran kegiatan HMSI.
2. Program Studi sulit memantau program kerja dan perkembangan kegiatan satu periode.
3. Pengajuan proposal tidak punya alur dan riwayat yang terdokumentasi, serta bergantung pada pertemuan langsung dan kertas.
4. Berita acara, dokumentasi, dan luaran kegiatan (artikel, opini, prestasi, karya, publikasi) tidak terhimpun dan tidak mudah dicari.
5. Belum ada pembagian hak akses yang jelas untuk siapa boleh mengajukan, memeriksa, dan menyetujui.
6. Foto, video, dan materi desain kegiatan tersebar di galeri pribadi pengurus dan tidak diseragamkan, sehingga dokumentasi tiap kegiatan sulit dikumpulkan dan dipakai ulang untuk website dan social media.

## 3. Tujuan dan ruang lingkup

### Tujuan

- G1. Menjadi media informasi terpusat HMSI untuk publik (mahasiswa).
- G2. Memindahkan pengajuan dan pemeriksaan proposal ke alur digital dengan riwayat lengkap, termasuk putaran revisi.
- G3. Menyimpan berita acara dan dokumentasi per kegiatan dan per periode kepengurusan, siap ditelusuri.
- G4. Memberi Program Studi pemantauan program kerja tanpa harus bertemu langsung.
- G5. Membatasi akses menurut peran.
- G6. Membuat website Himpunan Mahasiswa Sistem Informasi: satu alamat resmi yang memuat berita, agenda, profil, mitra, galeri, dan kewirausahaan HMSI.
- G7. Mempermudah himpunan memakai sistem CMS (content management system): pengurus menambah, mengubah, menyembunyikan, dan menerbitkan isi website sendiri lewat halaman kelola, tanpa mengubah kode dan tanpa menunggu pengembang.
- G8. Memberi setiap Kepala Bidang satu dashboard sendiri yang memuat menu sesuai tugas bidangnya.
- G9. Menjamin dokumentasi setiap kegiatan terkumpul rapi dalam satu folder per kegiatan dan sudah divalidasi HUMINKOM sebelum masuk arsip dan pustaka aset.

### Ruang lingkup (rilis awal)

#### Dalam cakupan

1. **Situs publik.** Berita, agenda dan pendaftaran kegiatan, pengumuman, profil dan struktur, sponsor dan partnership (termasuk formulir ajuan kerja sama), kewirausahaan, tahapan pemilihan Ketua Umum, galeri, prestasi, publikasi mahasiswa, transparansi penggalangan dana, Bilik Aspirasi Mahasiswa (BILAS), open recruitment, program kerja, dan pencarian.
2. **CMS.** Halaman kelola untuk semua konten di atas, dengan hak kelola menurut bidang dan jabatan pengurus (bagian 4.3 dan 6.5), termasuk konten social media, aset media, dan dokumentasi kegiatan yang dikelola HUMINKOM.
3. **Alur internal.** Pengajuan dan pemeriksaan proposal berjenjang, lembar pengesahan cetak, perencanaan program kerja, berita acara, arsip dokumen, notulensi, dan pemantauan oleh Prodi.
4. **Akun dan hak akses.** Pendaftaran akun, persetujuan Admin, dan lima peran: publik, Pengurus (dengan jabatan Sekretaris Umum, Bendahara, Ketua Umum), Pembina, Kaprodi, dan Admin (bagian 4).
5. **Platform.** Web berbahasa Indonesia. Situs publik responsif di ponsel dan desktop, dashboard khusus desktop.
6. **Dashboard kepala bidang.** Satu dashboard untuk tiap bidang (PA, PAO, HUMINKOM, KWH, Minat dan Bakat, BPH) dengan halaman terpisah untuk tiap menu di sidebar (CMS-12). Saat ini baru berupa prototipe desain.

#### Di luar cakupan (rilis awal)

- Aplikasi mobile native. Dashboard khusus desktop.
- Penyelenggaraan perlombaan atau sistem e-voting. Bagian pemilihan Ketua Umum hanya menyampaikan informasi dan tahapan.
- Sistem akuntansi. Bendahara hanya memeriksa informasi anggaran pada kegiatan.
- Integrasi dengan sistem akademik UNPAM.
- Gerbang pembayaran otomatis dan pemesanan produk di portal. Kewirausahaan memakai tautan pemesanan luar. Biaya kegiatan, tanda lunas manual oleh Bendahara, dan pencatatan keuangan kegiatan tetap dipakai.
- Belum dimasukkan: unggah bukti pengeluaran dan laporan PDF pada transparansi dana, penyaring arsip per periode, dan pilihan berhenti berlangganan email.
- Pengiriman otomatis konten ke Instagram, TikTok, dan YouTube. Konten social media hanya dijadwalkan dan dicatat di portal (CMS-9).

## 4. Pengguna dan hak akses

### 4.1 Target pengguna

Ada dua kelompok pengguna utama: **pengurus HMSI** sebagai pengelola isi website dan pengusul proposal, dan **mahasiswa Sistem Informasi** sebagai pembaca. Pihak lain memakai portal untuk memeriksa, memantau, atau mengelola akun.

| Kelompok | Siapa | Memakai portal untuk | Dasar |
| --- | --- | --- | --- |
| Pembaca publik | Mahasiswa Sistem Informasi, tanpa login | Membaca berita, agenda, pengumuman; mendaftar kegiatan; mengirim aspirasi; mendaftar open recruitment dan mengecek statusnya | Wawancara menggambarkan kondisi sekarang (informasi lewat ketua kelas, Instagram, Google Forms). Mahasiswa sendiri belum diwawancarai |
| Calon mitra | Sponsor atau pihak luar | Melihat mitra dan bentuk kerja sama, mengirim ajuan lewat formulir | Wawancara (fitur sponsor dan partnership, skor 5) |
| Pengelola konten dan pengusul | Anggota, Kepala Bidang (PA, PAO, HUMINKOM, KWH, Minat Bakat), BPH | Mengelola konten website, mengajukan proposal, merencanakan program kerja, mengisi berita acara, mengirim folder dokumentasi kegiatan | Wawancara (hak akses dan alur proposal) |
| Pemeriksa internal | Pengurus berjabatan Sekretaris Umum, Bendahara, Ketua Umum | Memeriksa proposal sesuai giliran | Wawancara menyebut Sekum dan Ketua Umum. Bendahara dan urutan tahap adalah usulan |
| Panel pewawancara open recruitment | Ketua Umum, Sekretaris Umum, Bendahara Umum, Kepala Bidang PAO, dan Wakil Sekretaris Bidang PAO | Mewawancarai peserta open recruitment dan pemilihan Ketua Umum, lalu menerima atau menolak peserta | Jawaban penyusun, 28 Oktober 2026 |
| Pembina | Pembina HMSI | Memeriksa, memberi catatan, menyetujui, atau menolak proposal yang tidak sesuai (ditolak = direvisi dan diajukan ulang), memantau | Wawancara dan jawaban HMSI, 26 Oktober 2026 |
| Program Studi | Kaprodi | Punya akun. Tahap akhir proposal: memvalidasi proposal yang sudah disetujui Pembina dan mengoreksinya agar tidak ada yang terlewat atau salah. Juga memantau program kerja dan berita acara, dan menerima laporan lewat sistem | Jawaban HMSI, 26 Oktober 2026 |
| Admin | Kepala Bidang HUMINKOM | Menyetujui atau menolak akun, menetapkan peran, jabatan, dan bidang | Jawaban HMSI, 26 Oktober 2026 |

### 4.2 Peran dan pemetaan ke implementasi

Wawancara menyebut tujuh jenis pengguna. Tabel berikut memetakannya, sekaligus menandai perbedaan dengan implementasi saat ini.

| Pengguna (hasil wawancara) | Tanggung jawab | Di implementasi sekarang |
| --- | --- | --- |
| Mahasiswa (publik) | Membaca informasi, mendaftar kegiatan | Tanpa login |
| Anggota / Bidang | Mengajukan program kerja dan proposal, memperbaiki revisi | Peran `pengurus` |
| Kepala Bidang | Mengelola pengajuan bidangnya, tiap bidang punya akun | Peran `pengurus` |
| Wakil Sekretaris Bidang (semua bidang) | Mendampingi Kepala Bidang; Wakil Sekretaris Bidang PAO ikut mewawancarai peserta open recruitment | Belum ada jabatan khusus; saat ini hanya peran `pengurus` dengan bidangnya. Bagan struktur 2025-2026 menunjukkan semua bidang punya wakil, jadi jabatan ini sebaiknya umum. Hak aksesnya dibanding Kepala Bidang belum ditetapkan (bagian 4.4, no. 18) |
| BPH | Mengelola dan mengajukan kegiatan sesuai kewenangan | Peran `pengurus` |
| Sekretaris Umum | Memeriksa pengajuan dan kelengkapan administrasi; ikut mewawancarai | Jabatan `sekum` pada peran `pengurus` |
| Bendahara | Memeriksa informasi anggaran dan keuangan kegiatan; ikut mewawancarai | Jabatan `bendahara` pada peran `pengurus` |
| Ketua Umum | Memeriksa dan menyetujui kegiatan yang sudah diperiksa; ikut mewawancarai | Jabatan `ketum` pada peran `pengurus` |
| Pembina | Memeriksa, memberi catatan, dan menyetujui | Peran `pembina` |
| Kaprodi | Validasi akhir proposal setelah Pembina menyetujui (koreksi agar tidak ada kelolosan atau kesalahan); memantau program kerja dan berita acara; menerima laporan lewat sistem | Peran `kaprodi` (validasi akhir, pemantauan, dan laporan berkala sudah dibangun) |
| Admin | Menyetujui akun yang mendaftar. Dipegang Kepala Bidang HUMINKOM | Peran `admin` |

Catatan: Kaprodi dan Admin tidak ada di tabel hak akses wawancara. HMSI kemudian menjawab bahwa Admin portal adalah Kepala Bidang HUMINKOM (pemegang hak akses penuh), dan Kaprodi punya akun serta menjadi tahap akhir: memvalidasi proposal yang sudah disetujui Pembina. Portal sudah punya tahap validasi akhir Kaprodi (PRO-11) beserta pemantauan baca saja; laporan berkala sudah tersedia (PRO-14).

### 4.3 Hak akses per fitur

Hak kelola konten ditentukan oleh **bidang** akun, dan keuangan kegiatan oleh **jabatan** Bendahara. Dibaca dari pemeriksaan di server (`server/src/akses.js` dan `server/src/routes`), keadaan 26 Oktober 2026. Hak diperiksa di server, bukan hanya disembunyikan di tampilan. Baris yang bertanda *(prototipe)* baru ada di desain dan belum di kode.

Tugas bidang menurut HMSI:

| Bidang | Tugas | Diterapkan di portal |
| --- | --- | --- |
| PA (Pengembang Akademik) | Satu-satunya bidang yang boleh membuat dan mengajukan proposal workshop dan seminar | Sudah: proposal berjenis workshop atau seminar hanya diterima dari akun bidang PA, diperiksa di server (PRO-13) |
| PAO (Pengembang Aparatur Organisasi) | Mengurus open recruitment dan pemilihan calon Ketua Umum. Alur tahapnya: pengumuman dan prasyarat, formulir lewat Google Drive, unggah berkas (CV, portofolio, nilai SKS), wawancara oleh panel pewawancara, lalu pengumuman peserta dan lanjut ke LDKO (PUB-16). Kepala Bidang dan Wakil Sekretaris Bidang PAO ikut dalam panel wawancara | Open recruitment dan tahapan pemilihan sudah dibangun; alur berkas dan wawancara baru di prototipe |
| HUMINKOM (Humas, Informasi, dan Komunikasi) | Konten website, konten social media, aset media dan dokumentasi kegiatan (termasuk memvalidasi folder dokumentasi dari semua bidang), kerja sama mitra (sesama hima dan eksternal), penggalangan dana, BILAS, dan memvalidasi perubahan produk dari KWH | Konten website, mitra, dana, BILAS, dan validasi produk sudah dibangun; konten social media, aset media, dan dokumentasi baru di prototipe |
| KWH (Kewirausahaan) | Menambah produk penjualan HMSI. Mengubah atau menghapus produk harus lewat validasi HUMINKOM | Sudah |
| Minat dan Bakat | Mengajukan kegiatan bakat mahasiswa (futsal, badminton, dance, dan lainnya) lewat proposal kegiatan; mahasiswa yang ikut kegiatan itu menjadi data bakat | Sudah: proposal kegiatan, label bakat pada agenda, dan halaman Data bakat (PRO-12) |
| BPH (Badan Pengurus Harian) | Mengawasi para pengurus dengan melihat program kerja semua bidang. Ketua Umum, Sekretaris Umum, dan Bendahara Umum dari BPH ikut dalam panel wawancara peserta open recruitment | Pantau program kerja sudah dibangun; peran wawancara baru di prototipe |

Keterangan: **B** baca, **I** isi atau kirim, **K** kelola (tambah, ubah, hapus), **–** tidak ada akses. "Pengurus" di tabel berarti peran Pengurus dengan syarat yang tertulis.

| Fitur | Publik | Pengurus | Pembina | Kaprodi | Admin |
| --- | --- | --- | --- | --- | --- |
| Membaca situs publik dan pencarian (yang terbit) | B | B | B | B | B |
| Daftar kegiatan, kirim aspirasi, daftar open recruitment dan cek status, ajukan kerja sama (tanpa login, dibatasi laju) | I | I | I | I | I |
| **CMS:** berita, agenda, pengumuman, profil dan struktur, galeri, prestasi, publikasi | – | K (bidang HUMINKOM) | – | – | – |
| **CMS:** mitra dan ajuan kerja sama, penggalangan dana, tanggapan BILAS | – | K (bidang HUMINKOM) | – | – | – |
| **CMS:** peserta kegiatan (absensi, unduh CSV, hapus) | – | K (bidang HUMINKOM) | – | – | – |
| **CMS:** konten social media: jadwal, draf, dan catatan postingan *(prototipe)* | – | K (bidang HUMINKOM) | – | – | – |
| **CMS:** pustaka aset media: unggah, kurasi, atur hak akses, arsipkan *(prototipe)* | – | K (bidang HUMINKOM); I (bidang lain: unggah ke kurasi dan minta aset) | – | – | – |
| **CMS:** dokumentasi kegiatan: kirim folder per kegiatan *(prototipe)* | – | I (bidang pengaju: PA, PAO, Minat dan Bakat, KWH, HUMINKOM); B (BPH) | – | – | – |
| **CMS:** dokumentasi kegiatan: validasi folder (setujui, minta revisi, tolak) *(prototipe)* | – | K (bidang HUMINKOM) | – | – | – |
| **CMS:** produk penjualan HMSI (kewirausahaan), tambah | – | I (bidang KWH); K (bidang HUMINKOM) | – | – | – |
| **CMS:** produk penjualan HMSI, ubah atau hapus | – | K (bidang HUMINKOM); KWH hanya mengajukan permintaan yang divalidasi HUMINKOM | – | – | – |
| **CMS:** open recruitment (tahap, bidang, seleksi pendaftar) dan tahapan pemilihan Ketua Umum | – | K (bidang PAO) | – | – | – |
| Periksa berkas pendaftar open recruitment dan pemilihan: terima, tolak, minta revisi *(prototipe)* | – | K (bidang PAO); Admin juga dapat memeriksa | – | – | K |
| Wawancara open recruitment dan pemilihan: terima atau tolak peserta *(prototipe)* | – | K (panel pewawancara: Ketua Umum, Sekum, Bendahara, Kepala Bidang PAO, Wakil Sekretaris Bidang PAO) | – | – | – |
| Tanda lunas pendaftaran kegiatan | – | K (jabatan Bendahara) | – | – | – |
| Daftar peserta kegiatan berbayar | – | B (jabatan Bendahara) | – | – | – |
| Catat pengeluaran kegiatan, rekap pemasukan dan pengeluaran | – | K (jabatan Bendahara) | – | – | – |
| Daftar akun | I | – | – | – | – |
| Setujui atau tolak akun, tetapkan peran, jabatan, dan bidang | – | – | – | – | K |
| Keluar dari akun (akhiri sesi) | – | I | I | I | I |
| Buat, ubah, kirim, dan ajukan ulang proposal | – | I (milik sendiri; jenis workshop atau seminar hanya bidang PA, kegiatan lain semua bidang) | – | – | – |
| Lihat proposal dan berkasnya | – | B (milik sendiri dan bidangnya) | B (semua) | B (semua) | – |
| Memutuskan proposal | – | Sekum, Bendahara, Ketua Umum sesuai jabatan: setujui atau kembalikan dengan catatan. Tidak untuk proposal sendiri | Setujui (diteruskan ke Kaprodi) atau kembalikan dengan catatan | Tahap akhir: validasi, kembalikan, atau tolak permanen | – |
| Lembar pengesahan (setelah disetujui) | – | B (proposal yang bisa dilihat) | B | B | – |
| Data bakat mahasiswa: beri label bakat pada kegiatan, lihat daftar mahasiswa, unduh CSV | – | K (bidang Minat dan Bakat); label juga bisa diisi HUMINKOM lewat formulir agenda | – | – | – |
| Rencana program kerja per bidang | – | K | – | – | – |
| Pantau program kerja (status rinci dan draf) | – | B | B | B | – |
| Berita acara: isi | – | I | – | – | – |
| Berita acara: lihat arsip | – | B (milik sendiri dan bidangnya) | B (semua) | B (semua) | – |
| Pemantauan ringkasan proposal dan berita acara | – | – | B | B | – |
| Arsip dokumen: unggah | – | I (hapus hanya oleh pengunggah) | – | – | – |
| Arsip dokumen: lihat | – | B (miliknya, berakses pengurus, atau kegiatan bidangnya) | B (semua) | B (semua) | – |
| Notulensi: tulis | – | K (hapus hanya oleh penulis) | – | – | – |
| Notulensi: baca | – | B (yang final, atau miliknya) | B (yang final) | B (yang final) | – |

Cara bidang dikenali:

1. Admin menetapkan bidang saat menyetujui akun, dan formulir daftar memakai pilihan bidang baku.
2. Teks bidang lama dipetakan otomatis (HUMINKOM atau Humas, PAO atau Aparatur, KWH atau Kewirausahaan, Minat atau Bakat, BPH, PA atau Akademik).
3. Akun pengurus dengan bidang yang tidak dikenali tidak punya hak kelola konten sampai Admin menetapkan bidangnya.

### 4.4 Struktur organisasi HMSI

Sumber: bagan struktur kepengurusan HMSI periode 2025-2026 dari penyusun (29 Oktober 2026). Nama pemegang jabatan sengaja tidak dicantumkan karena berganti tiap periode. Bagan ini bukan hasil wawancara. Periode 2025-2026 dipakai sebagai acuan struktur dokumen ini (keputusan penyusun, 29 Oktober 2026).

Sumber tambahan: Anggaran Dasar dan Anggaran Rumah Tangga (AD/ART) HMSI Universitas Pamulang, naskah dari penyusun (10 November 2026). Pengesahan terakhir yang tercatat adalah 11 Januari 2025 (pembaruan ke-4, AD Pasal 20), walau judul naskah bertuliskan "Tahun 2024". Hal yang diambil dari AD/ART:

1. ART Pasal 9 menyebut kelembagaan: Dewan Pembina, Dewan Pengawas dan Konsultasi Pengurus (DPKP), Ketua Umum, Sekretaris Umum, Bendahara Umum, Ketua Bidang, **Wakil Sekretaris Bidang**, dan Departemen Bidang. Karena itu jabatan wakil di tiap bidang disebut Wakil Sekretaris Bidang di seluruh dokumen dan situs (keputusan penyusun, 10 November 2026). Wakil Sekretaris Bidang juga termasuk peserta Rapat Presidium (ART Pasal 26).
2. ART memakai istilah Dewan Pembina. Pembimbing Organisasi di bagan tetap dianggap sama dengan Pembina.
3. ART Pasal 31 dan 32 menyebut DPKP mengawasi kinerja pengurus HMSI secara umum, sedangkan keterangan penyusun menyebut DPKP mengawasi BPH. Perbedaan ini belum diselesaikan (pertanyaan terbuka no. 17).
4. Masa jabatan pengurus satu tahun, MUBES sebagai kekuasaan tertinggi, dan lima forum rapat (MUBES, Rapat Harian, Rapat Kerja, Rapat Pleno, Rapat Presidium) tercantum di situs pada halaman Dasar organisasi (PUB-3).

| Tingkat | Jabatan | Keterangan |
| --- | --- | --- |
| Pimpinan | Ketua Umum | Memimpin semua pengurus (garis instruksi). Garis koordinasi ke Pembimbing Organisasi. DPKP mengawasi BPH |
| BPH | Sekretaris Umum, Bendahara Umum | Di bawah Ketua Umum; garis koordinasi ke semua bidang |
| Bidang | Kepala Bidang PAO, PA, HUMINKOM, MB (Minat dan Bakat), KWH | Lima bidang. Tiap bidang punya satu Wakil Sekretaris Bidang |
| Wakil | Wakil Sekretaris Bidang di tiap bidang | Mendampingi Kepala Bidang. Wakil Sekretaris Bidang PAO ikut panel pewawancara (bagian 4.1) |
| Departemen | Di bawah tiap bidang, masing-masing punya anggota | Lihat tabel berikut |

| Bidang | Departemen |
| --- | --- |
| PAO | Kaderisasi, Aparatur, SDM |
| PA | Riset dan Teknologi, Kajian dan Advokasi, Kemahasiswaan |
| HUMINKOM | Inkom, Humas, Eksjar |
| MB (Minat dan Bakat) | Kerohanian, Olahraga, Kesenian |
| KWH | Manajemen Produk, Marketing |

Dampak pada portal:

1. **Wakil Sekretaris Bidang** ada di semua bidang, bukan hanya PAO. Jabatan ini perlu ditambahkan di samping jabatan Sekum, Bendahara, dan Ketua Umum (AKN-7, pertanyaan terbuka no. 18).
2. **Departemen** belum dimodelkan. Akun hanya mengenal bidang. Pilihan ringan: departemen hanya keterangan pada profil pengurus (struktur di halaman Profil dan Struktur, PUB-3); pilihan berat: departemen menjadi unit dengan hak akses sendiri.
3. **Pembimbing Organisasi** dianggap sama dengan Pembina. **DPKP** adalah pengawas BPH (keterangan penyusun, 29 Oktober 2026); belum ada fitur pengawasan di portal (pertanyaan terbuka no. 17).
4. **Periode.** Struktur 2025-2026 dipilih sebagai acuan, walau Ketua Umum yang diwawancarai periode 2026-2027. Struktur halaman Profil dan Struktur harus bisa diganti per periode tanpa mengubah kode.

## 5. Alur utama

**Pengajuan proposal** (dari wawancara):
Anggota/Kepala Bidang mengunggah proposal, lalu Pembina memeriksa. Proposal disetujui atau dikembalikan untuk revisi. Setelah diperbaiki, proposal diajukan kembali dan diperiksa ulang sampai sesuai. Pembina memberi persetujuan, lalu HMSI mencetak dokumen pengesahan. Setiap tahap tersimpan di riwayat.

Aturan: pengajuan paling lambat satu bulan sebelum kegiatan dilaksanakan.

**Status proposal:** Draf, Menunggu pemeriksaan, Perlu revisi, Disetujui.

**Berita acara:** setelah kegiatan selesai, pengurus melengkapi berita acara (waktu pelaksanaan, penanggung jawab, bidang, total biaya, jenis luaran, ringkasan, tautan luaran, dokumentasi, notulensi atau LPJ), lalu masuk arsip yang bisa dicari menurut kegiatan, bidang, dan periode.

**Dokumentasi kegiatan** (arahan penyusun, 28 Oktober 2026): setiap bidang yang mengajukan kegiatan wajib mengirim dokumentasi tiap kegiatan dalam satu folder (nama folder `[Bidang]_[Kegiatan]_[Tanggal]`, berisi foto, video bila ada, daftar hadir, dan berita acara). HUMINKOM memvalidasi folder dengan daftar periksa: setujui, minta revisi dengan catatan, atau tolak. Folder yang disetujui masuk pustaka aset dan arsip; folder yang diminta revisi dikirim ulang oleh bidang pengaju. Status folder: Belum dikirim, Menunggu validasi, Perlu revisi, Disetujui. Usulan penyusun, belum dikonfirmasi HMSI: kegiatan baru dianggap selesai setelah foldernya disetujui.

**Open recruitment dan pemilihan Ketua Umum** (arahan penyusun, 28 Oktober 2026): kedua proses mengikuti urutan yang sama. (1) Pengumuman pendaftaran dan prasyarat. (2) Pendaftar mengisi formulir lewat Google Drive. (3) Pendaftar mengunggah berkas: CV, portofolio, dan nilai SKS. (4) Kepala Bidang PAO dan Admin memeriksa berkas, lalu menerima, menolak, atau meminta revisi. (5) Wawancara peserta oleh panel pewawancara: Ketua Umum, Sekretaris Umum, Bendahara Umum, Kepala Bidang PAO, dan Wakil Sekretaris Bidang PAO; panel menerima atau menolak peserta. (6) Pengumuman peserta dan lanjut ke tahap LDKO. Status pendaftar: Menunggu berkas, Perlu revisi, Diterima ke wawancara, Lulus, Tidak lulus.

**Akun:** pendaftar mengisi data dan mengajukan peran, memverifikasi email, lalu Admin menyetujui atau menolak (dengan alasan). Hanya akun yang disetujui bisa masuk. Setiap pengguna yang sedang masuk dapat keluar kapan saja lewat tombol Keluar di sidebar dashboard; sesi berakhir dan pengguna kembali ke layar Masuk.

## 6. Kebutuhan fungsional

Prioritas diturunkan dari skor urgensi 1 sampai 5 pada wawancara (P0 = skor 5, P1 = skor 4, P2 = skor 3) dan dari alur proposal yang ditegaskan di hasil wawancara.

### 6.1 Situs publik

| ID | Kebutuhan | Skor | Prioritas |
| --- | --- | --- | --- |
| PUB-1 | Berita HMSI: daftar dan halaman baca, dikelola pengurus | 5 | P0 |
| PUB-2 | Agenda kegiatan: jadwal terstruktur per tanggal | 5 | P0 |
| PUB-3 | Profil dan struktur HMSI: visi, misi, sejarah, filosofi logo, struktur pengurus. Sudah dibangun, menunggu teks resmi dan foto. Isi AD/ART sudah masuk (10 November 2026): halaman /profil/ad-art merangkum identitas, mukadimah (RAKUSO), tujuan dan misi, keanggotaan, kelembagaan, forum rapat, kepengurusan, DPKP, alumni, dan keuangan; tonggak sejarah dari AD tampil di halaman Sejarah dan tujuan serta misi menurut AD di halaman Visi dan misi. Isinya data tetap di kode, bukan database, karena berlaku untuk semua periode | 5 | P0 |
| PUB-4 | Sponsor dan partnership: mitra, bentuk kerja sama, ajuan kerja sama lewat formulir. Sudah dibangun | 5 | P0 |
| PUB-5 | Kewirausahaan HMSI: informasi kegiatan dan produk. Sudah dibangun, tanpa pemesanan di portal (tautan pesan luar) | 5 | P0 |
| PUB-6 | Pemilihan calon Ketua Umum: tahapan dan informasi. Sudah dibangun, menunggu jadwal resmi | 5 | P0 |
| PUB-7 | Pencarian informasi (berita, kegiatan, dokumen). Berita dan kegiatan sudah dibangun; pencarian dokumen menunggu arsip dokumen | 4 | P1 |
| PUB-8 | Galeri dokumentasi kegiatan. Sudah dibangun: album, unggah foto, lightbox. Rencana: album galeri bersumber dari folder dokumentasi yang sudah divalidasi HUMINKOM (CMS-10) | 4 | P1 |
| PUB-9 | Bilik Aspirasi Mahasiswa (BILAS). Sudah dibangun: anonim bawaan, ditanggapi pengurus, hanya yang ditanggapi tampil | 4 | P1 |
| PUB-10 | Pendaftaran kegiatan (seminar, workshop) menggantikan Google Forms. Sudah dibangun: nama, NIM, email, kuota opsional, absensi kehadiran, email konfirmasi bila SMTP aktif, biaya dan info rekening per kegiatan dengan tanda lunas manual yang hanya bisa diberikan oleh jabatan Bendahara | disebut di hasil wawancara | P1 |
| PUB-11 | Open Recruitment: tahapan, bidang, syarat, formulir pendaftaran di portal, seleksi (berkas, wawancara, keputusan), cek status oleh pendaftar, dan pengumuman hasil. Sudah dibangun. Alur terbaru dengan unggah berkas dan panel wawancara dirinci di PUB-16 | 3 | P2 |
| PUB-12 | Prestasi, filosofi logo dan maskot, transparansi penggalangan dana. Prestasi sudah dibangun | disebut di hasil wawancara | P2 |
| PUB-14 | Transparansi penggalangan dana: kampanye, pemasukan, penggunaan dana, saldo, nama penyumbang hanya bila diizinkan. Sudah dibangun | disebut di hasil wawancara | P2 |
| PUB-15 | Publikasi mahasiswa: daftar jurnal, prosiding, artikel, karya tulis, dan laporan penelitian dengan penulis, tahun, abstrak, kata kunci, dan tautan ke sumber luar (tanpa menyimpan berkas). Halaman /publikasi dengan pencarian dan saringan jenis serta tahun; kelola oleh pengurus (draf atau tampil). Wawancara menyebut "tautan atau dokumen": keduanya didukung (tautan luar, dan unggah PDF atau DOCX maksimal 10 MB yang bisa diunduh publik). Berita acara dengan luaran publikasi atau karya bisa dihubungkan ke publikasi, dan kartu publikasi menyebut kegiatan asalnya. Sudah dibangun | disebut di hasil wawancara (daftar kebutuhan: Publikasi Artikel dan Jurnal) | P2 |
| PUB-13 | Pengumuman: pemberitahuan singkat dengan penanda penting dan masa tampil. Halaman /pengumuman, banner beranda dinamis (menggantikan teks tetap), kelola oleh pengurus. Sudah dibangun | disebut di hasil wawancara | P1 |
| PUB-16 | Alur seleksi open recruitment dan pemilihan Ketua Umum (bagian 5): linimasa tahap, formulir pendaftaran lewat Google Drive, unggah berkas (CV, portofolio, nilai SKS), pemeriksaan berkas oleh PAO dan Admin (terima, tolak, minta revisi), wawancara oleh panel pewawancara (Ketua Umum, Sekum, Bendahara Umum, Kepala Bidang PAO, Wakil Sekretaris Bidang PAO) yang menerima atau menolak peserta, serta pengumuman peserta dan lanjut ke LDKO. Pendaftar melihat status dan catatan revisinya. Pemilihan Ketua Umum memakai alur yang sama. Hanya anggota panel yang dapat memberi keputusan wawancara. Tahap kode untuk unggah berkas dan wawancara masih prototipe (di PUB-11 unggah berkas tercatat "belum") | arahan penyusun | P1 |

### 6.2 Akun dan akses

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| AKN-1 | Daftar akun dengan pengajuan peran, validasi di server | P0 |
| AKN-2 | Masuk dan keluar dengan sesi aman. Tombol Keluar tersedia di sidebar semua dashboard (Admin, Pengurus, Kepala Bidang, Pembina, Kaprodi); keluar mengakhiri sesi di server lalu mengarahkan ke layar Masuk. Tombol sudah digambar di prototipe; di kode, keluar sudah ada di sisi server dan tombolnya perlu diperiksa ada di setiap dashboard | P0 |
| AKN-3 | Lupa dan atur ulang kata sandi lewat tautan sekali pakai berbatas waktu | P0 |
| AKN-4 | Admin menyetujui atau menolak akun dan menetapkan peran | P0 |
| AKN-5 | Pembatasan halaman dan API menurut peran | P0 |
| AKN-6 | Verifikasi email | P1 |
| AKN-7 | Pemeriksaan proposal berjenjang: Sekretaris Umum, Bendahara (anggaran), Ketua Umum, Pembina, lalu validasi akhir Kaprodi (PRO-11). Tanpa akun Kaprodi aktif, persetujuan Pembina menjadi akhir. Sekum, Bendahara, dan Ketua Umum dimodelkan sebagai jabatan pada peran Pengurus yang diberikan admin saat menyetujui akun. Tahap tanpa pemegang jabatan atau yang dipegang pengusul sendiri dilewati; pengembalian di tahap mana pun kembali ke tahap yang sama setelah diajukan ulang. Pemeriksa berikutnya dan pengusul diberi tahu lewat email, dan lama menunggu tampil di antrean. Tidak ada batas waktu pemeriksaan, sehingga pengingat email tersedia tetapi mati bawaan. Sudah dibangun | P2 |

### 6.3 Proposal dan program kerja

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| PRO-1 | Pengusul mengisi data kegiatan dan mengunggah berkas (PDF atau DOCX), lalu kirim ke Pembina | P0 |
| PRO-2 | Pembina melihat antrean, pratinjau dokumen, menulis catatan, menyetujui, atau menolak proposal yang tidak sesuai (penolakan berarti dikembalikan untuk revisi lalu diajukan ulang) | P0 |
| PRO-3 | Pengusul melihat catatan revisi, mengganti berkas, mengajukan kembali | P0 |
| PRO-4 | Riwayat setiap tahap (siapa, kapan, apa) | P0 |
| PRO-5 | Validasi tanggal: pengajuan paling lambat satu bulan sebelum kegiatan | P0 |
| PRO-6 | Dokumen pengesahan siap cetak setelah disetujui | P0 |
| PRO-7 | Kegiatan yang disetujui masuk daftar program kerja dengan jadwal dan status. Sudah dibangun di tampilan pemantauan | P1 |
| PRO-8 | Kaprodi memantau program kerja dan proposal (baca saja). Sudah dibangun | P1 |
| PRO-11 | Validasi akhir Kaprodi: setelah Pembina menyetujui, proposal masuk antrean Kaprodi, yang memeriksa ulang agar tidak ada kelolosan atau kesalahan. Kaprodi dapat memvalidasi, mengembalikan ke pengusul untuk diperbaiki lalu diajukan ulang, atau menolak proposal yang tidak sesuai (penolakan permanen). Pengesahan siap cetak (PRO-6) baru tersedia setelah validasi. Proposal yang dikembalikan Kaprodi, setelah diperbaiki, langsung kembali ke Kaprodi. Tanpa akun Kaprodi aktif, tahap ini dilewati dan persetujuan Pembina menjadi akhir. Sudah dibangun; proposal yang sudah disetujui Pembina sebelum tahap ini ada tetap berstatus disetujui | P1 |
| PRO-12 | Data bakat mahasiswa: kegiatan agenda diberi label bakat (futsal, badminton, dance, dan lainnya); mahasiswa yang mendaftar ke kegiatan berlabel itu menjadi data bakat. Halaman Data bakat menampilkan daftar bakat dengan jumlah kegiatan dan mahasiswa unik (menurut NIM, huruf besar kecil label tidak dibedakan), daftar nama, NIM, email, dan kegiatan per bakat, serta unduh CSV. Hanya bidang Minat dan Bakat yang melihat daftar ini (memuat NIM dan email); label bisa diisi bidang Minat dan Bakat atau HUMINKOM. Sudah dibangun; siapa lagi yang boleh melihat belum dinyatakan | P2 |
| PRO-13 | Proposal workshop dan seminar hanya bisa dibuat dan diajukan oleh pengurus bidang PA. Formulir memiliki dua jenis: workshop atau seminar, dan kegiatan lain (semua bidang). Bidang diperiksa dari akun, bukan dari isian formulir. Proposal lama dianggap kegiatan lain. Sudah dibangun | P1 |
| PRO-9 | Perencanaan program kerja per periode (Juli sampai Juni) dan bidang: pengurus merencanakan proker bidangnya, boleh dihubungkan ke proposal sehingga status mengikuti proposal (direncanakan, dipersiapkan, terjadwal, terlaksana, dibatalkan). Halaman publik /program-kerja menampilkan yang berstatus tampil dengan status ringkas; Pembina dan Kaprodi melihat status rinci dan draf (baca saja). Sudah dibangun | P0 (nilai 5 wawancara) |
| PRO-10 | Kaprodi atau Pembina mengunggah template dokumen pengesahan (nomor surat, tanda tangan, kop; PDF atau DOCX, maksimal 10 MB); pengurus, Pembina, dan Kaprodi mengunduhnya. Sudah dibangun | P2 |
| PRO-14 | Laporan berkala untuk Kaprodi dan Pembina: ringkasan proposal (menunggu, revisi, disetujui, ditolak), kegiatan terlaksana dan terjadwal, berita acara lengkap, total biaya, luaran, dan rincian per bidang, per periode kepengurusan (Juli sampai Juni) atau per bulan, dapat dicetak. Dihitung langsung dari data portal dan dibuka lewat sistem; belum ada pengiriman otomatis lewat email. Bentuk laporan adalah rancangan penyusun karena wawancara tidak merincinya. Sudah dibangun | P1 |
| PRO-15 | Arsip publik: mahasiswa umum membuka /arsip tanpa login untuk melihat kegiatan yang berita acaranya sudah lengkap, dengan pencarian dan saringan bidang. Hanya nama kegiatan, bidang, tanggal, jumlah peserta, ringkasan, dan luaran yang tampil; penanggung jawab, biaya, catatan internal, dan berkas proposal tidak. Sudah dibangun | P2 |

### 6.4 Berita acara dan arsip

| ID | Kebutuhan | Skor | Prioritas |
| --- | --- | --- | --- |
| BA-1 | Formulir berita acara terhubung ke data kegiatan. Sudah dibangun | 4 | P1 |
| BA-2 | Jenis luaran: artikel berita, artikel opini, prestasi, karya, publikasi atau jurnal, lainnya. Sudah dibangun (pilihan "lainnya" diganti "tidak ada luaran") | 4 | P1 |
| BA-3 | Arsip berita acara dengan pencarian dan penyaringan per periode. Sudah dibangun tanpa penyaring periode | 4 | P1 |
| BA-4 | Arsip dokumen (proposal, laporan, dokumen pendukung). Sudah dibangun | 4 | P1 |
| BA-5 | Notulensi rapat antar bidang dan organisasi. Sudah dibangun | disebut di hasil wawancara | P2 |
| BA-6 | Folder dokumentasi per kegiatan: berkas dokumentasi tiap kegiatan dikirim dalam satu folder oleh bidang pengaju dan ditautkan ke agenda dan berita acara kegiatan yang sama (rincian di CMS-10). Prototipe | arahan penyusun | P1 |

### 6.5 Pengelolaan konten (CMS)

Mendukung tujuan G7. Halaman kelola dipakai pengurus untuk mengisi website tanpa mengubah kode. Sebagian halaman kelola belum diuji di peramban (lihat `MVP.md`).

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| CMS-1 | Halaman kelola khusus peran Pengurus yang bidangnya berhak. Akun lain ditolak server (403), bukan hanya disembunyikan | P0 |
| CMS-2 | Tambah, ubah, dan hapus: berita, agenda, pengumuman, album dan foto galeri, profil dan struktur (visi, misi, sejarah, filosofi logo, periode, daftar pengurus berurutan), mitra, usaha kewirausahaan, tahapan pemilihan, prestasi, publikasi, kampanye dan catatan dana, rencana program kerja, tahap dan bidang open recruitment | P0 |
| CMS-3 | Perubahan langsung tampil di situs publik tanpa mengubah kode atau memasang ulang, karena situs membaca isi dari API | P0 |
| CMS-4 | Status terbit atau draf (publikasi: draf atau tampil; pengumuman: masa tampil). Konten yang belum terbit tidak muncul di publik atau pencarian | P1 |
| CMS-5 | Unggah gambar dan berkas (logo, foto mitra dan produk, foto galeri, PDF atau DOCX publikasi maksimal 10 MB) dengan batas jenis dan ukuran. Jenis gambar mitra dan usaha dicek dari isi berkas | P0 |
| CMS-6 | Kotak masuk untuk ajuan kerja sama, aspirasi, pendaftar open recruitment, dan peserta kegiatan, dengan unduh CSV untuk peserta dan pendaftar | P1 |
| CMS-7 | Hak kelola menurut bidang. HUMINKOM mengelola konten website (berita, agenda, pengumuman, profil, galeri, prestasi, publikasi, mitra dan kerja sama, penggalangan dana, BILAS, peserta kegiatan) dan sesama pengurus HUMINKOM bisa saling mengubah. PAO mengelola open recruitment dan tahapan pemilihan. KWH hanya menambah produk penjualan HMSI. Sudah dibangun (26 Oktober 2026), diuji skrip server | P0 |
| CMS-8 | Permintaan perubahan produk dari KWH: KWH mengajukan ubah atau hapus (hapus wajib beralasan), HUMINKOM menyetujui atau menolak (penolakan wajib bercatatan). Perubahan baru berlaku setelah disetujui. Satu permintaan tertunda per produk, dan KWH melihat status permintaannya sendiri. Sudah dibangun | P0 |
| CMS-9 | Konten social media (HUMINKOM): daftar konten per platform (Instagram, TikTok, YouTube) dengan judul, caption, lampiran, jadwal tayang, dan status Draf, Terjadwal, atau Terbit; kartu ringkasan akun dan postingan bulan ini; kalender konten mingguan; konten dapat ditautkan ke agenda atau berita website supaya tidak menulis ulang; permintaan publikasi dari bidang lain ditampung sebagai ide dan permintaan konten. Portal hanya mencatat dan menjadwalkan, tidak mengirim otomatis ke platform. Prototipe | P1 |
| CMS-10 | Dokumentasi kegiatan (HUMINKOM menerima, bidang lain mengirim): bidang pengaju wajib mengirim satu folder per kegiatan; HUMINKOM memvalidasi dengan daftar periksa (format nama folder, foto lengkap dan jelas, video bila ada, daftar hadir dan berita acara terlampir, izin tampil wajah) lalu menyetujui, meminta revisi dengan catatan, atau menolak. Tampilan HUMINKOM: kartu angka (folder masuk, menunggu validasi, perlu revisi, belum dikirim), tab (Perlu divalidasi, Per bidang, Per kegiatan, Riwayat validasi), folder per bidang, tabel folder per kegiatan, dan panel Validasi folder. Bidang pengaju melihat status validasi folder mereka dan dapat mengirim ulang setelah revisi. Folder disetujui masuk pustaka aset (CMS-11). HUMINKOM dapat mengingatkan bidang yang belum mengirim. Prototipe (halaman Dokumen dan arsip PA dan Minat dan Bakat sudah memuat panel kirim folder; BPH hanya baca; PAO dan KWH belum punya halaman Dokumen dan arsip) | P1 |
| CMS-11 | Aset media (HUMINKOM): pustaka foto, video, logo dan desain, template, dan dokumen dengan filter jenis, pencarian nama, tag, atau kegiatan; unggah dengan jenis aset, kegiatan atau album, bidang pemilik, tag, dan hak akses (publik, internal pengurus, atau terbatas per bidang); status Disetujui, Menunggu kurasi, Aset resmi, Privat; antrean kurasi (setujui atau kembalikan, cek izin tampil wajah); permintaan aset dari bidang lain; aset lama dipindah ke arsip tahunan, tidak dihapus; ringkasan penyimpanan terpakai. Aset berstatus Disetujui bisa dipakai untuk konten website dan social media. Prototipe | P1 |
| CMS-12 | Dashboard per kepala bidang: PA, PAO, HUMINKOM, KWH, Minat dan Bakat, dan BPH masing-masing punya beranda dan halaman terpisah untuk tiap menu sidebar, dengan pengalih bidang di atas dan tombol Keluar di kartu pengguna sidebar (AKN-2). Menu mengikuti tugas bidang (bagian 4.3): PA (Proposal workshop dan seminar, Berita acara, Program kerja bidang, Dokumen dan arsip); PAO (Open recruitment, Pemilihan Ketum, Proposal, Berita acara); HUMINKOM (Konten website, Konten social media, Aset dan dokumentasi dengan dua submenu, Mitra dan kerja sama, BILAS, Validasi produk, Proposal); KWH (Produk HMSI, Permintaan perubahan, Proposal, Berita acara); Minat dan Bakat (Proposal kegiatan, Data bakat, Berita acara, Dokumen dan arsip); BPH (Pantau program kerja, Proposal, Berita acara, Dokumen dan arsip, baca saja). Di sistem nyata, menu dan pengalih dibatasi menurut bidang akun. Prototipe | P1 |

### 6.6 User stories

Prioritas mengikuti kebutuhan terkait. Cerita untuk mahasiswa, Sekum, dan Bendahara bersifat hipotesis karena pihak itu belum diwawancarai; cerita lain berasal dari hasil wawancara atau arahan penyusun.

| ID | Sebagai | Saya ingin | Supaya | Terkait | Prioritas |
| --- | --- | --- | --- | --- | --- |
| US-01 | Mahasiswa SI | membaca berita HMSI di satu website | tidak bergantung pada Instagram dan grup WhatsApp | PUB-1 | P0 |
| US-02 | Mahasiswa SI | melihat agenda kegiatan per tanggal | tahu waktu dan tempat kegiatan | PUB-2 | P0 |
| US-03 | Mahasiswa SI | melihat tahapan dan informasi pemilihan calon Ketua Umum | tahu jadwal dan prosesnya | PUB-6 | P0 |
| US-04 | Mahasiswa SI | melihat pengumuman penting di beranda | tidak ketinggalan informasi | PUB-13 | P1 |
| US-05 | Mahasiswa SI | mendaftar seminar atau workshop langsung di website | tidak perlu mengisi Google Forms terpisah | PUB-10 | P1 |
| US-06 | Mahasiswa SI | mencari berita atau kegiatan lewat pencarian | tidak perlu menelusuri berbagai media | PUB-7 | P1 |
| US-07 | Mahasiswa SI | mengirim aspirasi tanpa menyebut nama | menyampaikan masukan ke himpunan | PUB-9 | P1 |
| US-08 | Mahasiswa SI | mendaftar open recruitment dan mengecek statusnya | tahu hasil seleksi | PUB-11 | P2 |
| US-09 | Calon mitra | mengirim ajuan kerja sama lewat formulir | tidak perlu mencari kontak pengurus | PUB-4 | P0 |
| US-10 | Kepala Bidang HUMINKOM | menulis dan menerbitkan berita dari halaman kelola | informasi kegiatan tersampaikan tanpa bantuan pengembang | CMS-2, PUB-1 | P0 |
| US-11 | Kepala Bidang HUMINKOM | mengunggah foto dokumentasi ke album galeri | riwayat kegiatan terdokumentasi | PUB-8 | P1 |
| US-12 | Kepala Bidang KWH | menambah produk penjualan HMSI beserta tautan pemesanan | calon pembeli menemukannya di satu tempat | PUB-5, CMS-7 | P0 |
| US-13 | Pengurus | memperbarui profil dan struktur saat kepengurusan berganti | informasi resmi tetap akurat | PUB-3 | P0 |
| US-14 | Pengurus | menjadwalkan agenda dan melihat daftar pesertanya | menyiapkan kegiatan dengan data yang rapi | PUB-2, PUB-10 | P1 |
| US-15 | Kepala Bidang | mengunggah proposal dan melihat posisinya dalam pemeriksaan | tidak perlu mengejar pemeriksa secara langsung | PRO-1, AKN-7 | P0 |
| US-16 | Kepala Bidang | melihat catatan revisi lalu mengajukan ulang | memperbaiki proposal sampai sesuai | PRO-3 | P0 |
| US-17 | Kepala Bidang | mencetak lembar pengesahan setelah disetujui | mendapat dokumen resmi kegiatan | PRO-6 | P0 |
| US-18 | Kepala Bidang | merencanakan program kerja bidang per periode | Ketua, Pembina, dan Prodi bisa memantaunya | PRO-9 | P0 |
| US-19 | Pengurus | melengkapi berita acara dari kegiatan yang disetujui | laporan kegiatan tersimpan dan bisa ditelusuri | BA-1, BA-2 | P1 |
| US-20 | Pengurus | menelusuri berita acara dan dokumen kegiatan lama | bahan laporan dan pelaksanaan berikutnya mudah dicari | BA-3, BA-4 | P1 |
| US-21 | Pengurus | menulis notulensi rapat antar bidang | keputusan rapat tidak hilang | BA-5 | P2 |
| US-22 | Sekretaris Umum | memeriksa kelengkapan administrasi pada giliran saya | hanya proposal yang lengkap diteruskan | AKN-7 | P2 |
| US-23 | Bendahara | memeriksa informasi anggaran kegiatan | anggaran tervalidasi sebelum disetujui | AKN-7 | P2 |
| US-24 | Ketua Umum | menyetujui proposal yang sudah diperiksa | kegiatan melanjutkan ke Pembina dengan sepengetahuan saya | AKN-7 | P2 |
| US-25 | Pembina | memeriksa proposal, menulis catatan, lalu menyetujui atau mengembalikan | kegiatan berjalan sesuai arahan dan tercatat | PRO-2, PRO-4 | P0 |
| US-26 | Kaprodi | memvalidasi proposal yang sudah disetujui Pembina, memantau program kerja dan berita acara, serta membuka laporan berkala lewat sistem | tidak ada kesalahan atau proposal yang lolos tanpa terkoreksi | PRO-8, PRO-11, PRO-14 | P1 |
| US-27 | Admin | menyetujui atau menolak akun baru dan menetapkan peran dan jabatan | hanya orang berwenang yang bisa masuk | AKN-4 | P0 |
| US-28 | Bendahara | menandai peserta yang sudah membayar sebagai lunas | hanya saya yang mengesahkan pembayaran | PUB-10, KEU-1 | P1 |
| US-29 | Bendahara | melihat status pemasukan dan pengeluaran pendaftaran kegiatan dan memonitornya | keuangan kegiatan terpantau tanpa rekap manual | KEU-2, KEU-3 | P1 |
| US-30 | Bendahara | mencatat pengeluaran tiap kegiatan secara terpisah dari anggaran proposal | selisih dengan pemasukan terlihat | KEU-3 | P1 |
| US-31 | Kepala Bidang PAO | mengelola open recruitment dan tahapan pemilihan calon Ketua Umum | proses rekrutmen dan pemilihan tersampaikan sesuai tugas bidang saya | CMS-7, PUB-6, PUB-11 | P0 |
| US-32 | Kepala Bidang HUMINKOM | mengelola kerja sama mitra (sesama hima dan eksternal), penggalangan dana, dan tanggapan BILAS | informasi publik terkelola satu bidang | CMS-7, PUB-4, PUB-9, PUB-14 | P0 |
| US-33 | Kepala Bidang KWH | mengajukan perubahan atau penghapusan produk yang sudah saya tambahkan | produk tetap akurat setelah divalidasi HUMINKOM | CMS-8 | P0 |
| US-34 | Kepala Bidang HUMINKOM | menyetujui atau menolak permintaan perubahan produk dari KWH | tampilan produk di website tetap terjaga | CMS-8 | P0 |
| US-35 | Kepala Bidang PA | satu-satunya yang membuat dan mengajukan proposal workshop dan seminar | kegiatan akademik masuk alur pemeriksaan lewat satu bidang | PRO-1, PRO-13, AKN-7 | P0 |
| US-36 | Kepala Bidang Minat dan Bakat | mengajukan kegiatan bakat mahasiswa (futsal, badminton, dance, dan lainnya) dan melihat daftar mahasiswa tiap bakat | minat dan bakat mahasiswa terdata | PRO-1, PRO-12 | P2 |
| US-37 | Pengurus BPH | mengawasi pekerjaan para pengurus | pengawasan tidak bergantung pada pertemuan langsung (bentuk pengawasan belum jelas, hipotesis) | PRO-9 | P2 |
| US-38 | Kepala Bidang (semua bidang pengaju) | mengirim dokumentasi tiap kegiatan dalam satu folder dan melihat apakah sudah divalidasi | dokumentasi kegiatan saya tercatat dan tidak perlu dikejar lewat chat | CMS-10, BA-6 | P1 |
| US-39 | Kepala Bidang HUMINKOM | memeriksa folder dokumentasi dengan daftar periksa lalu menyetujui atau meminta revisi | hanya dokumentasi yang rapi dan berizin yang masuk arsip dan pustaka aset | CMS-10 | P1 |
| US-40 | Kepala Bidang HUMINKOM | menyimpan dan mengurasi aset media (foto, video, logo, template) di satu pustaka | bidang lain dan saya sendiri mudah menemukan materi untuk website dan social media | CMS-11 | P1 |
| US-41 | Kepala Bidang HUMINKOM | menjadwalkan konten social media dan menautkannya ke agenda atau berita | jadwal posting teratur dan isi tidak ditulis ulang | CMS-9 | P1 |
| US-42 | Kepala Bidang PAO | memeriksa berkas pendaftar (CV, portofolio, nilai SKS) lalu menerima, menolak, atau meminta revisi | hanya pendaftar yang berkasnya lengkap lanjut ke wawancara | PUB-16 | P1 |
| US-43 | Anggota panel pewawancara (Ketua Umum, Sekum, Bendahara Umum, Kepala Bidang PAO, Wakil Sekretaris Bidang PAO) | mewawancarai peserta open recruitment lalu menerima atau menolak | keputusan akhir peserta dibuat bersama panel | PUB-16 | P1 |
| US-44 | Kepala Bidang | membuka dashboard bidang saya dengan menu yang sesuai tugas bidang | saya hanya melihat fitur yang relevan | CMS-12 | P1 |
| US-45 | Pengguna yang sudah masuk (semua peran) | keluar dari akun lewat tombol Keluar di sidebar | akun tidak terpakai orang lain di komputer bersama | AKN-2 | P0 |

### 6.7 Keuangan kegiatan (Bendahara)

Berasal dari arahan HMSI. Pemasukan dihitung dari peserta yang ditandai lunas dikali biaya kegiatan; pengeluaran dicatat Bendahara secara terpisah (bukan dari anggaran proposal). Sudah dibangun dan diuji skrip server; halaman dilihat di peramban headless 1280 px, belum diuji di ponsel.

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| KEU-1 | Tanda lunas pendaftaran kegiatan hanya bisa diberikan oleh pengurus berjabatan Bendahara. Pengurus lain ditolak server (403) | P1 |
| KEU-2 | Bendahara melihat status pemasukan tiap kegiatan: jumlah peserta lunas dan belum lunas, total yang terkumpul, dan total yang belum dibayar | P1 |
| KEU-3 | Bendahara mencatat pengeluaran tiap kegiatan (uraian, jumlah, tanggal, catatan; ubah dan hapus) dan memonitor selisih pemasukan dikurangi pengeluaran, per kegiatan dan secara total | P1 |

## 7. Kebutuhan non-fungsional

- **Keamanan:** kata sandi di-hash, sesi lewat cookie httpOnly, semua input divalidasi di server, endpoint masuk, daftar, dan reset dibatasi laju, respons lupa kata sandi tidak membocorkan keberadaan akun, hak akses diperiksa di server (bukan hanya di tampilan). Keluar menghapus cookie sesi.
- **Privasi:** data pribadi (nama, NIM, email) hanya terlihat oleh admin dan pemilik akun. Foto dan video yang memuat wajah mahasiswa memerlukan persetujuan sebelum tampil publik (diperiksa saat kurasi aset).
- **Kegunaan:** target sentuh minimal 44px, kontras teks minimal 4,5:1, label formulir terhubung, dapat dipakai dengan keyboard.
- **Perangkat:** landing responsif mobile dan desktop. Dashboard desktop.
- **Kinerja:** halaman publik terasa cepat di jaringan seluler biasa. Target teknis ditetapkan saat pengujian.
- **Keberlanjutan:** kode dan dokumentasi cukup jelas untuk diserahkan ke kepengurusan berikutnya. Data bisa dicadangkan dengan menyalin satu file basis data.
- **Bahasa:** Indonesia.
- **Kemudahan pengelolaan (CMS):** pengurus non-teknis bisa menerbitkan berita dan agenda tanpa mengubah kode. Diukur lewat uji kegunaan (tugas "terbitkan sebuah berita": selesai tanpa bantuan, waktu, dan galat). Targetnya ditetapkan bersama pembimbing riset.
- **Ketertelusuran:** setiap tahap proposal tercatat di riwayat dengan pelaku dan waktu. Validasi folder dokumentasi, pemeriksaan berkas pendaftar, dan keputusan wawancara juga mencatat pemeriksa, waktu, dan catatan.
- **Ketahanan:** galat pengiriman email tidak menggagalkan aksi pengguna. Keputusan proposal tetap tersimpan dan pesan tercetak ke log bila SMTP belum diisi.
- **Penyimpanan berkas:** berkas proposal dan dokumen disimpan di folder privat server, bukan folder publik, dan diunduh lewat pemeriksaan hak akses. Aset media dan folder dokumentasi menghitung penyimpanan terpakai terhadap kuota; batas ukuran dan jenis berkas ditetapkan saat dibangun.
- **Kompatibilitas:** peramban modern di desktop dan ponsel. Daftar peramban yang diuji mengikuti daftar periksa peramban proyek.

## 8. Metrik keberhasilan

Metrik berikut adalah usulan dan perlu disepakati dengan Pembina dan Prodi.

| Metrik | Cara ukur | Target awal (usulan) |
| --- | --- | --- |
| Proposal yang diajukan lewat portal | Jumlah pengajuan di portal dibanding total | 100% proposal periode berjalan |
| Waktu dari pengajuan sampai keputusan Pembina | Selisih waktu di riwayat | Tercatat untuk semua proposal, lalu ditetapkan batasnya |
| Berita acara lengkap per kegiatan terlaksana | Berita acara tersimpan dibanding kegiatan terlaksana | 100% |
| Folder dokumentasi tervalidasi per kegiatan terlaksana | Folder berstatus Disetujui dibanding kegiatan terlaksana | 100% (usulan) |
| Penyelesaian tugas oleh pengguna uji | Uji kegunaan: mengajukan proposal, memeriksa, mendaftar kegiatan | Mayoritas selesai tanpa bantuan |
| Skor kegunaan | Kuesioner SUS dari pengguna uji | Ditetapkan bersama pembimbing riset |
| Pendaftaran kegiatan lewat portal | Jumlah pendaftar di portal dibanding total | Menggantikan Google Forms untuk kegiatan baru |

Karena program ini juga penelitian evaluasi UI/UX dengan pendekatan User-Centered Design, hasil uji kegunaan menjadi bahan evaluasi di laporan riset.

## 9. Asumsi

1. Pembina dan Ketua Umum bersedia memakai portal sebagai jalur resmi pengajuan proposal.
2. Proposal diperiksa berjenjang Sekum, Bendahara, Ketua Umum, Pembina, lalu Kaprodi. Urutan empat tahap pertama dikonfirmasi HMSI pada 26 Oktober 2026; Kepala Bidang dan BPH belum dimodelkan sebagai tahap sendiri.
3. Logo, maskot, dan teks filosofi resmi akan diserahkan HMSI sebelum rilis publik. Logo HMSI sudah diterima dalam bentuk PNG kecil; versi lebih besar atau SVG masih dibutuhkan.
4. Server kecil dengan satu basis data file cukup untuk jumlah pengguna himpunan satu program studi.
5. Email kampus bisa dipakai untuk verifikasi dan reset kata sandi (butuh akun SMTP).
6. Semua bidang pengaju bersedia mengirim dokumentasi tiap kegiatan dalam satu folder dan HUMINKOM sanggup memvalidasinya (arahan penyusun, belum dikonfirmasi HMSI).
7. Panel pewawancara open recruitment tetap lima orang sesuai jabatan (Ketua Umum, Sekum, Bendahara Umum, Kepala Bidang PAO, Wakil Sekretaris Bidang PAO) dan berganti mengikuti pemegang jabatan tiap periode.
8. Bagan struktur HMSI 2025-2026 mewakili bentuk organisasi periode berikutnya: Ketua Umum, Sekum, Bendahara Umum, lima Kepala Bidang, Wakil Sekretaris Bidang di tiap bidang, dan departemen. Nama pemegang jabatan dan departemen dapat berganti tiap periode.

## 10. Risiko

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Pengurus tetap memakai WhatsApp dan kertas | Portal sepi, riwayat tidak lengkap | Mulai dari satu alur (proposal) yang diwajibkan Pembina, libatkan pengguna sejak uji prototipe |
| Aset identitas visual terlambat | Tampilan masih placeholder | Desain memakai slot logo yang mudah diganti |
| Pergantian kepengurusan | Portal tidak terawat; panel pewawancara salah orang | Dokumentasi, README, satu akun admin yang bisa diwariskan, dan jabatan pewawancara diatur lewat jabatan akun, bukan nama orang; jabatan, bidang, dan departemen diatur Admin lewat data, bukan kode |
| Rantai persetujuan di lapangan lebih rumit dari model sekarang | Alur tidak sesuai kebiasaan | Konfirmasi lebih awal (bagian 11), modelkan peran tambahan di rilis berikutnya |
| Berkas proposal berisi data sensitif | Kebocoran dokumen | Akses berkas dibatasi pengusul, Pembina, dan Kaprodi, simpan di luar folder publik |
| HUMINKOM menjadi hambatan karena memvalidasi dokumentasi semua bidang | Folder menumpuk, kegiatan tidak kunjung dinyatakan selesai | Tampilkan antrean dan lama menunggu, pertimbangkan penyetuju cadangan, tinjau beban setelah uji coba |
| Berkas dokumentasi besar memenuhi penyimpanan | Unggah gagal, biaya server naik | Batas ukuran per berkas dan kuota, arsip tahunan, tampilkan penyimpanan terpakai |
| Foto wajah tayang tanpa izin | Masalah privasi | Daftar periksa izin tampil wajah saat kurasi, aset berstatus Privat secara bawaan |

## 11. Pertanyaan terbuka dan keputusan

Jawaban HMSI per 26 Oktober 2026 dan arahan penyusun per 28 Oktober 2026 dicatat di sini. Yang belum selesai ditandai **Terbuka**.

| No | Pertanyaan | Jawaban atau keputusan | Status |
| --- | --- | --- | --- |
| 1 | Apakah urutan Sekum, Bendahara, Ketua Umum, lalu Pembina sesuai praktik HMSI? | Dikonfirmasi sesuai. Kaprodi menjadi tahap terakhir sesudah Pembina | Selesai |
| 2 | Siapa Admin portal? | Kepala Bidang, yang memegang hak akses penuh adalah HUMINKOM. Admin portal adalah Kepala Bidang HUMINKOM | Selesai |
| 3 | Apakah Kaprodi perlu akun sendiri, dan apa yang disetujuinya? | Kaprodi punya akun. Kaprodi adalah tahap akhir: memvalidasi proposal yang sudah disetujui Pembina dan mengoreksinya agar tidak ada kelolosan atau kesalahan. Bila tidak sesuai, proposal bisa dikembalikan untuk diperbaiki atau ditolak. Laporan dikirim lewat sistem | Selesai (validasi dan laporan berkala sudah dibangun) |
| 4 | Batas waktu pemeriksaan (SLA)? | Tidak ada batasan. Pengingat email mati bawaan dan bisa dinyalakan lewat `PROPOSAL_REMINDER_DAYS` bila kelak ada batas | Selesai |
| 5 | Berapa lama berita acara dan proposal diarsipkan, dan apakah arsip lama publik atau internal? | Tanpa batas masa simpan untuk saat ini. Arsip lama bersifat publik: halaman /arsip menampilkan kegiatan dengan berita acara lengkap (nama, bidang, tanggal, peserta, ringkasan, luaran). Penanggung jawab, biaya, catatan internal, dan berkas proposal tetap internal. Sudah dibangun | Selesai |
| 6 | Format resmi dokumen pengesahan (nomor surat, tanda tangan, kop)? | Kaprodi atau Pembina yang mengunggah templatenya agar bisa dibagikan. Sudah dibangun (PRO-10) | Selesai |
| 7 | Apakah pendaftaran kegiatan perlu pembayaran? | Data peserta saja sudah cukup untuk mendaftar, tetapi fitur biaya, tanda lunas, dan keuangan kegiatan Bendahara yang sudah dibangun tetap dipakai | Selesai |
| 8 | Minat dan Bakat mengajukan apa? | Proposal kegiatan, yang kemudian menjadi data bakat mahasiswa: daftar bakat beserta data mahasiswa yang ikut kegiatan. Sudah dibangun (PRO-12) | Selesai |
| 9 | Pengawasan BPH? | BPH melihat program kerja semua bidang, sesuai yang sudah ada | Selesai |
| 10 | Apakah PA satu-satunya bidang yang boleh mengajukan proposal workshop dan seminar? | Ya, hanya PA untuk workshop dan seminar; proposal kegiatan lain terbuka bagi semua bidang. Sudah diterapkan (PRO-13) | Selesai |
| 11 | Siapa selain Bendahara yang melihat rekap keuangan kegiatan? | Untuk saat ini tidak ada | Selesai |
| 12 | Dokumentasi tiap kegiatan wajib dikirim satu folder per kegiatan dan divalidasi HUMINKOM | Arahan penyusun 28 Oktober 2026, sudah digambar di prototipe (CMS-10). Belum dikonfirmasi HMSI | Terbuka |
| 13 | Apakah kegiatan baru dianggap selesai sesudah foldernya disetujui, dan adakah batas waktu mengirim folder (misalnya sekian hari setelah kegiatan)? | Usulan penyusun: ya, selesai setelah disetujui. Batas waktu belum ditentukan | Terbuka |
| 14 | Siapa saja yang boleh melihat folder dokumentasi dan aset (publik, pengurus, bidang tertentu), dan apakah PAO dan KWH juga memerlukan halaman Dokumen dan arsip? | Belum dibahas. Prototipe: hak akses diatur per aset (publik, internal pengurus, terbatas per bidang) | Terbuka |
| 15 | Siapa yang mewawancarai peserta open recruitment, dan apakah formulir tetap lewat Google Drive? | Pewawancara (jawaban penyusun, 28 Oktober 2026): Ketua Umum, Sekretaris Umum, Bendahara Umum, Kepala Bidang PAO, dan Wakil Sekretaris Bidang PAO. Formulir tetap lewat Google Drive, berkas diunggah ke portal | Selesai (pewawancara); jabatan Wakil Sekretaris Bidang (ada di semua bidang) belum dimodelkan di akun |
| 16 | Apakah keputusan wawancara perlu persetujuan semua lima anggota panel atau cukup mayoritas, dan apakah tiap anggota memberi nilai sendiri? | Belum dibahas. Prototipe baru menampilkan satu keputusan terima atau tolak | Terbuka |
| 17 | Apakah Pembimbing Organisasi di bagan struktur sama dengan Pembina di portal, dan perlukah DPKP (pengawas BPH) punya akses baca atau persetujuan di portal? | DPKP mengawasi BPH (keterangan penyusun); ART Pasal 31 menyebut DPKP mengawasi kinerja pengurus HMSI secara umum. Dokumen ini menganggap Pembimbing Organisasi sama dengan Pembina; akses DPKP belum diputuskan | Terbuka |
| 18 | Apakah Wakil Sekretaris Bidang punya hak akses yang sama dengan Kepala Bidang, dan perlukah departemen (misalnya Dept. Inkom, Dept. Olahraga) dimodelkan sebagai unit akun atau cukup sebagai keterangan anggota? | Belum dibahas. Akun saat ini hanya mengenal peran, bidang, dan jabatan Sekum, Bendahara, Ketua Umum | Terbuka |

## 12. Rencana rilis

| Rilis | Isi | Dokumen |
| --- | --- | --- |
| MVP | Semua P0, ditambah berita acara dasar | `MVP.md` |
| Rilis 2 | Sisa P1: lampiran berkas di berita acara; dashboard per kepala bidang (CMS-12), konten social media (CMS-9), aset media (CMS-11), dan folder dokumentasi dengan validasi HUMINKOM (CMS-10, BA-6); alur berkas dan wawancara open recruitment (PUB-16) | |
| Rilis 3 | P2: Open Recruitment, prestasi, penggalangan dana, notulensi, pemisahan peran Sekum, Bendahara, Ketua Umum | |

## Lampiran A. Penelusuran sumber

Berita Acara Wawancara Analisis Kebutuhan (Rabu, 23 September 2026; narasumber Pembina HMSI dan Ketua Umum HMSI periode 2026-2027) adalah sumber utama dokumen ini. Isinya sudah diperiksa ulang terhadap berkasnya: 13 kebutuhan fitur beserta skor urgensi (Tabel 2), 7 jenis pengguna (hak akses), 17 butir informasi dan layanan, kebutuhan berita acara dan dokumen, serta alur proposal. Semuanya tercakup di bagian 4 sampai 6.

Beberapa bagian PRD melampaui isi berita acara. Bagian itu berasal dari jawaban HMSI pada 26 Oktober 2026 (pertanyaan terbuka bagian 11) dan arahan penyusun pada 28 Oktober 2026, dan bukan dari wawancara tertulis:

| Bagian PRD | Dasar |
| --- | --- |
| Alur pemeriksaan berjenjang Sekum, Bendahara, Ketua Umum, Pembina (AKN-7) | Wawancara menyebut perannya masing-masing tetapi tidak menyebut urutan; urutan dikonfirmasi HMSI 26 Oktober 2026 |
| Validasi akhir Kaprodi, dan penolakan permanen (PRO-11) | Jawaban HMSI. Alur di berita acara berakhir pada persetujuan Pembina, lalu HMSI mencetak pengesahan |
| Kaprodi dan Admin sebagai pengguna | Tidak ada di tabel hak akses wawancara; jawaban HMSI |
| Hak kelola CMS per bidang dan jabatan (bagian 4.3), validasi perubahan produk KWH oleh HUMINKOM | Jawaban HMSI |
| Tanda lunas, biaya, dan keuangan kegiatan oleh Bendahara (bagian 6.7) | Wawancara hanya menyebut Bendahara mengelola anggaran dan transparansi keuangan; rincian dari jawaban HMSI |
| Proposal workshop dan seminar hanya dari PA (PRO-13) | Jawaban HMSI |
| Data bakat mahasiswa (PRO-12) | Jawaban HMSI |
| Template pengesahan oleh Kaprodi atau Pembina (PRO-10), tanpa batas masa simpan arsip | Jawaban HMSI |
| Dashboard per kepala bidang (CMS-12), konten social media (CMS-9), aset media (CMS-11) | Arahan penyusun, 28 Oktober 2026, dibuat sebagai prototipe |
| Folder dokumentasi per kegiatan dan validasi HUMINKOM (CMS-10, BA-6) | Arahan penyusun, 28 Oktober 2026 |
| Alur seleksi open recruitment dan pemilihan Ketua Umum dengan unggah berkas (PUB-16) | Arahan penyusun, 28 Oktober 2026 |
| Panel pewawancara: Ketua Umum, Sekum, Bendahara Umum, Kepala Bidang PAO, Wakil Sekretaris Bidang PAO (PUB-16, bagian 4.1) | Jawaban penyusun, 28 Oktober 2026 |
| Struktur kepengurusan HMSI 2025-2026: Wakil Sekretaris Bidang di semua bidang, departemen, DPKP, Pembimbing Organisasi (bagian 4.4) | Bagan struktur dari penyusun, 29 Oktober 2026 |
| Halaman Dasar organisasi, tonggak sejarah, serta tujuan dan misi menurut AD (PUB-3); sebutan Wakil Sekretaris Bidang | Naskah AD/ART dari penyusun, 10 November 2026. Pengesahan terakhir tercatat 11 Januari 2025 (judul naskah "Tahun 2024") |
| Tombol Keluar di sidebar semua dashboard (AKN-2, US-45) | Arahan penyusun, 28 Oktober 2026, digambar di prototipe |
