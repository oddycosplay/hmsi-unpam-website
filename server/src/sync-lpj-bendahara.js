import { existsSync, readFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))

export function ensureKasTables(db) {
  db.exec(`
create table if not exists kas_transaksi (
  id text primary key,
  kode_lpj text not null default '',
  bulan text not null default '',
  tanggal text not null,
  keterangan text not null,
  jenis text not null check (jenis in ('debit','kredit')),
  jumlah integer not null default 0,
  metode text not null default '',
  sumber text not null default 'bendahara',
  pencatat_id text references users(id) on delete set null,
  pencatat_nama text not null default '',
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists idx_kas_transaksi_tanggal on kas_transaksi(tanggal);

create table if not exists rab_realisasi (
  id text primary key,
  kode_lpj text not null default '',
  bidang text not null,
  kegiatan text not null,
  biaya integer not null default 0,
  periode text not null default '2026/2027',
  keterangan text not null default '',
  pencatat_id text references users(id) on delete set null,
  pencatat_nama text not null default '',
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

create table if not exists kas_kegiatan_item (
  id text primary key,
  kode_lpj text not null default '',
  kegiatan text not null,
  divisi text not null default '',
  uraian text not null,
  satuan text not null default '',
  volume text not null default '',
  harga_satuan integer not null default 0,
  jumlah integer not null default 0,
  halaman integer not null default 0,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

create table if not exists kas_bukti (
  id text primary key,
  kode_lpj text not null default '',
  halaman integer not null default 0,
  judul text not null,
  file_url text not null,
  keterangan text not null default '',
  pencatat_nama text not null default '',
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
`)
}

