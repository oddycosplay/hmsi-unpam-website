import { readFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))

// Rincian Administrasi / Buku Kas HMSI 2026/2027 (LPJ Bendahara Umum hlm. 45-47)
const KAS_LPJ_2026 = [
  { kode: 'LPJ-KAS-01', bulan: 'FEBRUARI', tanggal: '2026-02-09', keterangan: 'Saldo kas Periode 2025/2026', jenis: 'debit', jumlah: 993587, metode: 'KLIK' },
  { kode: 'LPJ-KAS-02', bulan: 'MARET', tanggal: '2026-03-11', keterangan: 'Rakasi', jenis: 'kredit', jumlah: 200000, metode: 'tf' },
  { kode: 'LPJ-KAS-03', bulan: 'MARET', tanggal: '2026-03-11', keterangan: 'Materai', jenis: 'kredit', jumlah: 24000, metode: 'tf' },
  { kode: 'LPJ-KAS-04', bulan: 'MARET', tanggal: '2026-03-13', keterangan: 'Reimburse Sekum', jenis: 'kredit', jumlah: 144500, metode: 'tf' },
  { kode: 'LPJ-KAS-05', bulan: 'MARET', tanggal: '2026-03-15', keterangan: 'Ormawa', jenis: 'kredit', jumlah: 50000, metode: 'cash' },
  { kode: 'LPJ-KAS-06', bulan: 'MARET', tanggal: '2026-03-08', keterangan: 'Pembelian kertas A4 (Sekret)', jenis: 'kredit', jumlah: 50000, metode: 'cash' },
  { kode: 'LPJ-KAS-07', bulan: 'MARET', tanggal: '2026-03-08', keterangan: 'Reimburse raker', jenis: 'kredit', jumlah: 57000, metode: 'cash,TF' },
  { kode: 'LPJ-KAS-08', bulan: 'APRIL', tanggal: '2026-04-15', keterangan: 'Interconnect', jenis: 'kredit', jumlah: 98000, metode: 'cash' },
  { kode: 'LPJ-KAS-09', bulan: 'APRIL', tanggal: '2026-04-04', keterangan: 'Materai', jenis: 'kredit', jumlah: 36000, metode: 'cash' },
  { kode: 'LPJ-KAS-10', bulan: 'APRIL', tanggal: '2026-04-17', keterangan: 'Rahar', jenis: 'kredit', jumlah: 143000, metode: 'cash' },
  { kode: 'LPJ-KAS-11', bulan: 'APRIL', tanggal: '2026-04-23', keterangan: 'Impact SI', jenis: 'kredit', jumlah: 450000, metode: 'cash' },
  { kode: 'LPJ-KAS-12', bulan: 'APRIL', tanggal: '2026-03-08', keterangan: 'HTM Pelunasan Baju PDL GS', jenis: 'debit', jumlah: 6000000, metode: 'cash,tf' },
  { kode: 'LPJ-KAS-13', bulan: 'APRIL', tanggal: '2026-04-23', keterangan: 'Pelunasan PDL', jenis: 'kredit', jumlah: 4806000, metode: 'TF' },
  { kode: 'LPJ-KAS-14', bulan: 'MEI', tanggal: '2026-05-19', keterangan: 'Interconnect Hima', jenis: 'kredit', jumlah: 75000, metode: 'cash' },
  { kode: 'LPJ-KAS-15', bulan: 'MEI', tanggal: '2026-05-22', keterangan: 'Reimburse Materai LPJ', jenis: 'kredit', jumlah: 48000, metode: 'cash' },
  { kode: 'LPJ-KAS-16', bulan: 'JUNI', tanggal: '2026-06-11', keterangan: 'Pengeluaran Shastech Season 1 (Kas)', jenis: 'kredit', jumlah: 600000, metode: 'cash' },
  { kode: 'LPJ-KAS-17', bulan: 'JUNI', tanggal: '2026-06-14', keterangan: 'Sisa Sastech I', jenis: 'debit', jumlah: 507500, metode: '' },
  { kode: 'LPJ-KAS-18', bulan: 'JUNI', tanggal: '2026-06-05', keterangan: 'MPP', jenis: 'kredit', jumlah: 986000, metode: 'cash' },
  { kode: 'LPJ-KAS-19', bulan: 'JUNI', tanggal: '2026-06-13', keterangan: 'Pengeluaran MB', jenis: 'kredit', jumlah: 46000, metode: 'tf' },
  { kode: 'LPJ-KAS-20', bulan: 'JULI', tanggal: '2026-07-18', keterangan: 'Rahar', jenis: 'kredit', jumlah: 70000, metode: 'tf' },
  { kode: 'LPJ-KAS-21', bulan: 'JULI', tanggal: '2026-07-26', keterangan: 'Insight Class', jenis: 'kredit', jumlah: 100000, metode: 'tf' },
  { kode: 'LPJ-KAS-22', bulan: 'AGUSTUS', tanggal: '2026-08-26', keterangan: 'PKKMB (Pemasukan)', jenis: 'debit', jumlah: 600000, metode: 'cash' },
  { kode: 'LPJ-KAS-23', bulan: 'AGUSTUS', tanggal: '2026-08-26', keterangan: 'PKKMB (Pengeluaran)', jenis: 'kredit', jumlah: 471000, metode: 'cash' },
  { kode: 'LPJ-KAS-24', bulan: 'AGUSTUS', tanggal: '2026-08-26', keterangan: 'Dies Natalis Himtif', jenis: 'kredit', jumlah: 40000, metode: 'cash' },
  { kode: 'LPJ-KAS-25', bulan: 'AGUSTUS', tanggal: '2026-08-11', keterangan: 'Banner Oprec', jenis: 'kredit', jumlah: 70000, metode: 'cash' },
  { kode: 'LPJ-KAS-26', bulan: 'AGUSTUS', tanggal: '2026-08-05', keterangan: 'Rapat Persiapan LDKO', jenis: 'kredit', jumlah: 35000, metode: 'cash' },
  { kode: 'LPJ-KAS-27', bulan: 'AGUSTUS', tanggal: '2026-08-23', keterangan: 'Perlengkapan PKKMB', jenis: 'kredit', jumlah: 63000, metode: 'cash' },
  { kode: 'LPJ-KAS-28', bulan: 'SEPTEMBER', tanggal: '2026-09-16', keterangan: 'Kertas HVS', jenis: 'kredit', jumlah: 45000, metode: 'cash' },
  { kode: 'LPJ-KAS-29', bulan: 'SEPTEMBER', tanggal: '2026-09-16', keterangan: 'Banner Pleno', jenis: 'kredit', jumlah: 26000, metode: 'cash' },
  { kode: 'LPJ-KAS-30', bulan: 'SEPTEMBER', tanggal: '2026-09-17', keterangan: 'Konsumsi Pleno', jenis: 'kredit', jumlah: 32000, metode: 'tf' },
  { kode: 'LPJ-KAS-31', bulan: 'SEPTEMBER', tanggal: '2026-09-25', keterangan: 'Acara Kajian', jenis: 'kredit', jumlah: 75000, metode: 'tf' },
  { kode: 'LPJ-KAS-32', bulan: 'OKTOBER', tanggal: '2026-10-10', keterangan: 'Lanyard HMSI', jenis: 'kredit', jumlah: 229000, metode: 'tf' },
  { kode: 'LPJ-KAS-33', bulan: 'OKTOBER', tanggal: '2026-10-10', keterangan: 'Lungsuran LDKO 1', jenis: 'kredit', jumlah: 400000, metode: 'cash' },
  { kode: 'LPJ-KAS-34', bulan: 'OKTOBER', tanggal: '2026-10-10', keterangan: 'Konsumsi PPLDK & PPMLDK', jenis: 'kredit', jumlah: 95000, metode: 'cash' },
  { kode: 'LPJ-KAS-35', bulan: 'NOVEMBER', tanggal: '2026-11-01', keterangan: 'LDKO HMSI VIII (Sisa)', jenis: 'debit', jumlah: 2906713, metode: 'tf' },
  { kode: 'LPJ-KAS-36', bulan: 'NOVEMBER', tanggal: '2026-11-01', keterangan: 'Lungsuran Inaugurasi Lebah', jenis: 'kredit', jumlah: 1800000, metode: 'cash' },
  { kode: 'LPJ-KAS-37', bulan: 'NOVEMBER', tanggal: '2026-11-01', keterangan: 'Inaugurasi Lebah (Sisa)', jenis: 'debit', jumlah: 551000, metode: 'cash' },
  { kode: 'LPJ-KAS-38', bulan: 'NOVEMBER', tanggal: '2026-11-05', keterangan: 'Follow up materi (konsumsi pemateri)', jenis: 'kredit', jumlah: 5500, metode: 'cash' },
  { kode: 'LPJ-KAS-39', bulan: 'NOVEMBER', tanggal: '2026-11-07', keterangan: 'Follow up materi (konsumsi pemateri)', jenis: 'kredit', jumlah: 35000, metode: 'cash' },
  { kode: 'LPJ-KAS-40', bulan: 'NOVEMBER', tanggal: '2026-11-23', keterangan: 'Podcast HMSI', jenis: 'kredit', jumlah: 70000, metode: 'tf' },
  { kode: 'LPJ-KAS-41', bulan: 'NOVEMBER', tanggal: '2026-11-25', keterangan: 'Lungsuran pertama Mubes', jenis: 'kredit', jumlah: 100000, metode: 'tf' },
  { kode: 'LPJ-KAS-42', bulan: 'NOVEMBER', tanggal: '2026-11-25', keterangan: 'Kertas HVS (Sekret)', jenis: 'kredit', jumlah: 55000, metode: 'cash' },
  { kode: 'LPJ-KAS-43', bulan: 'NOVEMBER', tanggal: '2026-11-28', keterangan: 'Lungsuran kedua Mubes', jenis: 'kredit', jumlah: 802000, metode: 'tf' },
  { kode: 'LPJ-KAS-44', bulan: 'NOVEMBER', tanggal: '2026-11-28', keterangan: 'Reimburse bensin (LDKO hima PGSD)', jenis: 'kredit', jumlah: 30000, metode: 'tf' },
  { kode: 'LPJ-KAS-45', bulan: 'NOVEMBER', tanggal: '2026-11-30', keterangan: 'Konsumsi Gladi Mubes', jenis: 'kredit', jumlah: 50000, metode: 'tf' },
  { kode: 'LPJ-KAS-46', bulan: 'DESEMBER', tanggal: '2026-12-01', keterangan: 'HTM Caketum', jenis: 'debit', jumlah: 600000, metode: 'tf & cash' },
  { kode: 'LPJ-KAS-47', bulan: 'DESEMBER', tanggal: '2026-12-01', keterangan: 'Pemasukan dana (pengurus)', jenis: 'debit', jumlah: 2300000, metode: 'tf' },
  { kode: 'LPJ-KAS-48', bulan: 'DESEMBER', tanggal: '2026-12-01', keterangan: 'Lungsuran ketiga Mubes', jenis: 'kredit', jumlah: 300000, metode: 'tf' },
  { kode: 'LPJ-KAS-49', bulan: 'DESEMBER', tanggal: '2026-12-03', keterangan: 'Pembelian PDH Angkatan Lebah', jenis: 'kredit', jumlah: 1950000, metode: 'tf' },
  { kode: 'LPJ-KAS-50', bulan: 'DESEMBER', tanggal: '2026-12-03', keterangan: 'Data Kas Pengurus 2026/2027 (Total Keseluruhan)', jenis: 'debit', jumlah: 3955000, metode: 'kas' },
]

