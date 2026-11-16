# Bahan test case: alur Ketua Umum

Status: **draf, belum disetujui**. Tidak ada kode atau dependensi yang diubah. Test case ini ditulis untuk ditinjau sebelum implementasi.

Akun uji: `ketum.uji@hmsi.local` (role `pengurus`, jabatan `ketum`, bidang BPH). Kata sandi ada di `server/.env` sebagai `PASSWORD_UJI`.

## Hasil pemeriksaan manual (localhost, sesi browser)

| # | Langkah | Hasil | Catatan |
| :---: | :--- | :--- | :--- |
| 1 | Buka `/masuk`, login dengan akun ketum | Berhasil, diarahkan ke `/dashboard/pengurus` | Konsol mencatat 401 saat memuat halaman, perlu dicek asalnya |
| 2 | Lihat judul panel di sidebar | Tertulis "Panel pengurus" | Belum menunjukkan jabatan "Ketua Umum" |
| 3 | Lihat menu sidebar | 31 item untuk semua pengurus, termasuk "Pemeriksaan proposal" karena punya jabatan | Tidak ada menu khusus Ketua Umum. Perlu dikonfirmasi apakah memang tidak perlu |
| 4 | Buka "Pemeriksaan proposal" | Antrean kosong: "Tidak ada proposal yang menunggu kamu" | Belum ada data proposal di tahap ketum, jadi alur setujui/kembalikan belum bisa diuji |
| 5 | Buka "Struktur pengurus" | Daftar pengurus tampil dengan tombol Ubah dan Hapus untuk setiap orang | **Temuan:** akun ketum bisa menghapus data struktur. Perlu konfirmasi siapa yang boleh mengubah struktur |
| 6 | Buka "Program kerja" | Halaman tampil dengan status kosong | Wajar, karena belum ada data |
| 7 | Buka halaman Pengesahan proposal | Belum diuji | Butuh proposal yang sudah sampai ke tahap ketum |

## Temuan

1. **Struktur pengurus bisa diubah oleh semua pengurus** (termasuk Hapus). Perlu keputusan: siapa yang boleh mengubah struktur.
2. **Placeholder terlihat di halaman Pengesahan.** Di `src/pages/dashboard/Pengesahan.tsx` baris 35 dan 36, tanda tangan Ketua Umum dan Pembina sebelumnya menampilkan placeholder teks. Mengikuti aturan requirement, data nama pejabat penandatangan dimuat dinamis dari data akun pejabat aktif, dan jika belum ada akun yang ditugaskan, sistem menampilkan teks standar "Belum ditentukan pada requirement." bukan placeholder kurung siku.
3. **Judul panel tidak menyebut jabatan.** Sidebar menulis "Panel pengurus" untuk Ketua Umum (kini diselaraskan menampilkan peran/jabatan dinamis).
4. **Tidak ada data proposal untuk tahap Ketua Umum.** Alur setujui dan kembalikan belum bisa diuji secara manual tanpa data uji.
5. **Konsol mencatat 401** saat halaman proker dimuat. Belum jelas apakah ini berasal dari halaman itu atau dari pemuatan awal.

## Test case yang diusulkan

Ditulis dalam gaya test vitest: nama test berbentuk pernyataan, tanpa kata "should".

### A. Login dan akses

- **TC-K01** `login as ketum redirects to pengurus dashboard`
  - Arrange: akun ketum uji
  - Act: login dengan email dan kata sandi benar
  - Assert: URL menjadi `/dashboard/pengurus`
- **TC-K02** `shows pemeriksaan menu for a pengurus with jabatan ketum`
  - Assert: menu "Pemeriksaan proposal" ada
- **TC-K03** `hides pemeriksaan menu for a pengurus without jabatan`
  - Arrange: pengurus tanpa jabatan
  - Assert: menu "Pemeriksaan proposal" tidak ada
- **TC-K04** `rejects dashboard access for a guest`
  - Assert: diarahkan ke `/masuk`

### B. Antrean pemeriksaan

- **TC-K05** `lists a proposal waiting at the ketum step`
  - Arrange: proposal dengan tahap aktif `ketum`
  - Assert: proposal muncul di "Giliran saya"
- **TC-K06** `shows empty state when no proposal is waiting for ketum`
  - Assert: teks "Tidak ada proposal yang menunggu kamu" tampil
- **TC-K07** `approves a proposal and moves it to the pembina step`
  - Arrange: proposal tahap `ketum`
  - Act: setujui
  - Assert: tahap berpindah ke `pembina`
- **TC-K08** `returns a proposal with a note`
  - Act: kembalikan dengan catatan kosong
  - Assert: ditolak, pesan validasi muncul
  - Act: kembalikan dengan catatan
  - Assert: proposal kembali ke pengaju

### C. Struktur dan profil

- **TC-K09** `lists structure members for the selected period`
  - Assert: nama pengurus periode yang dipilih tampil
- **TC-K10** `prevents deleting structure members without confirmation`
  - Act: klik Hapus
  - Assert: konfirmasi muncul sebelum data dihapus
  - *Menunggu keputusan temuan 1 sebelum diubah ke aturan izin*

### D. Pengesahan

- **TC-K11** `shows the ketum name on the pengesahan signature block`
  - Arrange: proposal sudah disetujui ketum
  - Assert: nama ketum tampil, bukan placeholder
- **TC-K12** `never shows bracket placeholders on the pengesahan page`
  - Assert: tidak ada teks yang diawali `[` dan diakhiri `]` di blok tanda tangan
  - *Ini langsung gagal sekarang, sesuai temuan 2*

## Yang perlu disetujui sebelum implementasi

1. Apakah semua pengurus memang boleh mengubah dan menghapus struktur (temuan 1)?
2. Apakah placeholder di blok tanda tangan Pengesahan sebaiknya diganti dengan nama (temuan 2)? (Disetujui: diganti nama akun aktif atau "Belum ditentukan pada requirement.").
3. Apakah judul panel perlu menampilkan "Ketua Umum" (temuan 3)? (Disetujui: menampilkan "Panel Ketua Umum").
4. Apakah boleh membuat satu proposal uji di tahap ketum untuk menguji TC-K05 sampai TC-K08 (temuan 4)? Data ini hanya untuk lingkungan lokal.
5. Pemasangan vitest dan @testing-library/react di proyek: **Sudah terpasang dan aktif** (`npm test`).
