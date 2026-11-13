# Bahan test case: persetujuan proposal

Status: **draf, belum disetujui**. Tidak ada kode atau dependensi yang diubah. Test case ini ditulis untuk ditinjau sebelum implementasi.

Keputusan dari pemilik proyek:
- Perubahan tahap persetujuan (LKA, LAK, LPAUD, Wakil Rektor III) **ditunda**. Pertanyaannya dicatat di bagian "Pertanyaan untuk Kaprodi" dan dibahas bersama Kaprodi.
- Tahap yang berlaku saat ini tetap: Sekum, Bendahara, Ketum, Pembina, Kaprodi.

## Alur yang berlaku di sistem (dibaca dari kode)

Sumber: `server/src/routes/proposals.js`.

1. Pengusul (role `pengurus`) mengunggah berkas, lalu mengirim proposal (`POST /:id/kirim`). Status menjadi `menunggu`, tahap pertama dicari mulai dari Sekum.
2. Setiap tahap diputuskan lewat `POST /:id/keputusan` dengan pilihan setuju, kembalikan (status `revisi`), atau tolak permanen (status `ditolak`).
3. Tahap yang tidak punya pemegang jabatan aktif dilewati dan dicatat sebagai `dilewati`. Pengusul yang memegang jabatan itu juga dilewati.
4. Pembina memutuskan tahap berikutnya. Jika akun Kaprodi aktif, proposal diteruskan ke Kaprodi. Jika tidak, proposal langsung `disetujui`.
5. Kaprodi yang menyetujui membuat proposal `disetujui` dan lolos ke lembar pengesahan.

Aturan yang ditegakkan kode:
- Pengusul tidak boleh memutuskan proposalnya sendiri (403).
- Hanya pemegang tahap berjalan yang boleh memutuskan. Pemegang jabatan harus role `pengurus` dengan jabatan yang sama. Pembina dan Kaprodi memegang tahap masing-masing.
- Keputusan pada proposal yang tidak lagi `menunggu` ditolak (409).
- Tolak permanen hanya bisa dilakukan Kaprodi atau admin. Pemegang jabatan lain hanya bisa mengembalikan.
- Pemberitahuan email dikirim setelah perubahan tersimpan. Galat email tidak menggagalkan keputusan.

## Test case yang diusulkan

Ditulis dalam gaya test vitest: nama test berbentuk pernyataan, tanpa kata "should".

### A. Pengiriman

- **TC-P01** `sends a proposal with a file to the sekum step`
  - Arrange: proposal draf dengan berkas, akun pengusul
  - Act: kirim
  - Assert: status `menunggu`, tahap `sekum`
- **TC-P02** `rejects sending a proposal without a file`
  - Arrange: proposal draf tanpa berkas
  - Act: kirim
  - Assert: 400, pesan "Unggah berkas proposal dulu sebelum mengirim."
- **TC-P03** `rejects sending a proposal that is already waiting`
  - Arrange: proposal status `menunggu`
  - Act: kirim
  - Assert: 409, pesan "Proposal ini sudah dikirim."
- **TC-P04** `resubmits a returned proposal from the step that returned it`
  - Arrange: proposal `revisi` dengan tahap terakhir `ketum`
  - Act: kirim ulang
  - Assert: status `menunggu`, tahap `ketum`, riwayat mencatat `diajukan_kembali`

### B. Antrean dan hak memutuskan

- **TC-P05** `lists a proposal in giliran saya for the holder of the current step`
  - Arrange: proposal `menunggu` dengan tahap `bendahara`, akun bendahara aktif
  - Assert: proposal muncul di "Giliran saya" bendahara
- **TC-P06** `hides a proposal from users who do not hold the current step`
  - Arrange: proposal tahap `bendahara`, akun ketum
  - Assert: proposal tidak muncul di "Giliran saya" ketum
- **TC-P07** `rejects a decision from the proposal's own submitter`
  - Act: pengusul memutuskan proposalnya sendiri
  - Assert: 403, "Kamu tidak bisa memutuskan proposal yang kamu ajukan sendiri."
- **TC-P08** `rejects a decision from someone who does not hold the current step`
  - Arrange: tahap `ketum`, akun bendahara
  - Assert: 403, "Proposal ini sedang menunggu pemeriksaan Ketua Umum."
- **TC-P09** `rejects a decision on a proposal that is no longer waiting`
  - Arrange: proposal `disetujui`
  - Assert: 409, "Proposal ini tidak sedang menunggu pemeriksaan."

### C. Meneruskan antar tahap

- **TC-P10** `approves at sekum and moves the proposal to bendahara`
  - Assert: tahap `bendahara`, status tetap `menunggu`, riwayat `diteruskan`
- **TC-P11** `skips a stage that has no active holder and records the reason`
  - Arrange: tidak ada akun `bendahara` aktif
  - Act: sekum setuju
  - Assert: tahap langsung `ketum`, riwayat mencatat `dilewati` dengan alasan "Belum ada pemegang jabatan"
- **TC-P12** `skips a stage the submitter holds and records the reason`
  - Arrange: pengusul memegang jabatan `ketum`
  - Assert: tahap `ketum` dilewati dengan alasan "Pengusul memegang jabatan ini"
- **TC-P13** `forwards from pembina to kaprodi when a kaprodi account is active`
  - Arrange: tahap `pembina`, ada akun Kaprodi aktif
  - Act: pembina setuju
  - Assert: tahap `kaprodi`, status tetap `menunggu`
