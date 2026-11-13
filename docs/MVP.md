# MVP: Portal HMSI UNPAM

Dokumen ini menentukan apa yang masuk rilis pertama, urutan pengerjaan, dan syarat selesai. Kebutuhan lengkap ada di `PRD.md`, pedoman tampilan di `DESIGN.md`. Pembaruan terakhir: 10 November 2026 (isi AD/ART HMSI masuk ke halaman Profil dan sebutan Wakil Kepala Bidang diganti Wakil Sekretaris Bidang; sebelumnya 29 Oktober 2026: struktur kepengurusan HMSI 2025-2026 dimasukkan; sebelumnya 28 Oktober 2026: dashboard kepala bidang, konten social media, aset media, dokumentasi kegiatan, alur seleksi open recruitment dengan panel pewawancara, tombol Keluar di semua dashboard; semuanya masih prototipe desain).

## 1. Prinsip pemotongan

MVP mengambil dua hal:
1. Semua fitur berskor urgensi 5 pada wawancara (Berita, Agenda, Profil dan Struktur, Sponsor dan Partnership, Kewirausahaan, Pemilihan Calon Ketua Umum).
2. Alur yang menjadi inti masalah koordinasi: login berperan, pengajuan proposal sampai pengesahan, dan berita acara dasar.

Yang ditunda: fitur berskor 4 ke bawah selain berita acara dasar (karena berita acara adalah bagian dari alur proposal), dan pemisahan peran Sekum, Bendahara, Ketua Umum.

## 2. Ruang lingkup MVP

### Masuk

| Area | Isi | ID PRD |
| --- | --- | --- |
| Situs publik | Berita, agenda, profil dan struktur, sponsor dan partnership, kewirausahaan, pemilihan calon Ketua Umum, pengumuman | PUB-1 sampai PUB-6 |
| Akun | Daftar, masuk, keluar, lupa dan atur ulang kata sandi, persetujuan akun oleh Admin, pembatasan menurut peran | AKN-1 sampai AKN-5 |
| Proposal | Unggah, pemeriksaan berjenjang (Sekum, Bendahara, Ketua Umum, Pembina), revisi dan ajukan kembali, persetujuan, riwayat, validasi satu bulan, dokumen pengesahan siap cetak | PRO-1 sampai PRO-6 |
| Berita acara | Formulir dasar setelah kegiatan selesai dan daftar arsip | BA-1, BA-2 (arsip sederhana) |
| Pemantauan | Ringkasan baca saja untuk Kaprodi | PRO-8 (versi ringkas) |

### Tidak masuk

Arsip dokumen umum, pembayaran online, verifikasi NIM terhadap data kampus, pemisahan peran tambahan, verifikasi email wajib (aktif otomatis bila SMTP diisi), notifikasi email untuk perubahan status proposal.

Fitur prototipe 28 Oktober 2026 (dashboard kepala bidang, konten social media, aset media, folder dokumentasi dengan validasi HUMINKOM, unggah berkas dan wawancara open recruitment) juga berada di luar MVP. Semuanya dijadwalkan di Rilis 2 (bagian 9). Tombol Keluar sendiri masuk MVP (AKN-2); yang masih prototipe hanyalah penempatannya di sidebar tiap dashboard kepala bidang.

## 3. Status saat ini

