# DESIGN.md: Portal HMSI UNPAM

Panduan desain untuk portal Himpunan Mahasiswa Sistem Informasi (HMSI) Universitas Pamulang. Dokumen ini menjadi acuan satu-satunya untuk warna, huruf, komponen, dan pola layar, baik di prototipe maupun di kode React.

- Prototipe: artifact "Portal HMSI UNPAM".
- Implementasi: `src/index.css` (token Tailwind), `src/components/`, `src/pages/`.
- Sumber kebutuhan: Berita Acara Wawancara Prodi, 23 September 2026, dan jawaban HMSI 26 Oktober 2026.
- Pembaruan 28 Oktober 2026: dashboard kepala bidang, logo HMSI, komponen baru (bagian 5, 6, 7, 10), panel pewawancara open recruitment, dan tombol Keluar di sidebar semua dashboard.

## 1. Prinsip

1. **Jelas dulu, hias belakangan.** Pengguna datang untuk membaca info atau menyelesaikan tugas administrasi. Tidak ada elemen dekoratif yang menghalangi.
2. **Satu aksi utama per layar.** Tombol biru solid hanya satu per area. Aksi lain memakai tombol garis.
3. **Status selalu terlihat.** Setiap proposal dan akun punya chip status berwarna plus teks. Warna tidak pernah jadi satu-satunya penanda.
4. **Jujur soal data kosong.** Aset atau data yang belum ada tampil sebagai placeholder berkurung siku, misalnya `[Nama bidang]` atau `[Logo UNPAM]`. Jangan mengarang nama, angka, atau logo.
5. **Dua konteks, dua kepadatan.** Landing publik responsif (mobile dan desktop), longgar dan ramah baca. Dashboard khusus desktop, lebih padat, dan berpola sama di semua peran.

## 2. Warna

Palet mengikuti identitas HMSI: merah, putih, biru, hitam. Nilai di bawah sama dengan token di `src/index.css`.

| Token | Hex | Pemakaian |
| --- | --- | --- |
| `ink` | `#0E1116` | Teks utama, sidebar, panel gelap, tombol garis |
| `muted` | `#4A5160` | Teks sekunder, label bantu |
| `line` | `#E3E6EB` | Garis pemisah, batas kartu |
| `soft` | `#F4F5F8` | Latar halaman dashboard, latar kotak catatan |
| `brand-blue` | `#1E40AF` | Aksi utama, tautan, menu aktif, langkah berjalan |
| `brand-red` | `#D7263D` | Aksen merek, pengumuman, status "perlu perhatian" |
| putih | `#FFFFFF` | Kartu, formulir, latar landing |

**Warna status (chip).**

| Status | Latar | Teks | Contoh |
| --- | --- | --- | --- |
| Info / berjalan | `#E8EEFB` | `#1E3A8A` | Menunggu pemeriksaan, Menunggu validasi |
| Berhasil | `#E4F4EA` | `#14532D` | Disetujui, Lengkap |
| Perlu tindakan | `#FDECEF` | `#A3162B` | Perlu revisi, Ditolak, Belum dikirim |
| Peringatan | `#FEF3C7` | `#B45309` | Menunggu kurasi, revisi diminta |
| Netral | `#F1F2F5` | `#3A4152` | Draf, Direncanakan, Privat |

Aturan: merah dipakai hemat, hanya untuk aksen merek dan hal yang butuh tindakan. Hijau hanya untuk hasil berhasil. Kuning (peringatan) hanya untuk hal yang menunggu orang lain atau perlu diperbaiki ringan. Kontras teks terhadap latar minimal 4,5:1 (semua pasangan di atas sudah memenuhi).

## 3. Tipografi

| Peran | Huruf | Berat | Ukuran |
| --- | --- | --- | --- |
| Judul halaman (H1) | Bricolage Grotesque | 800 | 34px dashboard, 40 sampai 56px landing |
| Judul bagian (H2) | Plus Jakarta Sans | 700 | 18 sampai 20px |
| Isi | Plus Jakarta Sans | 400 dan 500 | 15px |
| Label formulir | Plus Jakarta Sans | 700 | 13px |
| Teks bantu dan chip | Plus Jakarta Sans | 600 dan 700 | 12 sampai 13px |

