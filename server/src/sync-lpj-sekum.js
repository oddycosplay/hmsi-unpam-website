import { existsSync, readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))

// 19 item Inventaris Sekretariat resmi dari LPJ Sekretaris Umum HMSI 2025/2026 (hlm. 39-40)
const INVENTARIS_SEKUM = [
  { kode: 'HMSI-SEK-01', nama: 'Pataka Bendera', jumlah: 1, kategori: 'atribut', kondisi: 'baik', keterangan: '1 Buah · LPJ Sekum 2025/2026' },
  { kode: 'HMSI-SEK-02', nama: 'Tiang Pataka', jumlah: 4, kategori: 'atribut', kondisi: 'baik', keterangan: '4 Buah · LPJ Sekum 2025/2026' },
  { kode: 'HMSI-SEK-03', nama: 'Bendera Indonesia', jumlah: 1, kategori: 'atribut', kondisi: 'baik', keterangan: '1 Buah · LPJ Sekum 2025/2026' },
  { kode: 'HMSI-SEK-04', nama: 'Bendera HMSI', jumlah: 2, kategori: 'atribut', kondisi: 'baik', keterangan: '2 Buah · LPJ Sekum 2025/2026' },
  { kode: 'HMSI-SEK-05', nama: 'Meja', jumlah: 1, kategori: 'perlengkapan', kondisi: 'baik', keterangan: '1 Buah · LPJ Sekum 2025/2026' },
  { kode: 'HMSI-SEK-06', nama: 'Kursi', jumlah: 10, kategori: 'perlengkapan', kondisi: 'baik', keterangan: '10 Buah · LPJ Sekum 2025/2026' },
  { kode: 'HMSI-SEK-07', nama: 'Stempel', jumlah: 2, kategori: 'perlengkapan', kondisi: 'baik', keterangan: '2 Buah · LPJ Sekum 2025/2026' },
  { kode: 'HMSI-SEK-08', nama: 'Palu Sidang', jumlah: 1, kategori: 'perlengkapan', kondisi: 'baik', keterangan: '1 Buah · LPJ Sekum 2025/2026' },
  { kode: 'HMSI-SEK-09', nama: 'Kunci Ruangan', jumlah: 4, kategori: 'perlengkapan', kondisi: 'baik', keterangan: '4 Buah · LPJ Sekum 2025/2026' },
  { kode: 'HMSI-SEK-10', nama: 'Papan Tulis', jumlah: 1, kategori: 'perlengkapan', kondisi: 'baik', keterangan: '1 Buah · LPJ Sekum 2025/2026' },
  { kode: 'HMSI-SEK-11', nama: 'Kain Pel', jumlah: 1, kategori: 'perlengkapan', kondisi: 'baik', keterangan: '1 Buah · LPJ Sekum 2025/2026' },
  { kode: 'HMSI-SEK-12', nama: 'Ember', jumlah: 1, kategori: 'perlengkapan', kondisi: 'baik', keterangan: '1 Buah · LPJ Sekum 2025/2026' },
  { kode: 'HMSI-SEK-13', nama: 'Bingkai Mading', jumlah: 2, kategori: 'perlengkapan', kondisi: 'baik', keterangan: '2 Buah · LPJ Sekum 2025/2026' },
  { kode: 'HMSI-SEK-14', nama: 'Bindex', jumlah: 2, kategori: 'dokumen', kondisi: 'baik', keterangan: '2 Buah · LPJ Sekum 2025/2026' },
  { kode: 'HMSI-SEK-15', nama: 'Tempat Sampah', jumlah: 1, kategori: 'perlengkapan', kondisi: 'baik', keterangan: '1 Buah · LPJ Sekum 2025/2026' },
  { kode: 'HMSI-SEK-16', nama: 'Lemari', jumlah: 1, kategori: 'perlengkapan', kondisi: 'baik', keterangan: '1 Buah · LPJ Sekum 2025/2026' },
  { kode: 'HMSI-SEK-17', nama: 'Photobooth', jumlah: 1, kategori: 'perlengkapan', kondisi: 'baik', keterangan: '1 Buah · LPJ Sekum 2025/2026' },
  { kode: 'HMSI-SEK-18', nama: 'Isi Tinta Stempel', jumlah: 1, kategori: 'perlengkapan', kondisi: 'baik', keterangan: '1 Buah · LPJ Sekum 2025/2026' },
  { kode: 'HMSI-SEK-19', nama: 'Stop Kontak', jumlah: 1, kategori: 'elektronik', kondisi: 'baik', keterangan: '1 Buah · LPJ Sekum 2025/2026' },
]