// Realisasi Anggaran Bidang (LPJ Bendahara Umum hlm. 59)
const RAB_LPJ_2026 = [
  { kode: 'LPJ-RAB-01', bidang: 'BIDANG PAO', kegiatan: 'Rangkaian Perkaderan', biaya: 11611789, keterangan: 'LPJ Bendahara Umum 2026/2027' },
  { kode: 'LPJ-RAB-02', bidang: 'BIDANG PENGEMBANGAN AKADEMIK', kegiatan: 'Shastech 1', biaya: 600000, keterangan: 'LPJ Bendahara Umum 2026/2027' },
  { kode: 'LPJ-RAB-03', bidang: 'BIDANG PENGEMBANGAN AKADEMIK', kegiatan: 'ImpactSI 1', biaya: 450000, keterangan: 'LPJ Bendahara Umum 2026/2027' },
  { kode: 'LPJ-RAB-04', bidang: 'BIDANG HUMINKOM', kegiatan: 'Interhima Connect', biaya: 173000, keterangan: 'LPJ Bendahara Umum 2026/2027' },
  { kode: 'LPJ-RAB-05', bidang: 'BIDANG HUMINKOM', kegiatan: 'Podcast HMSI', biaya: 70000, keterangan: 'LPJ Bendahara Umum 2026/2027' },
  { kode: 'LPJ-RAB-06', bidang: 'BIDANG MINAT & BAKAT', kegiatan: 'Rakasi', biaya: 200000, keterangan: 'LPJ Bendahara Umum 2026/2027' },
  { kode: 'LPJ-RAB-07', bidang: 'BIDANG MINAT & BAKAT', kegiatan: 'Kegiatan Olahraga Rutin (Sesi 1)', biaya: 30000, keterangan: 'LPJ Bendahara Umum 2026/2027' },
  { kode: 'LPJ-RAB-08', bidang: 'BIDANG MINAT & BAKAT', kegiatan: 'Kegiatan Olahraga Rutin (Sesi 2)', biaya: 25000, keterangan: 'LPJ Bendahara Umum 2026/2027' },
  { kode: 'LPJ-RAB-09', bidang: 'BIDANG KEWIRAUSAHAAN', kegiatan: 'Sifest', biaya: 935000, keterangan: 'LPJ Bendahara Umum 2026/2027' },
]