Bricolage Grotesque hanya untuk judul besar dan angka ringkasan. Semua teks lain memakai Plus Jakarta Sans. Tinggi baris isi 1,5.

## 4. Jarak, sudut, bayangan

- Skala jarak: 4, 8, 12, 16, 24, 32, 40, 48.
- Padding kartu 24px, jarak antar kartu 24px, padding konten dashboard 32 dan 40px.
- Sudut: kolom isian dan tombol kecil 10px, tombol dan kartu kecil 12px, kartu 16px, popup 20px, chip dan pil penuh.
- Bayangan hanya untuk popup (`0 24px 64px rgba(14,17,22,.35)`) dan pratinjau kertas. Kartu biasa memakai garis `line`, bukan bayangan.

## 5. Komponen

**Tombol.** Tinggi minimal 48px (44px untuk tombol di dalam baris tabel).
- Utama: latar `brand-blue`, teks putih, tebal.
- Sekunder: latar putih, garis 2px `ink`, teks `ink`. Di dashboard kepala bidang, aksi pendamping boleh berlatar `ink` solid.
- Berhasil: latar `#14532D` (Setujui). Peringatan: latar `#B45309` (Minta revisi). Bahaya: latar `#D7263D` atau garis 2px `#A3162B` (Tolak).
- Hanya satu tombol utama per kelompok aksi.

**Kolom isian.** Label di atas (bukan placeholder saja), tinggi 48px, garis 1px `#9AA1B0`, sudut 10px. Fokus: garis `brand-blue` dan cincin biru transparan. Teks bantu 12px di bawah kolom. Kesalahan tampil di kotak merah muda di atas formulir (`role="alert"`), bukan hanya di bawah kolom.

**Chip status.** Pil, padding 3px 12px, teks 12px tebal, warna sesuai tabel status.

**Kartu.** Latar putih, garis `line`, sudut 16px, padding 24px. Kartu ringkasan angka memakai garis atas 4px berwarna sesuai makna.

**Stepper alur proposal.** Lima langkah mendatar, tiap langkah berupa tautan ke layar langkahnya. Langkah aktif berlatar `#E8EEFB`. Lingkaran nomor biru untuk langkah normal, merah untuk langkah revisi, abu untuk yang belum tercapai.

**Sidebar dashboard.** Lebar 248px, latar `ink`. Berisi logo HMSI, menu (item aktif berlatar biru), dan kartu pengguna di bawah dengan nama, peran, dan tombol Keluar.

**Ikon pengguna.** Lingkaran 40px di kiri nama dan peran pada kartu pengguna sidebar, berisi siluet orang putih (22px), jarak 12px dari teks, `role="img"` dengan `aria-label="Ikon pengguna"`. Warna latar menandai peran: merah `#D7263D` untuk Admin, hijau `#14532D` untuk Pembina, kuning tua `#B45309` untuk Kaprodi, biru `#1E40AF` untuk Pengurus dan Kepala Bidang. Memakai siluet, bukan inisial, selama nama pengguna di prototipe masih placeholder; di sistem nyata ikon boleh diganti foto profil atau inisial nama akun.

**Tombol Keluar.** Ada di kartu pengguna pada sidebar semua dashboard (semua peran: Admin, Pengurus, Kepala Bidang, Pembina, Kaprodi). Tautan selebar kartu di bawah nama dan peran, tinggi 44px, jarak 12px dari teks, garis 1px `#6B7385`, sudut 10px, teks putih tebal 14px, `aria-label="Keluar dari akun"`. Menuju layar Masuk. Bentuknya sengaja garis tipis, bukan merah, supaya tidak terbaca sebagai aksi berbahaya; sistem nyata mengakhiri sesi di server sebelum berpindah layar.