| Bagian | Prototipe desain | Kode |
| --- | --- | --- |
| Landing publik (desktop dan mobile) | Selesai | Selesai, konten masih data contoh statis |
| Layar login (7 layar) | Selesai | Selesai, tersambung ke API |
| Backend Express + SQLite: akun, sesi, reset, persetujuan | | Selesai, diuji lewat skrip |
| Dashboard Admin: persetujuan akun | Selesai | Selesai, tersambung ke API |
| Alur proposal 5 layar | Selesai | Selesai: API, basis data, unggah berkas, riwayat, validasi satu bulan, lembar pengesahan cetak. Belum diuji di peramban |
| Pemeriksaan berjenjang (AKN-7) | Belum didesain | Selesai: jabatan Sekum, Bendahara, Ketua Umum pada peran Pengurus (dipilih admin, bisa diubah setelah akun disetujui); proposal berjalan Sekum, Bendahara, Ketua Umum, Pembina; tahap tanpa pemegang jabatan atau yang dipegang pengusul dilewati dan dicatat; pengembalian lalu ajukan ulang kembali ke tahap yang sama; halaman Pemeriksaan proposal berisi tab Giliran saya; stepper menampilkan seluruh tahap; lembar pengesahan memuat nama tiap pemeriksa. Diuji: skrip server (rantai penuh, 403 di luar giliran, 409 keputusan ganda, data lama tanpa tahap, migrasi tabel riwayat) dan peramban headless di 1280 dan 390 px. Pemberitahuan email: ke pemeriksa yang mendapat giliran, ke pengusul saat dikembalikan (dengan catatan) atau disetujui; dikirim di belakang layar sehingga galat SMTP tidak menggagalkan keputusan, dan tercetak ke log bila SMTP belum diisi. Lama menunggu: antrean dan detail menampilkan "Menunggu N hari" sebagai informasi, yang paling lama di atas; pengusul juga melihatnya. Pengingat email ke pemeriksa tersedia tetapi mati bawaan karena belum ada batas waktu pemeriksaan (diputuskan: tidak ada batasan). Menyalakannya lewat `PROPOSAL_REMINDER_DAYS` (misalnya 3): pemeriksa diingatkan paling banyak 3 kali per tahap dengan jarak satu periode, pindah tahap menghitung dari awal, dan yang melewati batas ditandai merah. Pengecekan tiap jam di server. Diuji skrip dengan batas 3 hari (jadwal, batas 3 kali, pindah tahap, data lama) dan dengan pengaturan bawaan (mati) dan peramban headless di 1280 dan 390 px. Belum: pilihan berhenti berlangganan, hari libur dalam hitungan, batas waktu (SLA) karena tidak ada batasan pemeriksaan |
| Dashboard Pengurus, Pembina, Kaprodi | Selesai | Tersambung ke API proposal. Kaprodi memvalidasi proposal sebagai tahap akhir dan memantau |
| Berita acara | Selesai | Belum |
| Pengelolaan berita dan agenda oleh pengurus | Belum didesain (halaman kelola dibuat langsung di kode) | Selesai: API, halaman kelola, landing dan halaman baca dari API. Belum diuji di peramban |
| Pendaftaran kegiatan di portal (PUB-10) | Belum didesain | Selesai: formulir publik di landing, kuota, satu NIM sekali per kegiatan, daftar peserta, absensi kehadiran, dan CSV untuk pengurus. Email konfirmasi terkirim bila SMTP aktif. Biaya dan info rekening ditampilkan per kegiatan; Bendahara menandai lunas secara manual. Tidak ada pembayaran otomatis |
| Sponsor dan Partnership, Kewirausahaan (PUB-4, PUB-5) | Belum didesain | Selesai: API, halaman kelola (logo dan foto diunggah, jenis berkas dicek dari isinya), landing dari API, formulir ajuan kerja sama publik dengan batas laju dan kotak masuk untuk pengurus. Belum diuji di peramban |
| Profil dan Struktur (PUB-3) | Belum didesain | Selesai: API, halaman kelola (visi, misi, sejarah, filosofi logo, periode, daftar pengurus berurutan), landing dari API. Teks resmi belum diisi. Foto pengurus belum ada. Belum diuji di peramban. Tambahan 10 November 2026 dari naskah AD/ART: halaman Dasar organisasi (/profil/ad-art, masuk menu Profil), tonggak sejarah di halaman Sejarah, serta tujuan dan misi menurut AD di halaman Visi dan misi; isinya data tetap di `src/data/adart.ts`. Typecheck lolos dan halaman baru dibuka di 390, 768, dan 1440 px tanpa meluber ke samping |
| Pencarian berita dan kegiatan (PUB-7) | Belum didesain | Selesai: halaman /cari, ikon cari di bilah atas, pencarian di judul, ringkasan, isi, nama, lokasi, deskripsi. Hanya yang terbit. Dokumen belum dicari. Belum diuji di peramban |
| Berita acara, arsip, pemantauan Kaprodi (BA-1 sampai BA-3, PRO-7, PRO-8) | Hanya mockup | Selesai: formulir berita acara, arsip dengan penyaring dan CSV, tabel pemantauan Kaprodi (status proposal, kegiatan, berita acara). Diuji di peramban headless (dasar). Belum: berkas lampiran, penyaring periode |
| Publikasi (PUB-15) | Belum didesain | Selesai: tabel dan API terpisah, metadata dan tautan luar (http atau https saja), jenis, tahun, abstrak dengan tombol baca lengkap, kata kunci (maksimal 8), pencarian judul, penulis, abstrak, dan kata kunci, saringan jenis dan tahun, draf atau tampil, kelola oleh pengurus, masuk menu Lainnya. Diuji skrip server (akses, validasi, tautan berbahaya, pencarian dengan karakter khusus, saringan) dan peramban headless di 1280 dan 390 px. Unggah dokumen PDF atau DOCX (maksimal 10 MB, isi diperiksa bukan dari nama, diunduh sebagai lampiran dengan nosniff, berkas lama dihapus saat diganti atau publikasi dihapus). Berita acara dengan luaran publikasi atau karya dapat dihubungkan ke publikasi: judul dan tautan luaran ikut terisi, arsip berita acara menampilkan publikasi terkait, dan kartu publik menyebut kegiatan (hanya bila berita acara sudah lengkap). Belum: pratinjau PDF di halaman, halaman detail per karya, tautan ke penulis atau kegiatan, ekspor sitasi |
| Pengumuman (PUB-13) | Banner tetap di desain | Selesai: tabel dan API terpisah dari berita, penanda penting (disematkan di atas dan di banner beranda), masa tampil otomatis berakhir, draf atau tampil, halaman /pengumuman, kelola oleh pengurus. Banner beranda kini dinamis. Diuji skrip server dan peramban headless di 1280 dan 390 px. Navbar dirapatkan di 1280 px karena 12 tautan. Belum: pemberitahuan lewat email, pengumuman khusus bidang |
| Perencanaan program kerja (PRO-9) | Belum didesain | Selesai: rencana proker per periode dan bidang, dihubungkan ke proposal (satu proker per proposal) agar status ikut berjalan, draf atau tampil, penanda batal; halaman publik /program-kerja dengan pilihan periode dan status ringkas; halaman baca saja Rencana proker untuk Pembina dan Kaprodi dengan status rinci. Pengurus hanya mengelola bidangnya sendiri. Diuji: skrip server (validasi, akses, status, publik versus rinci) dan peramban headless di 1280 dan 390 px. Belum: pengingat, perbandingan rencana dengan realisasi anggaran |
| Arsip dokumen (BA-4), Notulensi (BA-5) | Hanya mockup | Selesai: unggah PDF atau DOCX per kegiatan atau umum dengan jenis dan akses (internal atau pengurus), unduh, hapus oleh pengunggah; notulensi dengan peserta, pembahasan, keputusan, tindak lanjut, draf atau final, cetak. Diuji di peramban headless (dasar). Belum: pencarian isi dokumen, versi dokumen, pengingat tenggat tindak lanjut |
| Galeri (PUB-8) | Belum didesain | Selesai: album per jenis kegiatan, unggah banyak foto, keterangan, sampul otomatis, lightbox, halaman kelola. Belum diuji dengan foto besar. Diuji di peramban headless (dasar) |
| BILAS (PUB-9) | Belum didesain | Selesai: formulir publik (anonim bawaan, email dinonaktifkan saat anonim), status baru/diteruskan/ditanggapi/ditolak, tanggapan wajib sebelum tampil publik. Diuji di peramban headless (dasar) |
| Open Recruitment (PUB-11) | Belum didesain | Selesai: status pendaftaran, tahapan dengan fase, bidang dengan kuota, syarat; formulir pendaftaran di portal (nama, NIM, email, bidang, alasan; satu NIM sekali; ditolak bila belum dibuka atau lewat batas); halaman Pendaftar untuk pengurus (cari, saring bidang dan status, periksa, catatan internal, ringkasan per bidang dengan kuota, CSV, hapus); status seleksi baru, seleksi berkas, wawancara, lulus, tidak lulus; pendaftar mengecek status dengan NIM dan email (pesan seragam bila salah, dibatasi laju); hasil lulus atau tidak baru terlihat setelah pengurus mengumumkan, dan pengumuman ditolak selama masih ada pendaftar belum diputuskan. Tautan luar kini opsional. Diuji skrip server dan peramban headless di 1280 dan 390 px. Belum: email otomatis ke pendaftar, penjadwalan wawancara, unggah berkas pendaftaran (lihat baris Alur seleksi di bawah) |
| Alur seleksi open recruitment dan pemilihan Ketua Umum (PUB-16) | Prototipe: halaman Open recruitment dan Pemilihan Ketum di dashboard PAO (linimasa, daftar peserta, panel pemeriksaan berkas, panel wawancara) | Belum. Yang direncanakan: formulir lewat Google Drive, unggah berkas (CV, portofolio, nilai SKS), PAO dan Admin memeriksa berkas (terima, tolak, minta revisi), wawancara oleh panel pewawancara (Ketua Umum, Sekum, Bendahara Umum, Kepala Bidang PAO, Wakil Sekretaris Bidang PAO) yang menerima atau menolak peserta, pengumuman peserta dan lanjut ke LDKO. Pemilihan Ketua Umum memakai alur yang sama. Jabatan Wakil Sekretaris Bidang belum ada di model akun (bagan struktur 2025-2026 menunjukkan semua bidang punya wakil). Aturan keputusan panel (mayoritas atau suara bulat) belum ditetapkan (PRD bagian 11 no. 16) |
| Prestasi (PUB-12, sebagian) | Belum didesain | Selesai: daftar dengan penyaring jenis dan halaman kelola. Filosofi logo dan maskot ada di Profil; penggalangan dana lihat baris berikutnya |
| Transparansi penggalangan dana (PUB-14) | Belum didesain | Selesai: kampanye (judul, tujuan, target, tanggal, cara menyumbang, tutup), catatan pemasukan dan pengeluaran, saldo tidak boleh negatif (pengeluaran melebihi dana, ubah atau hapus yang membuat saldo negatif ditolak), tanggal transaksi tidak boleh di masa depan, keterangan wajib untuk pengeluaran; publik melihat terkumpul, terpakai, sisa, progres terhadap target, dan seluruh catatan; nama penyumbang hanya tampil bila diizinkan, selain itu Anonim dan nama asli tidak dikirim ke publik; info rekening disembunyikan setelah selesai. Navbar: tautan sekunder (Program Kerja, Galeri, Prestasi, Transparansi Dana) dipindah ke menu Lainnya karena bilah penuh. Diuji skrip server dan peramban headless di 1280 dan 390 px. Belum: unggah bukti pengeluaran, laporan PDF, pengesahan oleh Bendahara terpisah dari pengurus |
| Tahapan pemilihan Ketua Umum (PUB-6) | Belum didesain | Selesai: API, halaman kelola, landing dari API. Fase (akan datang, berlangsung, selesai) dihitung otomatis dari tanggal WIB. Informasi saja, bukan e-voting. Belum diuji di peramban |
| Hak kelola per bidang (HUMINKOM, PAO, KWH) | Belum didesain | Selesai (26 Oktober 2026): `server/src/akses.js` memetakan bidang akun ke izin; satu penjaga di semua rute `/api/kelola`; menu dashboard mengikuti izin; formulir daftar dan persetujuan Admin memakai pilihan bidang baku. HUMINKOM mengelola konten website, PAO open recruitment dan pemilihan, KWH menambah produk. Diuji skrip server (akun per bidang) dan peramban headless 1280 px. PA, Minat dan Bakat, BPH belum punya pembatasan khusus |
| Permintaan perubahan produk dari KWH | Belum didesain | Selesai: KWH mengajukan ubah atau hapus, HUMINKOM menyetujui atau menolak dengan catatan, perubahan berlaku setelah disetujui. Diuji skrip server dan peramban headless 1280 px |
| Keuangan kegiatan untuk Bendahara | Belum didesain | Selesai: tanda lunas hanya jabatan Bendahara, pengeluaran dicatat terpisah, rekap pemasukan dan pengeluaran per kegiatan. Diuji skrip server dan peramban headless 1280 px, belum di ponsel. Belum: unggah bukti pengeluaran dan laporan PDF |
| Validasi akhir Kaprodi (PRO-11) | Belum didesain | Selesai: setelah Pembina menyetujui, proposal masuk antrean Kaprodi (validasi, kembalikan, atau tolak permanen); pengesahan cetak baru tersedia sesudahnya; dilewati bila tidak ada akun Kaprodi aktif |
| Jenis proposal dan pembatasan PA (PRO-13) | Belum didesain | Selesai: workshop atau seminar hanya dari akun bidang PA, kegiatan lain semua bidang; diperiksa di server |
| Data bakat mahasiswa (PRO-12) | Belum didesain | Selesai: label bakat pada agenda (HUMINKOM atau Minat dan Bakat), halaman Data bakat dengan daftar mahasiswa unik per bakat dan unduh CSV, hanya untuk bidang Minat dan Bakat |
| Laporan berkala Kaprodi dan Pembina (PRO-14) | Belum didesain | Selesai: ringkasan per periode atau bulan (proposal, kegiatan, berita acara, biaya, luaran, per bidang), dapat dicetak; dihitung dari data, tanpa pengiriman email |
| Unggah template pengesahan (PRO-10) | Belum didesain | Selesai: Kaprodi atau Pembina unggah PDF atau DOCX, pengurus mengunduh |
| Arsip publik (PRO-15) | Belum didesain | Selesai: halaman /arsip tanpa login, hanya berita acara lengkap, tanpa data internal |
| Dashboard kepala bidang (CMS-12) | Prototipe selesai (28 Oktober 2026): 6 dashboard (PA, PAO, HUMINKOM, KWH, Minat dan Bakat, BPH) dengan sekitar 23 papan (6 beranda dan 17 halaman menu), pengalih bidang, dan sidebar per bidang. BPH hanya baca | Belum. Kode saat ini memakai satu dashboard Pengurus dengan menu yang mengikuti izin bidang; dashboard terpisah per bidang belum dibangun |
| Tombol Keluar di semua dashboard (AKN-2) | Prototipe selesai (28 Oktober 2026): tombol "Keluar" di kartu pengguna sidebar pada 28 papan dashboard (Admin, Pengurus, Kaprodi, Pembina, Berita acara, dan semua halaman kepala bidang), mengarah ke layar Masuk | Sebagian. Keluar sudah ada di sisi server (menghapus cookie sesi). Perlu diperiksa bahwa tombolnya tampil di setiap dashboard kode dan mengakhiri sesi sebelum kembali ke layar Masuk |
| Struktur organisasi: Wakil Sekretaris Bidang dan departemen (PRD 4.4) | Belum didesain; bagan struktur HMSI 2025-2026 diterima 29 Oktober 2026 | Belum. Akun hanya mengenal peran, bidang, dan jabatan Sekum, Bendahara, Ketua Umum. Wakil Sekretaris Bidang dan departemen belum dimodelkan; halaman Profil dan Struktur sudah ada untuk daftar pengurus berurutan |
| Konten social media (CMS-9) | Prototipe selesai: halaman HUMINKOM dengan daftar konten per platform, kalender mingguan, tautan ke agenda atau berita, dan permintaan konten dari bidang lain | Belum. Hanya mencatat dan menjadwalkan; tidak ada pengiriman otomatis ke Instagram, TikTok, atau YouTube |
| Aset media (CMS-11) | Prototipe selesai: tampilan galeri dengan tab jenis, pencarian, grid kartu aset, formulir unggah, antrean kurasi, permintaan aset, dan aturan penggunaan | Belum. Perlu tabel aset, penyimpanan berkas, kuota, dan hak akses per aset |
| Dokumentasi kegiatan dengan validasi HUMINKOM (CMS-10, BA-6) | Prototipe selesai: halaman HUMINKOM bertampilan folder (tab Perlu divalidasi, Per bidang, Per kegiatan, Riwayat validasi; panel Validasi folder dengan daftar periksa; Setujui, Minta revisi, Tolak). Panel "Folder dokumentasi kegiatan" dan formulir "Kirim folder dokumentasi" ada di Dokumen dan arsip PA dan Minat dan Bakat. BPH hanya baca. Menu "Aset dan dokumentasi" di HUMINKOM berupa dropdown dengan dua halaman | Belum. Aturan yang diminta: tiap bidang pengaju wajib mengirim dokumentasi tiap kegiatan dalam satu folder, divalidasi HUMINKOM. Usulan yang belum dikonfirmasi: kegiatan baru selesai setelah folder disetujui. PAO dan KWH belum punya halaman Dokumen dan arsip untuk mengirim folder |

