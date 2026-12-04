// Sinkronisasi status terlaksana Program Kerja berdasarkan dokumentasi Galeri (album) dan Berita (berita).
import { db } from './db.js'

export const hitungPeriode = (tgl) => {
  if (!tgl || tgl.length < 7) return ''
  const y = Number.parseInt(tgl.slice(0, 4), 10)
  const m = Number.parseInt(tgl.slice(5, 7), 10)
  if (Number.isNaN(y) || Number.isNaN(m)) return ''
  return m >= 7 ? `${y}-${y + 1}` : `${y - 1}-${y}`
}

const STOP = new Set(['hmsi', 'unpam', 'bersama', 'dengan', 'dan', 'di', 'ke', 'dari', 'untuk', 'the', 'with', 'of', 'in', 'tahun', 'periode', 'kegiatan', 'program', 'kerja', 'hima', 'mahasiswa', 'sistem', 'informasi'])

export const normTeks = (s) =>
  String(s ?? '')
    .toLowerCase()
    .replace(/\bseason\b/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const kataKunci = (s) => normTeks(s).split(' ').filter((w) => w.length >= 2 && !STOP.has(w))

const cocokNama = (prokerNama, docNama) => {
  const np = normTeks(prokerNama)
  const nd = normTeks(docNama)
  if (!np || !nd) return false
  if (np === nd) return true
  if (np.length >= 5 && (nd.includes(np) || np.includes(nd))) return true
  const kp = kataKunci(prokerNama)
  const kd = new Set(kataKunci(docNama))
  if (kp.length === 0) return false
  const cocok = kp.filter((w) => kd.has(w)).length
  if (kp.length === 1) return cocok === 1 && kp[0].length >= 4
  return cocok >= Math.ceil(kp.length * 0.65)
}

export function muatDokumentasiTerbit() {
  const berita = db
    .prepare(
      `select id, judul, ringkasan, isi, album_id,
              coalesce(nullif(tanggal, ''), substr(terbit_at, 1, 10)) as tgl
       from berita
       where status = 'terbit' and kategori = 'kegiatan'`,
    )
    .all()
  const album = db
    .prepare(
      `select id, nama, bidang, tanggal, deskripsi
       from album
       where status = 'terbit'`,
    )
    .all()
  return { berita, album }
}

/**
 * Mencari apakah sebuah program kerja sudah memiliki dokumentasi terlaksana di Berita atau Galeri.
 * Mengembalikan { terlaksana, beritaId, albumId, tanggalDok } atau null.
 */
export function cariDokumentasiProker(proker, dok) {
  if (!proker || proker.batal) return null
  if (String(proker.nama ?? '').startsWith('[CONTOH UJI]')) return null
  const tglProker = proker.tanggal ?? proker.p_tanggal ?? null

  let beritaMatch = null
  for (const b of dok.berita) {
    if (!cocokNama(proker.nama, b.judul)) continue
    if (tglProker && b.tgl && tglProker === b.tgl) {
      beritaMatch = b
      break
    }
    if (b.tgl && hitungPeriode(b.tgl) === proker.periode) {
      beritaMatch = b
      break
    }
  }

  let albumMatch = null
  for (const al of dok.album) {
    if (!cocokNama(proker.nama, al.nama)) continue
    if (tglProker && al.tanggal && tglProker === al.tanggal) {
      albumMatch = al
      break
    }
    if (al.tanggal && hitungPeriode(al.tanggal) === proker.periode) {
      albumMatch = al
      break
    }
  }

  if (!beritaMatch && !albumMatch) return null
  return {
    terlaksana: true,
    beritaId: beritaMatch?.id ?? undefined,
    albumId: albumMatch?.id ?? beritaMatch?.album_id ?? undefined,
    tanggalDok: tglProker ?? beritaMatch?.tgl ?? albumMatch?.tanggal ?? undefined,
  }
}