function buatSlug(teks) {
  return String(teks || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'surat'
}

export function ensureArchivesColumns(db) {
  const cols = db.prepare("PRAGMA table_info('archives')").all().map((c) => c.name)
  if (!cols.includes('pihak')) {
    db.exec("ALTER TABLE archives ADD COLUMN pihak TEXT DEFAULT ''")
  }
}

export function syncLpjSekum(db) {
  ensureArchivesColumns(db)

  const sekumUser = db
    .prepare("SELECT id, nama FROM users WHERE jabatan = 'sekum' ORDER BY id LIMIT 1")
    .get() || db.prepare("SELECT id, nama FROM users WHERE role = 'admin' ORDER BY id LIMIT 1").get()
  const pembuatId = sekumUser ? String(sekumUser.id) : 'system'
  const pembuatNama = sekumUser?.nama || 'Sekretaris Umum'

  // 1. Sinkronisasi Inventaris Sekretariat (19 barang) ke aset_barang & aset_mutasi
  const cekBarang = db.prepare('SELECT id FROM aset_barang WHERE kode_aset = ?')
  const insBarang = db.prepare(`
    INSERT INTO aset_barang (id, kode_aset, nama_barang, kategori, jumlah_total, jumlah_tersedia, kondisi, lokasi, keterangan, pembuat_id, pembuat_nama)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'Sekretariat HMSI Lt.09 Gedung B', ?, ?, ?)
  `)
  const insMutasi = db.prepare(`
    INSERT INTO aset_mutasi (id, aset_id, jenis, jumlah, tanggal, pihak, bidang_peminjam, status, catatan, pencatat_id, pencatat_nama)
    VALUES (?, ?, 'masuk', ?, '2026-12-01', 'Inventaris Sekretariat LPJ 2025/2026', 'BPH', 'selesai', ?, ?, ?)
  `)

  for (const item of INVENTARIS_SEKUM) {
    if (cekBarang.get(item.kode)) continue
    const asetId = randomUUID()
    insBarang.run(
      asetId,
      item.kode,
      item.nama,
      item.kategori,
      item.jumlah,
      item.jumlah,
      item.kondisi,
      item.keterangan,
      pembuatId,
      pembuatNama,
    )
    insMutasi.run(randomUUID(), asetId, item.jumlah, item.keterangan, pembuatId, pembuatNama)
  }

  // 2. Sinkronisasi Surat Masuk & Surat Keluar LPJ Sekum 2025/2026 ke tabel archives
  const gzPath = join(__dirname, 'data', 'lpj-sekum-surat.json.gz')
  const jsonPath = join(__dirname, 'data', 'lpj-sekum-surat.json')
  // Data surat memuat nama orang: tidak ada di repo publik, hanya di komputer/server
  if (!existsSync(gzPath) && !existsSync(jsonPath)) return
  const rawJson = existsSync(gzPath)
    ? gunzipSync(readFileSync(gzPath)).toString('utf8')
    : readFileSync(jsonPath, 'utf8')
  const { surat_masuk: suratMasuk = [], surat_keluar: suratKeluar = [] } = JSON.parse(rawJson)

  const existingKeys = new Set(
    db
      .prepare('SELECT type, nomor_surat, title FROM archives')
      .all()
      .map((r) => `${r.type}|${r.nomor_surat || ''}|${r.title}`),
  )

  const insArchive = db.prepare(`
    INSERT INTO archives (title, slug, perihal, nomor_surat, type, file, pihak)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `)

  const insertBatch = (rows, typeLabel) => {
    for (let i = 0; i < rows.length; i += 1) {
      const r = rows[i]
      const title = `${r.perihal} (${r.nomor_surat})`
      const key = `${typeLabel}|${r.nomor_surat}|${title}`
      if (existingKeys.has(key)) continue
      existingKeys.add(key)
      insArchive.run(
        title,
        `${buatSlug(r.nomor_surat)}-${i + 1}`,
        r.perihal,
        r.nomor_surat,
        typeLabel,
        'Arsip LPJ Sekum 2025/2026',
        r.pihak || '',
      )
    }
  }

  insertBatch(suratMasuk, 'Surat Masuk')
  insertBatch(suratKeluar, 'Surat Keluar')
}