Aset identitas: logo HMSI sudah diterima (PNG 84x80) dan dipasang di prototipe, versi lebih besar atau SVG masih dibutuhkan. Logo UNPAM, Prodi SI, dan maskot masih placeholder.

Catatan ekspor: percobaan ekspor satu halaman prototipe ke Adobe Express berhasil, tetapi hasilnya statis (tautan tidak aktif, logo masih placeholder). Ekspor ke Figma tidak tersedia pada sesi ini.

## 4. Urutan pengerjaan sisa MVP

Setiap tahap bisa dipakai dan diuji sendiri.

**Tahap A: Alur proposal (inti). Selesai, tinggal uji di peramban.**
1. Tabel `proposals` dan `proposal_events` (riwayat), penyimpanan berkas di folder privat server.
2. API: buat dan kirim proposal, unggah berkas, daftar milik sendiri, antrean Pembina, keputusan (setujui atau kembalikan dengan catatan), ajukan kembali.
3. Sambungkan layar langkah 1 sampai 4 dan tabel "Proposal saya" ke API.
4. Halaman cetak pengesahan (CSS cetak atau PDF).
5. Pemeriksaan hak akses: pengusul hanya melihat proposal bidangnya, Pembina semua, Kaprodi melihat semua dan hanya memvalidasi pada tahap akhirnya.