- **TC-P14** `approves at pembina when no kaprodi account is active`
  - Arrange: tahap `pembina`, tidak ada akun Kaprodi aktif
  - Assert: status `disetujui`, riwayat mencatat `dilewati` untuk kaprodi dengan alasan "Belum ada akun Kaprodi aktif"

### D. Mengembalikan dan menolak

- **TC-P15** `returns a proposal to the submitter with a note`
  - Act: ketum kembalikan dengan catatan
  - Assert: status `revisi`, catatan tersimpan, riwayat `dikembalikan`
- **TC-P16** `returns a proposal without a note`
  - Act: ketum kembalikan tanpa catatan
  - Assert: status `revisi`, catatan kosong, pengusul tetap menerima email
- **TC-P17** `lets only kaprodi or admin reject a proposal permanently`
  - Act: bendahara mencoba tolak permanen
  - Assert: status `revisi` (dikembalikan), bukan `ditolak`. Perilaku ini mengikuti kode sekarang dan perlu dikonfirmasi di pertanyaan 5
- **TC-P18** `rejects permanently at kaprodi`
  - Arrange: tahap `kaprodi`
  - Act: tolak permanen dengan catatan
  - Assert: status `ditolak`, riwayat `ditolak_permanen`

### E. Keputusan Kaprodi

- **TC-P19** `approves at kaprodi and records both divalidasi and disetujui`
  - Assert: status `disetujui`, riwayat mencatat `divalidasi` dan `disetujui`
- **TC-P20** `notifies the submitter when the proposal is approved`
  - Assert: email ke pengusul terkirim dengan nama pemberi keputusan
- **TC-P21** `keeps the decision when the email fails`
  - Arrange: pengiriman email gagal
  - Assert: status tetap tersimpan, respons 200

### F. Balapan dan konsistensi

- **TC-P22** `rejects a second decision made at the same time`
  - Arrange: dua pemegang tahap sama memutuskan hampir bersamaan
  - Assert: hanya satu keputusan tersimpan, yang kedua mendapat 409 "Muat ulang halaman."

## Pertanyaan untuk Kaprodi

Pertanyaan ini dicatat supaya bisa dibahas bersama Kaprodi. Tahap di sistem belum diubah.

1. **Tahap persetujuan.** Apakah urutan Sekum, Bendahara, Ketum, Pembina, Kaprodi sudah sesuai, atau perlu diganti mengikuti pedoman (LKA untuk substansi, LAK untuk anggaran, LPAUD untuk sarana, lalu Wakil Rektor III)?
2. **Pembina.** Apakah Pembina tetap menjadi tahap sebelum Kaprodi, atau tahap Pembina dihapus?
3. **Tahap yang dilewati.** Jika tidak ada pemegang jabatan aktif, tahap boleh dilewati dan dicatat. Apakah itu diterima, atau tahap itu wajib diisi?
4. **Pengusul memegang jabatan.** Jika pengusul sendiri memegang jabatan tahap berikutnya, apakah tahap itu boleh dilewati?
5. **Tolak permanen.** Apakah hanya Kaprodi dan admin yang boleh menolak permanen? Atau pemegang tahap lain juga boleh?
6. **Pengesahan.** Apakah hanya Kaprodi yang boleh memberi persetujuan akhir, atau cukup Pembina bila Kaprodi belum punya akun?

## Keputusan (sudah diterapkan di kode)

- Pertanyaan 1 (urutan tahap): **ditunda**, belum diubah.
- Pertanyaan 2: Pembina tetap menjadi tahap sebelum Kaprodi dan **wajib**.
- Pertanyaan 3: tahap **tidak boleh dilewati**. Jika pemegang belum ada, proposal ditahan (409) dan tidak diteruskan.
- Pertanyaan 4: pengusul tidak boleh melewati tahap yang ia pegang. Jika hanya ia pemegangnya, proposal ditahan.
- Pertanyaan 5: penolakan permanen boleh oleh **Kaprodi, Pembina, dan admin**. Pemegang tahap pengurus tetap hanya bisa mengembalikan.
- Pertanyaan 6: Kaprodi dan Pembina harus punya akun aktif. Akun belum dibuat oleh saya, lihat catatan di bawah.
- Pertanyaan 7: **UKM dikeluarkan dari cakupan.** Website ini khusus HIMA Sistem Informasi, jadi tidak ada alur UKM.
- TC-P17: pengembalian tetap seperti sekarang (status `revisi`).
- Pengujian: test memakai basis data sementara, terpisah dari data nyata.
- Vitest dan @testing-library/react sudah terpasang.

Test yang berubah: TC-P11, TC-P12, TC-P14 sekarang menguji penahanan (409), bukan pelompatan. Ditambah TC-P-baru untuk penolakan permanen oleh Pembina dan penahanan saat kirim.

## Persetujuan (sudah diberikan)

1. Jawaban Kaprodi atas pertanyaan 1 sampai 6: belum diterima. Pertanyaan 1 ditunda. Pertanyaan 2 sampai 6 sudah diterapkan seperti di bagian Keputusan.
2. Pertanyaan 7 (HIMA dan UKM): UKM tidak dipakai, website hanya untuk HIMA Sistem Informasi.
3. TC-P17: tetap dikembalikan (status `revisi`).
4. Proposal uji untuk test: boleh. Test berjalan di basis data sementara, jadi data nyata tidak tersentuh.
5. Vitest dan @testing-library/react: disetujui dan sudah terpasang.
