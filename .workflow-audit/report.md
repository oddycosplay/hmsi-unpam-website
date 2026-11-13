# Workflow Audit: HMSI Portal

Tanggal: 2026-11-10. Cakupan: rute di `src/App.tsx`, tautan `to=`/`href=` di `src`, aksi hapus di halaman dashboard, serta pemeriksaan data tiruan dan state kosong.

Catatan: skill ini ditulis untuk SwiftUI. Pola pencarian diganti ke React Router, `<Link>`, `navigate`, dan pola konfirmasi inline. Layer 2 (penelusuran alur penuh) dan Layer 4 (evaluasi persona) belum dijalankan.

## Ringkasan

- Titik masuk yang diinventaris: seluruh rute di `App.tsx` dan tautan `to=`/`href=` di `src` (daftar lengkap ada di hasil pencarian, bukan dihitung ulang).
- Temuan: 5 (1 tautan mati, 4 aksi hapus tanpa konfirmasi).
- Data tiruan: tidak ditemukan. Satu `setTimeout` di `ProposalForm.tsx` hanya untuk alihan setelah simpan.

## Tabel temuan

| #   | Finding                                                                                              | Urgency     | Risk:Fix | Risk:NoFix | ROI       | Blast  | Effort  |
|-----|------------------------------------------------------------------------------------------------------|-------------|----------|------------|-----------|--------|---------|
| 1   | Hapus pengeluaran keuangan tanpa konfirmasi (`KeuanganKegiatan.tsx:172`) | 🔴 Critical | ⚪ Low   | 🔴 Crit    | 🟠 Exc    | ⚪ 1 file | Small   |
|     | satu klik langsung menghapus catatan belanja kegiatan                                                |             |          |            |           |        |         |
| 2   | Hapus aset media tanpa konfirmasi (`AsetMedia.tsx:176`)                                              | 🟡 High     | ⚪ Low   | 🟡 High    | 🟠 Exc    | ⚪ 1 file | Small   |
|     | satu klik langsung menghapus aset dari pustaka                                                       |             |          |            |           |        |         |
| 3   | Hapus foto galeri tanpa konfirmasi (`KelolaGaleri.tsx:113`)                                          | 🟡 High     | ⚪ Low   | 🟡 High    | 🟠 Exc    | ⚪ 1 file | Small   |
|     | tombol "Hapus foto" tidak meminta konfirmasi, berbeda dengan hapus album                             |             |          |            |           |        |         |
| 4   | Hapus postingan sosmed tanpa konfirmasi (`KontenSosmed.tsx:186`)                                     | 🟡 High     | ⚪ Low   | 🟡 High    | 🟢 Good   | ⚪ 1 file | Small   |
|     | satu klik langsung menghapus konten yang sudah dijadwalkan                                           |             |          |            |           |        |         |
| 5   | Tautan template pengesahan mati: `/api/proposals/template-pengesahan/berkas` (404)                   | 🟡 High     | ⚪ Low   | 🟡 High    | 🟠 Exc    | ⚪ 2 file | Trivial |
|     | server hanya punya `/template-pengesahan/unduh`; dipakai di `Pengesahan.tsx:51` dan `Proposals.tsx:70` |             |          |            |           |        |         |

## Yang sudah benar

- 19 aksi hapus lain memakai konfirmasi dua langkah ("Hapus" lalu "Ya, hapus"). Pola ini sudah konsisten di banyak halaman dan bisa dipakai untuk perbaikan.
- Semua tautan internal ke rute di `App.tsx` ada, termasuk `/dashboard/pengurus/dana/:id`.
- Anchor `/#agenda`, `#berita`, dan `#formulir` punya target id yang sesuai.
- Endpoint CSV dan unduhan lain (`/api/kelola/agenda/:id/pendaftar.csv`, `/api/dokumen/:id/unduh`, `/api/publikasi/:id/berkas`) ada di server.

## Saran perbaikan

1. Temuan 1 sampai 4: pakai pola konfirmasi dua langkah yang sudah ada di `KelolaAgenda.tsx` atau `KelolaBerita.tsx`. Tiap perubahan menyentuh satu file.
2. Temuan 5: ganti `/berkas` menjadi `/unduh` di dua file klien. Alternatifnya, tambahkan alias `/template-pengesahan/berkas` di `server/src/routes/proposals.js`. Pilih satu, jangan keduanya.