**Tahap B: Berita acara.**
1. Tabel `berita_acara` terkait proposal yang disetujui. Sudah dibangun: ringkasan, peserta, luaran, total biaya, catatan, status draf atau lengkap. Lampiran berkas langsung di berita acara belum ada; berkas LPJ dan dokumentasi diunggah lewat Arsip dokumen.
2. Formulir pengurus, arsip dengan pencarian dan penyaringan (bidang, luaran), unduh CSV. Penyaring per periode belum ada karena periode kepengurusan belum tercatat di data.

**Tahap C: Konten publik yang dikelola.**
1. Tabel berita, agenda, profil, struktur, mitra, kewirausahaan, tahapan pemilihan.
2. Halaman kelola sederhana untuk pengurus, landing membaca dari API.

**Tahap D: Penyelesaian.**
1. Ganti placeholder dengan logo dan teks resmi.
2. Uji kegunaan dengan pengurus, Pembina, dan mahasiswa.
3. Konfigurasi produksi (JWT_SECRET, SMTP, HTTPS, cadangan basis data).

## 5. Kriteria penerimaan

**Akun**
- Pendaftar tidak bisa masuk sebelum Admin menyetujui. Penolakan menampilkan alasan.
- Tautan reset hanya berlaku sekali dan kedaluwarsa dalam 30 menit.
- Pengguna tanpa peran yang sesuai ditolak server dengan 403, bukan hanya disembunyikan di tampilan.
- Setiap dashboard (Admin, Pengurus, Kepala Bidang, Pembina, Kaprodi) punya tombol Keluar di sidebar. Menekannya menghapus cookie sesi di server dan membuka layar Masuk; membuka kembali halaman dashboard tanpa masuk ulang ditolak.