export function syncLpjBendahara(db) {
  ensureKasTables(db)

  // Pastikan laporan internal LPJ Bendahara tidak pernah berstatus terbit/eksternal
  if (!db.prepare("SELECT 1 FROM pragma_table_info('dana') WHERE name = 'lingkup'").get()) {
    db.exec("ALTER TABLE dana ADD COLUMN lingkup TEXT NOT NULL DEFAULT 'eksternal'")
  }
  db.prepare(`
    UPDATE dana
    SET lingkup = 'internal',
        status = 'draf',
        updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
    WHERE info_rekening = 'Arsip LPJ Bendahara Umum 2026/2027'
       OR judul LIKE 'LPJ Keuangan Kegiatan%'
  `).run()

  // Baris lama menunjuk berkas publik; arahkan ke jalur yang wajib login.
  db.prepare(
    "UPDATE kas_bukti SET file_url = replace(file_url, '/lpj-bendahara-bukti/', '/api/kelola/kas/bukti-berkas/') WHERE file_url LIKE '/lpj-bendahara-bukti/%'",
  ).run()

  const bendUser = db
    .prepare("SELECT id, nama FROM users WHERE jabatan = 'bendahara' ORDER BY id LIMIT 1")
    .get() || db.prepare("SELECT id, nama FROM users WHERE role = 'admin' ORDER BY id LIMIT 1").get()
  const pembuatId = bendUser ? String(bendUser.id) : null
  const pembuatNama = bendUser?.nama || 'Bendahara Umum'

  // 1-3. Sinkronisasi Buku Kas, RAB, dan LPJ Kegiatan dari berkas lokal/server (tidak masuk repo publik)
  const kasPath = join(__dirname, 'data', 'lpj-bendahara-kas.json')
  if (existsSync(kasPath)) {
    try {
      const { kas = [], rab = [], kegiatanDana = [] } = JSON.parse(readFileSync(kasPath, 'utf8'))

      const cekKas = db.prepare('SELECT id FROM kas_transaksi WHERE kode_lpj = ?')
      const insKas = db.prepare(`
        INSERT INTO kas_transaksi (id, kode_lpj, bulan, tanggal, keterangan, jenis, jumlah, metode, sumber, pencatat_id, pencatat_nama)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'lpj_2026', ?, ?)
      `)
      for (const row of kas) {
        if (cekKas.get(row.kode)) continue
        insKas.run(
          randomUUID(),
          row.kode,
          row.bulan,
          row.tanggal,
          row.keterangan,
          row.jenis,
          row.jumlah,
          row.metode,
          pembuatId,
          pembuatNama,
        )
      }

      const cekRab = db.prepare('SELECT id FROM rab_realisasi WHERE kode_lpj = ?')
      const insRab = db.prepare(`
        INSERT INTO rab_realisasi (id, kode_lpj, bidang, kegiatan, biaya, periode, keterangan, pencatat_id, pencatat_nama)
        VALUES (?, ?, ?, ?, ?, '2026/2027', ?, ?, ?)
      `)
      for (const row of rab) {
        if (cekRab.get(row.kode)) continue
        insRab.run(
          randomUUID(),
          row.kode,
          row.bidang,
          row.kegiatan,
          row.biaya,
          row.keterangan,
          pembuatId,
          pembuatNama,
        )
      }

      const cekDana = db.prepare('SELECT id FROM dana WHERE judul = ?')
      const insDana = db.prepare(`
        INSERT INTO dana (id, judul, deskripsi, target, mulai, selesai, info_rekening, ditutup, status, lingkup, penulis_id)
        VALUES (?, ?, ?, ?, ?, ?, 'Arsip LPJ Bendahara Umum 2026/2027', 1, 'draf', 'internal', ?)
      `)
      const insMutasi = db.prepare(`
        INSERT INTO dana_mutasi (id, dana_id, jenis, tanggal, pihak, jumlah, keterangan, tampil_nama)
        VALUES (?, ?, ?, ?, ?, ?, ?, 1)
      `)
      for (const keg of kegiatanDana) {
        if (cekDana.get(keg.judul)) continue
        const danaId = randomUUID()
        insDana.run(danaId, keg.judul, keg.deskripsi, keg.target, keg.mulai, keg.selesai, pembuatId)
        for (const m of keg.pemasukan || []) {
          insMutasi.run(randomUUID(), danaId, 'masuk', m.tanggal, m.pihak, m.jumlah, m.ket)
        }
        for (const m of keg.pengeluaran || []) {
          insMutasi.run(randomUUID(), danaId, 'keluar', m.tanggal, m.pihak, m.jumlah, m.ket)
        }
      }
    } catch (e) {
      console.error('[sync-lpj-bendahara kas] dilewati:', e.message)
    }
  }

  // 4. Sinkronisasi rincian item pengeluaran kegiatan LPJ dari berkas lokal/server
  const detailPath = join(__dirname, 'data', 'lpj-bendahara-detail.json')
  if (existsSync(detailPath)) {
    try {
      const detailRows = JSON.parse(readFileSync(detailPath, 'utf8'))
      const cekDetail = db.prepare('SELECT id FROM kas_kegiatan_item WHERE kode_lpj = ?')
      const insDetail = db.prepare(`
        INSERT INTO kas_kegiatan_item (id, kode_lpj, kegiatan, divisi, uraian, satuan, volume, harga_satuan, jumlah, halaman)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      for (const d of detailRows) {
        if (cekDetail.get(d.kode)) continue
        insDetail.run(randomUUID(), d.kode, d.kegiatan, d.divisi || '', d.uraian, d.satuan || '', d.volume || '', d.hargaSatuan || 0, d.jumlah || 0, d.halaman || 0)
      }
    } catch (e) {
      console.error('[sync-lpj-bendahara detail] dilewati:', e.message)
    }
  }

  // 5. Sinkronisasi bukti screenshot/nota pengeluaran LPJ dari berkas lokal/server
  const buktiPath = join(__dirname, 'data', 'lpj-bendahara-bukti.json')
  if (existsSync(buktiPath)) {
    try {
      const buktiRows = JSON.parse(readFileSync(buktiPath, 'utf8'))
      const cekBukti = db.prepare('SELECT id FROM kas_bukti WHERE kode_lpj = ?')
      const insBukti = db.prepare(`
        INSERT INTO kas_bukti (id, kode_lpj, halaman, judul, file_url, keterangan, pencatat_nama)
        VALUES (?, ?, ?, ?, ?, 'Lampiran Bukti LPJ Bendahara Umum 2026/2027', ?)
      `)
      for (const b of buktiRows) {
        if (cekBukti.get(b.kode)) continue
        insBukti.run(randomUUID(), b.kode, b.halaman || 0, b.judul, b.fileUrl, pembuatNama)
      }
    } catch (e) {
      console.error('[sync-lpj-bendahara bukti] dilewati:', e.message)
    }
  }
}