// Laporan Pertanggung Jawaban 5 Kegiatan Besar (LPJ Bendahara Umum hlm. 48-58) -> Transparansi Dana
const LPJ_KEGIATAN_DANA = [
  {
    judul: 'LPJ Keuangan Kegiatan IMPACT 2026',
    deskripsi: 'Laporan pertanggungjawaban pemasukan (Kas HMSI & Prodi) serta pengeluaran divisi PDD, Acara, dan Konsumsi pada kegiatan IMPACT.',
    target: 450000,
    mulai: '2026-04-01',
    selesai: '2026-04-30',
    pemasukan: [
      { pihak: 'Kas HMSI', jumlah: 150000, tanggal: '2026-04-23', ket: 'Sumber Pemasukan IMPACT' },
      { pihak: 'Prodi Sistem Informasi', jumlah: 300000, tanggal: '2026-04-23', ket: 'Sumber Pemasukan IMPACT' },
    ],
    pengeluaran: [
      { pihak: 'Panitia IMPACT', jumlah: 377000, tanggal: '2026-04-23', ket: 'Total pengeluaran IMPACT (PDD, Acara, Konsumsi) · Sisa Rp73.000' },
    ],
  },
  {
    judul: 'LPJ Keuangan Kegiatan SASTECH I 2026',
    deskripsi: 'Laporan pertanggungjawaban keuangan kegiatan SASTECH Season 1 HMSI UNPAM periode 2026/2027.',
    target: 2430000,
    mulai: '2026-06-01',
    selesai: '2026-06-30',
    pemasukan: [
      { pihak: 'Kas & Peserta SASTECH I', jumlah: 2430000, tanggal: '2026-06-11', ket: 'Total pemasukan SASTECH I' },
    ],
    pengeluaran: [
      { pihak: 'Panitia SASTECH I', jumlah: 1050000, tanggal: '2026-06-14', ket: 'Total pengeluaran SASTECH I · Sisa Rp1.196.500' },
    ],
  },
  {
    judul: 'LPJ Keuangan Kegiatan SASTECH II 2026',
    deskripsi: 'Laporan pertanggungjawaban keuangan kegiatan SASTECH Season 2 HMSI UNPAM periode 2026/2027.',
    target: 1896500,
    mulai: '2026-06-15',
    selesai: '2026-07-15',
    pemasukan: [
      { pihak: 'Kas & Peserta SASTECH II', jumlah: 1896500, tanggal: '2026-06-20', ket: 'Total pemasukan SASTECH II' },
    ],
    pengeluaran: [
      { pihak: 'Panitia SASTECH II', jumlah: 1389000, tanggal: '2026-06-25', ket: 'Total pengeluaran SASTECH II · Sisa Rp507.500' },
    ],
  },
  {
    judul: 'LPJ Keuangan Kegiatan LDKO VIII 2026',
    deskripsi: 'Laporan pertanggungjawaban keuangan Latihan Dasar Kepemimpinan Organisasi (LDKO VIII) HMSI UNPAM.',
    target: 8970000,
    mulai: '2026-10-01',
    selesai: '2026-11-01',
    pemasukan: [
      { pihak: 'Peserta, Kas HMSI & Sponsor LDKO VIII', jumlah: 8970000, tanggal: '2026-10-15', ket: 'Total uang masuk LDKO VIII' },
    ],
    pengeluaran: [
      { pihak: 'Divisi Humas LDKO VIII', jumlah: 2445000, tanggal: '2026-11-01', ket: 'Pengeluaran Humas LDKO VIII' },
      { pihak: 'Divisi PDD LDKO VIII', jumlah: 1688887, tanggal: '2026-11-01', ket: 'Pengeluaran PDD LDKO VIII' },
      { pihak: 'Divisi Konsumsi LDKO VIII', jumlah: 1890400, tanggal: '2026-11-01', ket: 'Pengeluaran Konsumsi LDKO VIII' },
      { pihak: 'Divisi Benpel & Sekpel LDKO VIII', jumlah: 39000, tanggal: '2026-11-01', ket: 'Penyesuaian selisih total pengeluaran LDKO VIII (Total Rp6.063.287 · Sisa Rp2.906.713)' },
    ],
  },
  {
    judul: 'LPJ Keuangan Kegiatan INAUGURASI 2026',
    deskripsi: 'Laporan pertanggungjawaban keuangan kegiatan Inaugurasi Angkatan Lebah HMSI UNPAM 2026.',
    target: 5200000,
    mulai: '2026-11-01',
    selesai: '2026-11-30',
    pemasukan: [
      { pihak: 'Kas & Peserta Inaugurasi', jumlah: 5200000, tanggal: '2026-11-01', ket: 'Total pemasukan Inaugurasi' },
    ],
    pengeluaran: [
      { pihak: 'Divisi Humas Inaugurasi', jumlah: 3724000, tanggal: '2026-11-01', ket: 'Pengeluaran Humas Inaugurasi' },
      { pihak: 'Divisi PDD Inaugurasi', jumlah: 157500, tanggal: '2026-11-01', ket: 'Pengeluaran PDD Inaugurasi' },
      { pihak: 'Divisi Konsumsi Inaugurasi', jumlah: 767500, tanggal: '2026-11-01', ket: 'Pengeluaran Konsumsi Inaugurasi (Sisa Rp551.000)' },
    ],
  },
]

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
  const bendUser = db
    .prepare("SELECT id, nama FROM users WHERE jabatan = 'bendahara' ORDER BY id LIMIT 1")
    .get() || db.prepare("SELECT id, nama FROM users WHERE role = 'admin' ORDER BY id LIMIT 1").get()
  const pembuatId = bendUser ? String(bendUser.id) : null
  const pembuatNama = bendUser?.nama || 'Bendahara Umum'

  // 1. Sinkronisasi Buku Kas (kas_transaksi)
  const cekKas = db.prepare('SELECT id FROM kas_transaksi WHERE kode_lpj = ?')
  const insKas = db.prepare(`
    INSERT INTO kas_transaksi (id, kode_lpj, bulan, tanggal, keterangan, jenis, jumlah, metode, sumber, pencatat_id, pencatat_nama)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'lpj_2026', ?, ?)
  `)
  for (const row of KAS_LPJ_2026) {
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

  // 2. Sinkronisasi Realisasi Anggaran Bidang (rab_realisasi)
  const cekRab = db.prepare('SELECT id FROM rab_realisasi WHERE kode_lpj = ?')
  const insRab = db.prepare(`
    INSERT INTO rab_realisasi (id, kode_lpj, bidang, kegiatan, biaya, periode, keterangan, pencatat_id, pencatat_nama)
    VALUES (?, ?, ?, ?, ?, '2026/2027', ?, ?, ?)
  `)
  for (const row of RAB_LPJ_2026) {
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

  // 3. Sinkronisasi 5 LPJ Kegiatan Besar ke Transparansi Dana (dana + dana_mutasi)
  const cekDana = db.prepare('SELECT id FROM dana WHERE judul = ?')
  const insDana = db.prepare(`
    INSERT INTO dana (id, judul, deskripsi, target, mulai, selesai, info_rekening, ditutup, status, penulis_id)
    VALUES (?, ?, ?, ?, ?, ?, 'Arsip LPJ Bendahara Umum 2026/2027', 1, 'terbit', ?)
  `)
  const insMutasi = db.prepare(`
    INSERT INTO dana_mutasi (id, dana_id, jenis, tanggal, pihak, jumlah, keterangan, tampil_nama)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1)
  `)
  for (const keg of LPJ_KEGIATAN_DANA) {
    if (cekDana.get(keg.judul)) continue
    const danaId = randomUUID()
    insDana.run(danaId, keg.judul, keg.deskripsi, keg.target, keg.mulai, keg.selesai, pembuatId)
    for (const m of keg.pemasukan) {
      insMutasi.run(randomUUID(), danaId, 'masuk', m.tanggal, m.pihak, m.jumlah, m.ket)
    }
    for (const m of keg.pengeluaran) {
      insMutasi.run(randomUUID(), danaId, 'keluar', m.tanggal, m.pihak, m.jumlah, m.ket)
    }
  }

  // 4. Sinkronisasi rincian item pengeluaran kegiatan LPJ (hlm. 48-57)
  try {
    const detailRows = JSON.parse(readFileSync(join(__dirname, 'data', 'lpj-bendahara-detail.json'), 'utf8'))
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

  // 5. Sinkronisasi 232 bukti screenshot/nota pengeluaran LPJ (hlm. 61-99)
  try {
    const buktiRows = JSON.parse(readFileSync(join(__dirname, 'data', 'lpj-bendahara-bukti.json'), 'utf8'))
    // Baris lama menunjuk berkas publik; arahkan ke jalur yang wajib login.
    db.prepare(
      "UPDATE kas_bukti SET file_url = replace(file_url, '/lpj-bendahara-bukti/', '/api/kelola/kas/bukti-berkas/') WHERE file_url LIKE '/lpj-bendahara-bukti/%'",
    ).run()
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