**Proposal**
- Pengusul tidak bisa mengirim proposal tanpa nama kegiatan, bidang, tanggal, penanggung jawab, dan berkas.
- Tanggal pelaksanaan kurang dari satu bulan setelah hari pengajuan ditolak dengan pesan jelas.
- Pembina bisa membuka berkas, menulis catatan, lalu menyetujui atau mengembalikan. Pengembalian wajib disertai catatan.
- Setelah dikembalikan, pengusul melihat catatan, mengganti berkas, dan mengajukan kembali. Proposal kembali ke antrean tahap yang mengembalikannya.
- Riwayat mencatat setiap pengiriman, pengembalian, pengajuan ulang, dan persetujuan beserta pelaku dan waktu.
- Proposal berstatus Disetujui bisa dicetak sebagai lembar pengesahan. Status lain tidak.

**Berita acara**
- Hanya kegiatan berstatus Disetujui yang bisa diberi berita acara.
- Berita acara memuat waktu, penanggung jawab, bidang, biaya, jenis luaran, ringkasan, dan berkas pendukung.
- Arsip bisa disaring per periode.

**Situs publik**
- Berita, agenda, profil, mitra, kewirausahaan, dan tahapan pemilihan bisa dibaca tanpa login di ponsel dan desktop.
- Pengurus bisa menambah dan mengubah konten tanpa mengubah kode.