**Sidebar dengan submenu (dropdown).** Dipakai bila satu topik punya dua halaman yang berbeda tujuan, contohnya "Aset dan dokumentasi" di HUMINKOM. Induk berupa baris menu dengan panah `▾` di kanan dan bisa dibuka-tutup (bawaan terbuka). Submenu menjorok 32px, tinggi 40px, huruf 13px. Bila submenu aktif, induk berwarna putih dan submenu berlatar biru. Maksimal dua tingkat.

**Pengalih bidang.** Baris pil di atas judul halaman dashboard kepala bidang: label kecil "DASHBOARD BIDANG" lalu pil PA, PAO, HUMINKOM, KWH, Minat dan Bakat, BPH. Bidang aktif berlatar `ink`, lainnya putih berbatas `line`. Dipakai di prototipe untuk berpindah antar dashboard bidang; di sistem nyata cukup menampilkan bidang akun sendiri.

**Tab dan penyaring.** Pil dengan aturan sama seperti pengalih bidang; tab aktif berlatar `ink`. Kolom cari berada di kanan baris yang sama, lebar minimal 260px.

**Tabel daftar.** Judul kolom 12px tebal huruf besar dengan jarak huruf 0,04em, baris 14px dengan jarak vertikal 14px dan garis `#F1F2F5`. Kolom pertama tebal. Kolom status memakai chip, kolom aksi memakai tautan tebal. Pada lebar sempit tabel digulir mendatar, minimal 480 sampai 560px.

**Kartu aset.** Dipakai di pustaka aset. Kotak pratinjau abu 96px dengan label jenis (FOTO, VIDEO, LOGO, TEMPLATE), lalu nama aset tebal, keterangan kecil (kegiatan dan tanggal), dan chip status. Kartu disusun grid lentur dengan lebar minimal 150px.

**Kartu folder.** Dipakai di halaman Dokumentasi kegiatan untuk satu folder per bidang. Bentuk folder: tab kecil 84x16px `#D9DEF0` di atas kotak `#E8EEFB` berbatas `#C9D3F2`, berisi nama bidang (huruf judul), jumlah folder kegiatan, dan chip status validasi.

**Daftar periksa validasi.** Kotak centang kosong 18px bergaris 2px `#9AA1B0`, diikuti teks 14px. Dipakai pada panel Validasi folder dan pemeriksaan berkas pendaftar. Di bawahnya ada kolom catatan revisi dan tiga tombol: Setujui (hijau), Minta revisi (kuning tua), Tolak (merah).

**Linimasa tahapan.** Dipakai untuk open recruitment dan pemilihan Ketua Umum: urutan tahap vertikal atau mendatar, tiap tahap punya nomor, judul, tanggal, dan chip status (Selesai, Berjalan, Akan datang). Tahap berjalan berlatar `#E8EEFB`. Tahap yang menunggu keputusan pengurus memuat tombol aksi di dalamnya.

**Popup (modal).** Lapisan gelap `rgba(14,17,22,.6)`, kotak putih maksimal 560px, tombol tutup X 44px, klik area gelap menutup, tombol Batal tersedia. Dipakai untuk formulir pengajuan proposal.

**Pratinjau dokumen.** Kertas putih di atas latar abu, bayangan ringan. Dipakai untuk pratinjau proposal (langkah 2) dan lembar pengesahan (langkah 5).

**Kotak catatan Pembina.** Garis kiri 6px merah, latar `#FDECEF`, teks gelap. Muncul di layar revisi.

**Kotak info.** Latar `#E8EEFB`, teks `#1E3A8A`, 13px, sudut 12px. Dipakai untuk aturan singkat di bawah tabel, misalnya "Dokumentasi tiap kegiatan wajib dikirim dalam satu folder dan divalidasi HUMINKOM".

## 6. Pola layar

**Landing publik.** Urutan: bilah pengumuman merah, navigasi, hero, akses cepat, berita, agenda, profil dan struktur, pemilihan calon Ketua Umum (bagian gelap), kewirausahaan, mitra, footer. Mobile: satu kolom, menu menjadi tombol buka-tutup. Halaman turunan dari menu header (Berita, Agenda, Profile HMSI, Pemilihan, Kewirausahaan, Partnership) memakai bilah navigasi yang sama dengan tautan aktif ditandai.

