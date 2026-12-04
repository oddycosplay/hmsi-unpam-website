# Git Push & Release Tag Workflow Rules

1. **Alur Branch Wajib:** Setiap pembaruan yang dikerjakan di Antigravity maupun Claude wajib di-push ke branch `dev` terlebih dahulu sebelum masuk ke branch produksi (`main`).
2. **Release Tag Produksi:** Setiap kali ada pembaruan yang dipromosikan/di-push ke branch produksi (`main`), wajib membuat dan mem-push **Release Tag** berurutan (misalnya `v0.2.0`, dst.) sebagai penanda rilis tahap produksi.
3. **Verifikasi Sebelum Push:** Jalankan `npm run typecheck` dan pengujian terkait sebelum commit/push ke `dev` maupun `main`.