**Umum**
- Semua halaman lolos pemeriksaan: target sentuh 44px, label formulir, kontras, navigasi keyboard.
- `npm run build` lolos tanpa galat tipe.

**Kriteria penerimaan untuk Rilis 2 (belum dibangun, usulan)**
- Folder dokumentasi hanya bisa dikirim oleh akun bidang pengaju dan hanya divalidasi oleh akun bidang HUMINKOM; akun lain ditolak server dengan 403.
- Nama folder mengikuti `[Bidang]_[Kegiatan]_[Tanggal]` dan wajib memuat foto, daftar hadir, dan berita acara; revisi wajib disertai catatan.
- Aset berstatus Privat atau Menunggu kurasi tidak tampil di situs publik; foto dengan wajah memerlukan izin tampil sebelum disetujui.
- Berkas pendaftar diperiksa oleh PAO dan Admin; keputusan wawancara hanya bisa diberikan oleh anggota panel (Ketua Umum, Sekum, Bendahara Umum, Kepala Bidang PAO, Wakil Sekretaris Bidang PAO), akun lain ditolak server dengan 403.

## 6. Definisi selesai

Sebuah fitur selesai bila: tampilan sesuai `DESIGN.md`, kriteria penerimaannya lolos, hak aksesnya diuji dengan akun peran yang salah, dan alurnya dicoba end-to-end oleh orang selain pembuat.