**Layar masuk, daftar, lupa kata sandi.** Dua panel. Kiri: tiga slot logo (UNPAM, Prodi SI, HMSI), nama organisasi, dan kalimat nilai. Kanan: formulir maksimal 448px. Di layar kecil panel kiri naik ke atas. Layar hasil (verifikasi email, tautan terkirim, kata sandi diubah) memakai ikon bulat 64px, judul, penjelasan, dan satu tombol.

**Dashboard.** Sidebar kiri, konten kanan. Urutan konten: judul dan kalimat tujuan, ringkasan angka (bila ada), daftar atau tabel, panel detail. Semua peran memakai kerangka yang sama supaya pengguna yang berganti peran tidak perlu belajar ulang.

**Dashboard kepala bidang.** Satu dashboard per bidang (PA, PAO, HUMINKOM, KWH, Minat dan Bakat, BPH), kerangkanya sama dengan dashboard biasa. Urutan: pengalih bidang, judul dengan satu tombol aksi di kanan, baris kartu angka, penyaring, lalu dua kolom (daftar lebar 1,5 dan panel formulir atau detail lebar 1). Setiap menu di sidebar punya halaman sendiri dengan pola yang sama, jadi pengguna cukup belajar satu tampilan. BPH hanya baca. Bagan struktur HMSI menunjukkan tiap bidang punya Wakil Sekretaris Bidang dan departemen; prototipe belum membedakannya dan menampilkan satu dashboard per bidang. Menu tiap bidang:

| Bidang | Menu sidebar |
| --- | --- |
| PA | Beranda, Proposal workshop dan seminar, Berita acara, Program kerja bidang, Dokumen dan arsip |
| PAO | Beranda, Open recruitment, Pemilihan Ketum, Proposal, Berita acara |
| HUMINKOM | Beranda, Konten website, Konten social media, Aset dan dokumentasi (dropdown: Aset media, Dokumentasi kegiatan), Mitra dan kerja sama, BILAS, Validasi produk, Proposal |
| KWH | Beranda, Produk HMSI, Permintaan perubahan, Proposal, Berita acara |
| Minat dan Bakat | Beranda, Proposal kegiatan, Data bakat, Berita acara, Dokumen dan arsip |
| BPH | Beranda, Pantau program kerja, Proposal, Berita acara, Dokumen dan arsip (baca saja) |

**Alur seleksi (PAO).** Open recruitment dan pemilihan Ketua Umum memakai pola yang sama: linimasa tahapan di atas, di bawahnya daftar peserta dengan chip status, lalu panel pemeriksaan berkas (daftar periksa, catatan, Terima, Revisi, Tolak) dan panel wawancara untuk panel pewawancara (Terima atau Tolak). Panel pewawancara terdiri dari lima jabatan: Ketua Umum, Sekretaris Umum, Bendahara Umum, Kepala Bidang PAO, dan Wakil Sekretaris Bidang PAO; panel wawancara menampilkan nama jabatan mereka dan hanya aktif bagi mereka. Urutan tahap: pengumuman dan prasyarat, isi formulir pendaftaran lewat Google Drive, unggah berkas (CV, portofolio, nilai SKS), wawancara peserta oleh panel pewawancara, pengumuman peserta dan lanjut ke LDKO.

**Aset media (HUMINKOM).** Tampilan galeri: baris kartu angka, tab jenis (Semua, Foto, Video, Logo dan desain, Template, Dokumen) dengan kolom cari, lalu pustaka berupa grid kartu aset di kiri dan formulir unggah di kanan. Di bawahnya: antrean kurasi, permintaan aset dari bidang, dan aturan penggunaan.

