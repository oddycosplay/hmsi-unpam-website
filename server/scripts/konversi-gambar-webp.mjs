// Mengubah gambar PNG/JPG yang sudah tersimpan menjadi WebP, lalu memperbarui nama berkas di database.
// Jalankan sekali. Mode uji hanya menampilkan daftar tanpa mengubah apa pun:
//   node scripts/konversi-gambar-webp.mjs --uji
//   node scripts/konversi-gambar-webp.mjs
// Berkas lama dihapus hanya setelah baris database berhasil diperbarui.
import { readFileSync } from 'node:fs'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { db } from '../src/db.js'
import { detectImage, imageDir, removeImage, saveImage } from '../src/upload.js'

// Setiap kolom yang menyimpan nama berkas gambar di folder gambar.
const KOLOM = [
  ['mitra', 'logo_file'],
  ['usaha', 'foto_file'],
  ['foto_album', 'file'],
  ['struktur', 'foto'],
]

const uji = process.argv.includes('--uji')
let berhasil = 0
let lewati = 0
let gagal = 0

for (const [tabel, kolom] of KOLOM) {
  const baris = db
    .prepare(
      `select rowid as rid, ${kolom} as berkas from ${tabel}
       where ${kolom} is not null and (lower(${kolom}) like '%.png' or lower(${kolom}) like '%.jpg' or lower(${kolom}) like '%.jpeg')`,
    )
    .all()

  for (const b of baris) {
    const lama = join(imageDir, b.berkas)
    if (!existsSync(lama)) {
      lewati++
      console.log(`lewati (berkas tidak ada): ${tabel}.${kolom} = ${b.berkas}`)
      continue
    }
    if (uji) {
      console.log(`akan diubah: ${tabel}.${kolom} = ${b.berkas}`)
      continue
    }
    try {
      const buf = readFileSync(lama)
      const type = detectImage(buf)
      if (!type) throw new Error('isi berkas bukan PNG atau JPEG')
      const baru = await saveImage(buf, type)
      if (!baru) throw new Error('konversi gagal')
      db.prepare(`update ${tabel} set ${kolom} = ? where rowid = ?`).run(baru, b.rid)
      removeImage(b.berkas)
      berhasil++
      console.log(`diubah: ${tabel}.${kolom} ${b.berkas} -> ${baru}`)
    } catch (err) {
      gagal++
      console.log(`gagal: ${tabel}.${kolom} ${b.berkas}: ${err.message}`)
    }
  }
}

console.log(uji ? 'Mode uji selesai, tidak ada yang diubah.' : `Selesai. Diubah: ${berhasil}, dilewati: ${lewati}, gagal: ${gagal}.`)