## 7. Teknologi

- Frontend: React 19, TypeScript, Vite, Tailwind CSS v4, React Router.
- Backend: Express 5, SQLite (`better-sqlite3`), bcrypt, JWT dalam cookie httpOnly, zod, express-rate-limit, helmet, nodemailer.
- Jalankan lokal: `npm run setup`, lalu `npm run dev`.
- Produksi: `npm run build`, lalu `NODE_ENV=production npm start` (satu proses melayani situs dan API).

SQLite dipilih karena tanpa instalasi dan cukup untuk satu himpunan. Bila kebutuhan tumbuh, lapisan akses data di `server/src/db.js` dapat diganti ke PostgreSQL.

## 8. Risiko khusus MVP

| Risiko | Mitigasi |
| --- | --- |
| Alur proposal sebenarnya melibatkan Sekum dan Ketua Umum | Konfirmasi di pertanyaan terbuka PRD sebelum Tahap A selesai, rancang tabel keputusan agar bisa memuat lebih dari satu pemeriksa |
| Berkas proposal besar atau berformat aneh | Batasi jenis (PDF, DOCX) dan ukuran, simpan di luar folder publik |
| Belum ada SMTP | Tautan reset muncul di mode pengembangan, wajib isi SMTP sebelum produksi |
| Konten publik masih statis | Tahap C, sambil menunggu konten resmi dari pengurus |
| Prototipe 28 Oktober 2026 lebih maju dari kode | Tandai jelas "prototipe, belum dibangun" di dokumen; jangan dijadikan syarat MVP; konfirmasi aturan dokumentasi dan keputusan panel wawancara dengan HMSI sebelum dibangun |
| HUMINKOM menjadi hambatan karena memvalidasi dokumentasi semua bidang | Tampilkan antrean dan lama menunggu, tinjau beban setelah uji coba |
| Struktur dan pemegang jabatan berganti tiap periode (acuan struktur: periode 2025-2026; wawancara dengan Ketua Umum periode 2026-2027) | Atur jabatan, bidang, dan departemen lewat data oleh Admin, bukan kode; sertakan serah terima dalam dokumentasi |

## 9. Setelah MVP

Rilis 2: lampiran berkas di berita acara, pencarian dokumen di pencarian publik internal, dashboard per kepala bidang (CMS-12), konten social media (CMS-9), aset media (CMS-11), folder dokumentasi dengan validasi HUMINKOM (CMS-10, BA-6), dan alur berkas serta wawancara open recruitment dan pemilihan Ketua Umum (PUB-16). Urutan usulan: folder dokumentasi dan validasi, alur seleksi, aset media, konten social media, lalu pemecahan dashboard per bidang.

Rilis 3: pemisahan peran Sekum, Bendahara, dan Ketua Umum.
