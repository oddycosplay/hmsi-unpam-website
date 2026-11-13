// Menghapus proposal contoh uji (ID dari pembuatan contoh) beserta riwayat dan berkasnya.
// Jalankan dari folder server: node scripts/hapus-contoh-proposal.mjs
import { existsSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'
import { db } from '../src/db.js'
import { config } from '../src/config.js'

const ID = '22ed4ca9-2abc-40d2-bbf9-f16eb26e06cb'
const p = db.prepare('select id, nama_kegiatan, berkas_file from proposals where id = ?').get(ID)
if (!p) {
  console.log('Proposal contoh tidak ditemukan (mungkin sudah dihapus).')
} else {
  if (!p.nama_kegiatan.startsWith('[CONTOH UJI]')) {
    console.error('Dibatalkan: judul tidak diawali [CONTOH UJI].')
    process.exit(1)
  }
  db.prepare('delete from proposals where id = ?').run(ID)
  if (p.berkas_file) {
    const f = join(config.uploadDir, p.berkas_file)
    if (existsSync(f)) unlinkSync(f)
  }
  console.log(`Dihapus: ${p.nama_kegiatan}`)
}