**Dokumentasi kegiatan (HUMINKOM).** Tampilan folder, berbeda dari galeri: kartu angka (folder masuk, menunggu validasi, perlu revisi, belum dikirim), tab (Perlu divalidasi, Per bidang, Per kegiatan, Riwayat validasi), baris kartu folder per bidang, lalu tabel folder per kegiatan di kiri dan panel Validasi folder di kanan. Di dashboard bidang pengaju (PA, Minat dan Bakat), halaman Dokumen dan arsip menambah tabel status validasi folder dan formulir Kirim folder dokumentasi.

## 7. Peran dan layar

| Peran | Layar utama |
| --- | --- |
| Publik (mahasiswa) | Landing desktop dan mobile, serta 6 halaman turunan menu header |
| Pengurus / Kepala Bidang | Dashboard bidang masing-masing (6 dashboard dengan halaman per menu), Pengajuan Proposal, Berita Acara, alur 5 langkah |
| Pembina | Antrean pemeriksaan, pratinjau dokumen, catatan |
| Kaprodi | Pemantauan (baca saja) |
| Admin | Persetujuan akun |

Semua peran di atas yang masuk lewat login memiliki tombol Keluar di sidebar dashboard-nya.

Inventaris layar di prototipe: landing (2) dan halaman turunan menu header (6), login (7: masuk, daftar, verifikasi email, lupa kata sandi, tautan terkirim, atur ulang, berhasil), dashboard (5), alur proposal (5), dan dashboard kepala bidang (sekitar 23 papan: 6 beranda bidang dan 17 halaman menu, termasuk Konten social media, Aset media, dan Dokumentasi kegiatan di HUMINKOM). Tautan antar layar sudah terhubung.

## 8. Aksesibilitas

- Target sentuh dan klik minimal 44px.
- Semua kolom punya `<label>` yang terhubung. Ikon tombol punya `aria-label`. Popup memakai `role="dialog"` dan `aria-modal`.
- Status tidak hanya dibedakan warna: selalu ada teks.
- Fokus keyboard terlihat di semua elemen interaktif. Urutan tab mengikuti urutan baca.
- Submenu dropdown bisa dibuka dan ditutup dengan keyboard (Enter atau Spasi) dan memberi tahu keadaan buka-tutup ke pembaca layar.
- Pesan galat menjelaskan apa yang salah dan cara memperbaikinya, dalam bahasa sehari-hari.
- Teks isi tidak lebih kecil dari 13px, kecuali label chip 12px.

## 9. Bahasa dan nada

- Bahasa Indonesia, sapaan "kamu". Kalimat pendek, kata kerja di depan ("Kirim ke Pembina", "Ajukan kembali", "Kirim folder dokumentasi").
- Istilah tetap: **proposal**, **berita acara**, **Pembina**, **Kepala Bidang**, **Wakil Sekretaris Bidang**, **departemen**, **program kerja**, **pengesahan**, **dokumentasi** (satu folder per kegiatan), **aset media**, **panel pewawancara**, **Keluar** (bukan "Logout" atau "Sign out"). Jangan berganti-ganti sinonim.
- Pesan masuk dan lupa kata sandi tidak membocorkan apakah email terdaftar.

## 10. Aset yang masih menunggu

| Aset | Status | Tempat dipakai |
| --- | --- | --- |
| Logo UNPAM | Belum ada, slot kosong | Panel kiri layar login, footer |
| Logo Prodi SI | Belum ada, slot kosong | Panel kiri layar login |
| Logo HMSI | Sudah diterima (PNG 84x80) dan dipasang di header, footer, dan sidebar dashboard prototipe. Perlu versi lebih besar atau SVG untuk hasil tajam di layar besar dan cetak | Navigasi, login, footer, sidebar dashboard, dokumen pengesahan |
| Maskot HMSI | Belum ada | Hero landing, layar kosong |
| Filosofi logo, lambang, warna resmi | Belum ada teks resmi | Halaman Profil |

Saat file logo tersedia (PNG atau SVG transparan): ganti slot placeholder, lalu cocokkan palet dengan warna resmi HMSI bila berbeda dari tabel di atas.
