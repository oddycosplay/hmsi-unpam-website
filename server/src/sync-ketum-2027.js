import { fileURLToPath } from 'node:url'

/**
 * Sinkronisasi idempoten untuk:
 * 1. Hasil pemilihan Ketua Umum 2027/2028 (Azril Pujangga terpilih)
 * 2. Pengumuman & artikel berita terpilihnya Ketua Umum
 * 3. Struktur kepengurusan periode 2027/2028 (Ketua Umum: Azril Pujangga)
 * 4. Galeri video recap pengurus periode 2026/2027
 */
export function syncKetum2027(db) {
  const ts = new Date().toISOString()

  // Pastikan kolom video_url & thumbnail_url tersedia pada video_galeri
  try {
    const cols = db.prepare('pragma table_info(video_galeri)').all().map((c) => c.name)
    if (!cols.includes('video_url')) db.exec('alter table video_galeri add column video_url text')
    if (!cols.includes('thumbnail_url')) db.exec('alter table video_galeri add column thumbnail_url text')
  } catch {
    /* abaikan bila tabel belum dibuat */
  }

  const penulis = db.prepare("select id from users where role = 'pengurus' order by created_at limit 1").get()
  const penulisId = penulis?.id ?? null

  // 1. Tahapan Hasil Pemilihan & Hasil Calon Pemilihan
  db.prepare(
    `insert into tahapan_pemilihan (id, nama, urutan, mulai, selesai, keterangan, status, updated_at)
     values (?, ?, ?, ?, ?, ?, 'terbit', ?)
     on conflict(id) do update set
       nama = excluded.nama,
       urutan = excluded.urutan,
       mulai = excluded.mulai,
       selesai = excluded.selesai,
       keterangan = excluded.keterangan,
       status = 'terbit',
       updated_at = excluded.updated_at`,
  ).run(
    'tahap-hasil-pemilihan-2026-2027',
    'Pengumuman Hasil Pemilihan Ketua Umum',
    70,
    '2026-12-07',
    '2026-12-09',
    'Penetapan dan pengumuman resmi Ketua Umum HMSI Universitas Pamulang Periode 2027/2028 terpilih.',
    ts,
  )

  const upsertHasil = db.prepare(
    `insert into hasil_calon_pemilihan (id, nama, suara_online, suara_offline, terpilih, urutan, status, updated_at)
     values (?, ?, null, null, ?, ?, 'terbit', ?)
     on conflict(id) do update set
       nama = excluded.nama,
       terpilih = excluded.terpilih,
       urutan = excluded.urutan,
       status = 'terbit',
       updated_at = excluded.updated_at`,
  )
  upsertHasil.run('hasil-01-alfasadan-2027', '01 - ALFASADAN REDHO FAHLEVI', 0, 1, ts)
  upsertHasil.run('hasil-02-azril-2027', '02 - AZRIL PUJANGGA', 1, 2, ts)

  // 2. Pengumuman
  const isiPengumuman = [
    '✨ SELAMAT & SUKSES! ✨',
    '',
    'Keluarga besar HMSI mengucapkan selamat kepada Azril Pujangga atas terpilihnya sebagai Ketua Umum HMSI Universitas Pamulang.',
    '',
    'Semoga amanah dalam mengemban tanggung jawab, membawa semangat baru, serta menjadikan HMSI semakin solid, progresif, dan penuh prestasi.',
    '',
    'Satu kepemimpinan, sejuta harapan, menuju HMSI yang lebih baik! ❤️',
    '#BerjayaHMSI',
  ].join('\n')

  db.prepare(
    `insert into pengumuman (id, judul, isi, penting, berlaku_sampai, status, terbit_at, penulis_id, updated_at, gambar_url)
     values (?, ?, ?, 1, '2027-12-31', 'terbit', ?, ?, ?, ?)
     on conflict(id) do update set
       judul = excluded.judul,
       isi = excluded.isi,
       penting = 1,
       berlaku_sampai = excluded.berlaku_sampai,
       status = 'terbit',
       gambar_url = excluded.gambar_url,
       updated_at = excluded.updated_at`,
  ).run(
    'pengumuman-azril-ketum-2027-2028',
    'Selamat & Sukses! Azril Pujangga Terpilih Sebagai Ketua Umum HMSI UNPAM Periode 2027/2028',
    isiPengumuman,
    '2026-12-09T08:00:00.000Z',
    penulisId,
    ts,
    '/uploads/gambar/azril-pujangga-ketum-2027-2028.webp',
  )

  // 3. Artikel Berita
  const isiBerita = [
    '✨ SELAMAT & SUKSES! ✨',
    '',
    'Keluarga besar Himpunan Mahasiswa Sistem Informasi (HMSI) Universitas Pamulang mengucapkan selamat kepada Azril Pujangga atas terpilihnya sebagai Ketua Umum HMSI Universitas Pamulang Periode 2027/2028.',
    '',
    'Semoga amanah dalam mengemban tanggung jawab, membawa semangat baru, serta menjadikan HMSI semakin solid, progresif, dan penuh prestasi.',
    '',
    'Satu kepemimpinan, sejuta harapan, menuju HMSI yang lebih baik! ❤️',
    '',
    '#BerjayaHMSI',
  ].join('\n')

  db.prepare(
    `insert into berita (id, judul, ringkasan, isi, kategori, status, penulis_id, terbit_at, created_at, updated_at, foto, tanggal, lokasi)
     values (?, ?, ?, ?, 'kegiatan', 'terbit', ?, ?, ?, ?, ?, '2026-12-09', 'Universitas Pamulang')
     on conflict(id) do update set
       judul = excluded.judul,
       ringkasan = excluded.ringkasan,
       isi = excluded.isi,
       status = 'terbit',
       foto = excluded.foto,
       tanggal = excluded.tanggal,
       lokasi = excluded.lokasi,
       updated_at = excluded.updated_at`,
  ).run(
    'berita-azril-ketum-2027-2028',
    'Selamat & Sukses! Azril Pujangga Terpilih Sebagai Ketua Umum HMSI UNPAM Periode 2027/2028',
    'Keluarga besar HMSI mengucapkan selamat kepada Azril Pujangga atas terpilihnya sebagai Ketua Umum HMSI Universitas Pamulang Periode 2027/2028.',
    isiBerita,
    penulisId,
    '2026-12-09T08:00:00.000Z',
    '2026-12-09T08:00:00.000Z',
    ts,
    '["hero-periode-2026-2027.webp","azril-pujangga-ketum-2027-2028.webp"]',
  )

  // 4. Struktur Periode 2027-2028 (Azril Pujangga sebagai Ketua Umum)
  db.prepare(
    `insert into struktur (id, nama, jabatan, bidang, departemen, periode, urutan, status, updated_at, foto)
     values (?, 'Azril Pujangga', 'Ketua Umum', 'BPH', '', '2027-2028', 1, 'terbit', ?, ?)
     on conflict(id) do update set
       nama = excluded.nama,
       jabatan = excluded.jabatan,
       bidang = excluded.bidang,
       periode = excluded.periode,
       urutan = excluded.urutan,
       status = 'terbit',
       foto = excluded.foto,
       updated_at = excluded.updated_at`,
  ).run('struktur-2027-2028-ketum-azril', ts, 'azril-pujangga-ketum-2027-2028.webp')

  // 5. Galeri Video Recap Pengurus Periode 2026/2027
  db.prepare(
    `insert into video_galeri (id, judul, drive_url, drive_id, video_url, thumbnail_url, bidang, jenis, tanggal, deskripsi, status, penulis_id, created_at, updated_at)
     values (?, ?, '', '', ?, ?, 'BPH', 'internal', '2026-12-07', ?, 'terbit', ?, ?, ?)
     on conflict(id) do update set
       judul = excluded.judul,
       video_url = excluded.video_url,
       thumbnail_url = excluded.thumbnail_url,
       bidang = excluded.bidang,
       jenis = excluded.jenis,
       tanggal = excluded.tanggal,
       deskripsi = excluded.deskripsi,
       status = 'terbit',
       updated_at = excluded.updated_at`,
  ).run(
    'video-recap-pengurus-2026-2027',
    'Recap Pengurus HMSI UNPAM Periode 2026/2027',
    '/video/recap-pengurus-2026-2027.mp4',
    '/hero-periode-2026-2027.webp',
    'Video recap perjalanan dan kebersamaan pengurus HMSI Universitas Pamulang Periode 2026/2027.',
    penulisId,
    '2026-12-07T12:26:09.000Z',
    ts,
  )
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { db } = await import('./db.js')
  syncKetum2027(db)
  console.log('syncKetum2027 selesai.')
}
