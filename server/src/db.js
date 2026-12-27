import Database from 'better-sqlite3'
import bcrypt from 'bcryptjs'
import { randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { kodeBidangUser } from './akses.js'
import { config } from './config.js'
import { buatTabelTambahan } from './tabel-tambahan.js'
import { imageUrl } from './upload.js'

mkdirSync(dirname(config.dbFile), { recursive: true })
export const db = new Database(config.dbFile)
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

// Tabel yang susunan kolom lamanya tidak cocok dengan kode server. Dibuang hanya bila kosong, lalu dibuat ulang di bawah.
// Urutan penting: aset_media menunjuk folder_dokumentasi.
for (const [tabel, kolomWajib] of [
  ['hasil_calon_pemilihan', 'suara_online'],
  ['usaha_perubahan', 'aksi'],
  ['agenda_pengeluaran', 'keterangan'],
  ['aset_media', 'judul'],
  ['folder_dokumentasi', 'cek_sampul'],
  ['permintaan_aset', 'judul_permintaan'],
  ['konten_sosmed', 'tautan_konten'],
  ['pemilihan_kandidat', 'keputusan_wawancara'],
  ['rekrutmen_wawancara_panel', 'peran_pewawancara'],
]) {
  const ada = db.prepare('select name from pragma_table_info(?)').all(tabel).map((c) => c.name)
  if (ada.length && !ada.includes(kolomWajib) && !db.prepare(`select 1 from ${tabel}`).get()) db.exec(`drop table ${tabel}`)
}

db.exec(`
create table if not exists users (
  id text primary key,
  email text not null unique collate nocase,
  nama text not null default '',
  nim text not null default '',
  bidang text not null default '',
  peran_diajukan text not null default 'pengurus' check (peran_diajukan in ('pengurus','pembina','kaprodi')),
  role text check (role in ('super_admin','admin','pengurus','pembina','kaprodi')),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  alasan text,
  password_hash text not null,
  email_verified integer not null default 0,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table if not exists tokens (
  id text primary key,
  user_id text not null references users(id) on delete cascade,
  type text not null check (type in ('reset','verify')),
  token_hash text not null unique,
  expires_at integer not null,
  used integer not null default 0
);
create index if not exists idx_users_status on users(status);
`)

if (!db.prepare("select 1 from pragma_table_info('users') where name = 'token_version'").get()) {
  db.exec('alter table users add column token_version integer not null default 1')
}

export function toProfile(u) {
  return {
    id: u.id,
    email: u.email,
    nama: u.nama,
    nim: u.nim,
    username: u.username ?? undefined,
    statusAnggota: u.status_anggota ?? undefined,
    posisi: u.posisi ?? undefined,
    bidang: u.bidang,
    kodeBidang: kodeBidangUser(u) ?? undefined,
    departemen: u.departemen || undefined,
    peranDiajukan: u.peran_diajukan,
    role: u.role,
    jabatan: u.jabatan ?? undefined,
    status: u.status,
    alasan: u.alasan ?? undefined,
    fotoUrl: u.foto ? imageUrl(u.foto) : undefined,
    avatar: u.avatar || undefined,
    createdAt: u.created_at,
  }
}

// Membuat admin pertama dari .env bila belum ada admin.
export function ensureAdmin() {
  const { email, password, nama } = config.admin
  const has = db.prepare("select 1 from users where role in ('admin','super_admin') limit 1").get()
  if (has || !email || !password) return
  db.prepare(
    `insert into users (id, email, nama, role, status, password_hash, email_verified, peran_diajukan)
     values (?, ?, ?, 'super_admin', 'approved', ?, 1, 'pengurus')`,
  ).run(randomUUID(), email.trim().toLowerCase(), nama, bcrypt.hashSync(password, 12))
  console.log(`[server] Super admin pertama dibuat: ${email}`)
}

// Alur proposal: satu baris per proposal, riwayat tiap perubahan di proposal_events.
db.exec(`
create table if not exists proposals (
  id text primary key,
  nama_kegiatan text not null,
  bidang text not null,
  tanggal_pelaksanaan text not null,
  penanggung_jawab text not null,
  deskripsi text not null default '',
  status text not null default 'draf' check (status in ('draf','menunggu','revisi','disetujui')),
  catatan text,
  berkas_nama text,
  berkas_file text,
  pengusul_id text not null references users(id),
  diajukan_at text,
  diputuskan_at text,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table if not exists proposal_events (
  id integer primary key autoincrement,
  proposal_id text not null references proposals(id) on delete cascade,
  actor_id text not null references users(id),
  actor_nama text not null,
  aksi text not null check (aksi in ('dibuat','berkas_diganti','dikirim','dikembalikan','diajukan_kembali','disetujui')),
  catatan text,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists idx_proposals_status on proposals(status);
create index if not exists idx_proposals_pengusul on proposals(pengusul_id);
create index if not exists idx_events_proposal on proposal_events(proposal_id);
`)

// Konten publik yang dikelola pengurus: berita dan agenda. Hanya yang berstatus 'terbit' tampil ke publik.
db.exec(`
create table if not exists berita (
  id text primary key,
  judul text not null,
  ringkasan text not null default '',
  isi text not null,
  kategori text not null default 'kegiatan' check (kategori in ('kegiatan','prestasi','pengumuman')),
  status text not null default 'draf' check (status in ('draf','terbit')),
  penulis_id text not null references users(id),
  terbit_at text,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists idx_berita_status on berita(status, terbit_at);
create table if not exists agenda (
  id text primary key,
  nama text not null,
  jenis text not null default 'lainnya' check (jenis in ('seminar','workshop','rekrutmen','lainnya')),
  tanggal text not null,
  jam text,
  lokasi text not null default '',
  deskripsi text not null default '',
  pendaftaran text not null default 'direncanakan' check (pendaftaran in ('direncanakan','segera','dibuka','ditutup')),
  link_daftar text,
  status text not null default 'draf' check (status in ('draf','terbit')),
  penulis_id text not null references users(id),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists idx_agenda_status on agenda(status, tanggal);
`)

// Pendaftaran kegiatan lewat portal (PUB-10). Kuota opsional; satu NIM hanya sekali per kegiatan.
if (!db.prepare("select 1 from pragma_table_info('agenda') where name = 'kuota'").get()) {
  db.exec('alter table agenda add column kuota integer')
}
db.exec(`
create table if not exists pendaftar_agenda (
  id text primary key,
  agenda_id text not null references agenda(id) on delete cascade,
  nama text not null,
  nim text not null collate nocase,
  email text not null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  unique (agenda_id, nim)
);
create index if not exists idx_pendaftar_agenda on pendaftar_agenda(agenda_id);
`)

// Biaya kegiatan dan penandaan lunas oleh Bendahara (tanpa pemrosesan pembayaran di portal).
if (!db.prepare("select 1 from pragma_table_info('agenda') where name = 'biaya'").get()) {
  db.exec('alter table agenda add column biaya integer')
  db.exec('alter table agenda add column info_bayar text')
}
// Data lama menyimpan biaya sebagai teks ("Rp 15.000", "Gratis") sehingga pemasukan tidak terhitung. Teks lain dibiarkan.
db.exec(`update agenda set biaya = case when lower(trim(biaya)) = 'gratis' then null
    else cast(replace(replace(replace(trim(biaya), 'Rp', ''), '.', ''), ' ', '') as integer) end
  where typeof(biaya) = 'text' and (lower(trim(biaya)) = 'gratis'
    or (trim(biaya) glob 'Rp*[0-9]' and replace(replace(replace(trim(biaya), 'Rp', ''), '.', ''), ' ', '') not glob '*[^0-9]*'))`)
if (!db.prepare("select 1 from pragma_table_info('pendaftar_agenda') where name = 'lunas'").get()) {
  db.exec('alter table pendaftar_agenda add column lunas integer not null default 0')
  db.exec('alter table pendaftar_agenda add column lunas_at text')
}

// Poster kegiatan: nama berkas WebP di folder gambar, dipakai sebagai header kartu agenda.
if (!db.prepare("select 1 from pragma_table_info('agenda') where name = 'poster'").get()) {
  db.exec('alter table agenda add column poster text')
}

// Absensi kehadiran peserta (ditandai pengurus di hari kegiatan).
if (!db.prepare("select 1 from pragma_table_info('pendaftar_agenda') where name = 'hadir'").get()) {
  db.exec('alter table pendaftar_agenda add column hadir integer not null default 0')
  db.exec('alter table pendaftar_agenda add column hadir_at text')
}

// Sponsor/mitra, usaha kewirausahaan, dan ajuan kerja sama dari publik.
db.exec(`
create table if not exists mitra (
  id text primary key,
  nama text not null,
  tipe text not null default 'mitra' check (tipe in ('sponsor','mitra','media')),
  bentuk_kerjasama text not null default '',
  website text,
  logo_file text,
  status text not null default 'draf' check (status in ('draf','terbit')),
  penulis_id text not null references users(id),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table if not exists usaha (
  id text primary key,
  nama text not null,
  deskripsi text not null default '',
  harga integer,
  link_pesan text,
  foto_file text,
  status text not null default 'draf' check (status in ('draf','terbit')),
  penulis_id text not null references users(id),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table if not exists pesanan_usaha (
  id text primary key,
  usaha_id text references usaha(id) on delete set null,
  nama_produk text not null,
  nama_pemesan text not null,
  kontak text not null,
  jumlah integer not null check (jumlah between 1 and 50),
  ukuran text not null default '',
  catatan text not null default '',
  status text not null default 'baru' check (status in ('baru','diproses','selesai','dibatalkan')),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists idx_pesanan_usaha_status on pesanan_usaha(status, created_at);
create table if not exists ajuan_kerjasama (
  id text primary key,
  instansi text not null,
  kontak text not null,
  email text not null,
  telepon text,
  bentuk text not null check (bentuk in ('sponsor','kolaborasi','media','lainnya')),
  pesan text not null,
  status text not null default 'baru' check (status in ('baru','dihubungi','selesai')),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
`)

// Profil HMSI (teks tunggal per kunci) dan struktur pengurus.
db.exec(`
create table if not exists profil (
  kunci text primary key check (kunci in ('tentang','visi','misi','sejarah','filosofi_logo','periode')),
  isi text not null default '',
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table if not exists struktur (
  id text primary key,
  nama text not null,
  jabatan text not null,
  bidang text not null default '',
  urutan integer not null default 100,
  status text not null default 'draf' check (status in ('draf','terbit')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
`)

// Tahapan pemilihan Ketua Umum (informasi saja, bukan e-voting).
db.exec(`
create table if not exists tahapan_pemilihan (
  id text primary key,
  nama text not null,
  urutan integer not null default 100,
  mulai text,
  selesai text,
  keterangan text not null default '',
  status text not null default 'draf' check (status in ('draf','terbit')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
`)

// Ketua Umum yang sedang menjabat (satu baris, id 'saat-ini'); ditampilkan saat pendaftaran dibuka.
db.exec(`
create table if not exists ketum_pemilihan (
  id text primary key,
  nama text not null default '',
  periode text not null default '',
  foto text not null default '',
  visi text not null default '',
  misi text not null default '',
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
`)

// Perolehan suara per calon Ketua Umum: suara online dan offline.
db.exec(`
create table if not exists hasil_calon_pemilihan (
  id text primary key,
  nama text not null,
  suara_online integer,
  suara_offline integer,
  terpilih integer not null default 0,
  urutan integer not null default 100,
  status text not null default 'draf' check (status in ('draf','terbit')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
`)

// Galeri, BILAS, Open Recruitment, dan Prestasi.
db.exec(`
create table if not exists album (
  id text primary key,
  nama text not null,
  jenis text not null default 'lainnya' check (jenis in ('seminar','workshop','rekrutmen','ldko','pkkmb','makrab','internal','mubes','minat_bakat','hima_excursion','rakasi','eksternal','lainnya')),
  tanggal text,
  deskripsi text not null default '',
  status text not null default 'draf' check (status in ('draf','terbit')),
  penulis_id text not null references users(id),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table if not exists foto_album (
  id text primary key,
  album_id text not null references album(id) on delete cascade,
  file text not null,
  keterangan text not null default '',
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists idx_foto_album on foto_album(album_id);
`)

// Jenis album bertambah (LDKO, PKKMB, dst). SQLite tidak bisa mengubah CHECK, jadi tabel dibangun ulang.
// Foreign key dimatikan sementara agar foto album tidak ikut terhapus saat tabel lama dihapus.
if (!db.prepare("select 1 from sqlite_master where name = 'album' and sql like '%eksternal%'").get()) {
  db.pragma('foreign_keys = OFF')
  try {
    db.exec('begin')
    db.exec(`
create table album_baru (
  id text primary key,
  nama text not null,
  jenis text not null default 'lainnya' check (jenis in ('seminar','workshop','rekrutmen','ldko','pkkmb','makrab','internal','mubes','minat_bakat','hima_excursion','rakasi','eksternal','lainnya')),
  tanggal text,
  deskripsi text not null default '',
  status text not null default 'draf' check (status in ('draf','terbit')),
  penulis_id text not null references users(id),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
insert into album_baru (id, nama, jenis, tanggal, deskripsi, status, penulis_id, created_at, updated_at) select id, nama, jenis, tanggal, deskripsi, status, penulis_id, created_at, updated_at from album;
drop table album;
alter table album_baru rename to album;
`)
    db.exec('commit')
  } catch (e) {
    db.exec('rollback')
    throw e
  } finally {
    db.pragma('foreign_keys = ON')
  }
}

db.exec(`
create table if not exists aspirasi (
  id text primary key,
  kategori text not null check (kategori in ('kegiatan','akademik','fasilitas','dosen','mahasiswa','pengurus_hmsi','pelecehan_seksual','bullying','lainnya')),
  judul text not null,
  isi text not null,
  nama text,
  email text,
  status text not null default 'baru' check (status in ('baru','diteruskan','ditanggapi','ditolak')),
  tanggapan text not null default '',
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table if not exists rekrutmen (
  id integer primary key check (id = 1),
  judul text not null default '',
  dibuka integer not null default 0,
  tutup text,
  syarat text not null default '',
  link_daftar text,
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
insert or ignore into rekrutmen (id) values (1);
create table if not exists rekrutmen_tahap (
  id text primary key,
  nama text not null,
  urutan integer not null default 100,
  mulai text,
  selesai text,
  status text not null default 'draf' check (status in ('draf','terbit')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table if not exists rekrutmen_bidang (
  id text primary key,
  nama text not null,
  tugas text not null default '',
  kuota integer,
  urutan integer not null default 100,
  status text not null default 'draf' check (status in ('draf','terbit')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table if not exists prestasi (
  id text primary key,
  jenis text not null check (jenis in ('lomba','karya','publikasi','mbkm','lainnya')),
  tahun integer not null,
  peringkat text not null default '',
  judul text not null,
  siapa text not null default '',
  link text,
  status text not null default 'draf' check (status in ('draf','terbit')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
`)

// Migrasi: jenis MBKM ditambahkan pada batasan CHECK, jadi tabel dibangun ulang dengan data yang sama.
if (!db.prepare("select 1 from sqlite_master where name = 'prestasi' and sql like '%mbkm%'").get()) {
  db.exec(`
create table prestasi_baru (
  id text primary key,
  jenis text not null check (jenis in ('lomba','karya','publikasi','mbkm','lainnya')),
  tahun integer not null,
  peringkat text not null default '',
  judul text not null,
  siapa text not null default '',
  link text,
  status text not null default 'draf' check (status in ('draf','terbit')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
insert into prestasi_baru select id, jenis, tahun, peringkat, judul, siapa, link, status, updated_at from prestasi;
drop table prestasi;
alter table prestasi_baru rename to prestasi;
`)
}

// Migrasi: kategori BILAS diperluas (dosen, mahasiswa, pengurus_hmsi, pelecehan_seksual, bullying).
if (!db.prepare("select 1 from sqlite_master where name = 'aspirasi' and sql like '%pengurus_hmsi%' and sql like '%bullying%'").get()) {
  db.pragma('foreign_keys = OFF')
  db.exec('begin')
  try {
    db.exec(`
create table aspirasi_baru (
  id text primary key,
  kategori text not null check (kategori in ('kegiatan','akademik','fasilitas','dosen','mahasiswa','pengurus_hmsi','pelecehan_seksual','bullying','lainnya')),
  judul text not null,
  isi text not null,
  email text,
  status text not null default 'baru' check (status in ('baru','diteruskan','ditanggapi','ditolak')),
  tanggapan text not null default '',
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
insert into aspirasi_baru (id, kategori, judul, isi, email, status, tanggapan, created_at, updated_at)
  select id, kategori, judul, isi, email, status, tanggapan, created_at, updated_at from aspirasi;
drop table aspirasi;
alter table aspirasi_baru rename to aspirasi;
`)
    db.exec('commit')
  } catch (e) {
    db.exec('rollback')
    throw e
  } finally {
    db.pragma('foreign_keys = ON')
  }
}

// Kolom nama pengirim opsional pada BILAS (pengirim dapat mengisi nama saja, email saja, atau keduanya).
if (!db.prepare("select 1 from pragma_table_info('aspirasi') where name = 'nama'").get()) {
  db.exec('alter table aspirasi add column nama text')
}

// Video YouTube pada artikel berita (ID video saja, mis. -K8Sg05Klto).
if (!db.prepare("select 1 from pragma_table_info('berita') where name = 'video_id'").get()) db.exec('alter table berita add column video_id text')

// Kelompok mitra: internal (organisasi kampus dan HIMA/UKM) atau eksternal (instansi luar).
if (!db.prepare("select 1 from pragma_table_info('mitra') where name = 'kelompok'").get()) {
  db.exec("alter table mitra add column kelompok text not null default 'eksternal' check (kelompok in ('internal','eksternal'))")
}
// Contact person dan email mitra (termasuk HIMA Universitas Pamulang).
for (const kolom of ['contact_person', 'email']) {
  if (!db.prepare("select 1 from pragma_table_info('mitra') where name = ?").get(kolom)) db.exec(`alter table mitra add column ${kolom} text`)
}

// Tanggal dan lokasi kegiatan pada berita. Dipakai untuk mencegah berita ganda: makna sama hanya diterima bila keduanya berbeda.
for (const kolom of ['tanggal', 'lokasi']) {
  if (!db.prepare("select 1 from pragma_table_info('berita') where name = ?").get(kolom)) db.exec(`alter table berita add column ${kolom} text`)
}

// Kolom tampilan prestasi: tingkat, bentuk, kategori, penyelenggara, tanggal, dan foto sampul.
for (const kolom of ['tingkat', 'bentuk', 'kategori', 'penyelenggara', 'tanggal', 'foto']) {
  if (!db.prepare("select 1 from pragma_table_info('prestasi') where name = ?").get(kolom)) db.exec(`alter table prestasi add column ${kolom} text`)
}

// Berita acara kegiatan (Tahap B): satu per proposal yang sudah disetujui. Lengkap = siap masuk arsip.
db.exec(`
create table if not exists berita_acara (
  id text primary key,
  proposal_id text not null unique references proposals(id) on delete cascade,
  jumlah_peserta integer,
  ringkasan text not null default '',
  luaran text not null default 'tidak_ada' check (luaran in ('berita','opini','prestasi','karya','publikasi','tidak_ada')),
  luaran_judul text not null default '',
  luaran_link text,
  total_biaya integer,
  catatan text not null default '',
  status text not null default 'draf' check (status in ('draf','lengkap')),
  penulis_id text not null references users(id),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
`)

// Arsip dokumen (berkas PDF atau DOCX per kegiatan) dan notulensi rapat.
db.exec(`
create table if not exists dokumen (
  id text primary key,
  proposal_id text references proposals(id) on delete set null,
  nama text not null,
  file text not null,
  tipe text not null,
  ukuran integer not null,
  jenis text not null check (jenis in ('proposal','lpj','notulensi','pendukung','internal','eksternal','hmsi','pengurus')),
  akses text not null default 'internal' check (akses in ('internal','pengurus')),
  uploader_id text not null references users(id),
  uploader_nama text not null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists idx_dokumen_proposal on dokumen(proposal_id);
`)

// Migrasi: jenis dokumen bertambah (internal, eksternal, hmsi, pengurus). SQLite tidak bisa mengubah CHECK, jadi tabel dibangun ulang.
if (!db.prepare("select 1 from sqlite_master where name = 'dokumen' and sql like '%eksternal%'").get()) {
  db.pragma('foreign_keys = OFF')
  try {
    db.exec('begin')
    db.exec(`
create table dokumen_baru (
  id text primary key,
  proposal_id text references proposals(id) on delete set null,
  nama text not null,
  file text not null,
  tipe text not null,
  ukuran integer not null,
  jenis text not null check (jenis in ('proposal','lpj','notulensi','pendukung','internal','eksternal','hmsi','pengurus')),
  akses text not null default 'internal' check (akses in ('internal','pengurus')),
  uploader_id text not null references users(id),
  uploader_nama text not null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
insert into dokumen_baru (id, proposal_id, nama, file, tipe, ukuran, jenis, akses, uploader_id, uploader_nama, created_at)
  select id, proposal_id, nama, file, tipe, ukuran, jenis, akses, uploader_id, uploader_nama, created_at from dokumen;
drop table dokumen;
alter table dokumen_baru rename to dokumen;
create index if not exists idx_dokumen_proposal on dokumen(proposal_id);
`)
    db.exec('commit')
  } catch (e) {
    db.exec('rollback')
    throw e
  } finally {
    db.pragma('foreign_keys = ON')
  }
}

if (!db.prepare("select 1 from pragma_table_info('dokumen') where name = 'folder_key'").get()) {
  db.exec('alter table dokumen add column folder_key text')
}
db.exec('create index if not exists idx_dokumen_folder_key on dokumen(folder_key)')

db.exec(`
create table if not exists notulensi (
  id text primary key,
  judul text not null,
  tanggal text not null,
  jam text not null default '',
  lokasi text not null default '',
  bidang text not null default '',
  peserta text not null default '',
  pembahasan text not null default '',
  keputusan text not null default '',
  status text not null default 'draf' check (status in ('draf','final')),
  penulis_id text not null references users(id),
  penulis_nama text not null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table if not exists notulensi_tugas (
  id text primary key,
  notulensi_id text not null references notulensi(id) on delete cascade,
  nama text not null,
  pj text not null default '',
  tenggat text,
  status text not null default 'belum' check (status in ('belum','dikerjakan','selesai')),
  urutan integer not null default 0
);
`)

// Perencanaan program kerja per periode dan bidang (dapat dikaitkan ke proposal).
db.exec(`
create table if not exists proker (
  id text primary key,
  periode text not null,
  bidang text not null,
  nama text not null,
  deskripsi text not null default '',
  tanggal text,
  proposal_id text references proposals(id) on delete set null,
  batal integer not null default 0,
  status text not null default 'draf' check (status in ('draf','terbit')),
  penulis_id text not null references users(id),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists idx_proker_periode on proker(periode, bidang);
`)

// Pengumuman: pemberitahuan singkat dengan penanda penting dan masa tampil.
db.exec(`
create table if not exists pengumuman (
  id text primary key,
  judul text not null,
  isi text not null,
  penting integer not null default 0,
  berlaku_sampai text,
  status text not null default 'draf' check (status in ('draf','terbit')),
  terbit_at text,
  penulis_id text references users(id) on delete set null,
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists idx_pengumuman_status on pengumuman(status, penting);
`)
if (!db.prepare("select 1 from pragma_table_info('pengumuman') where name = 'gambar_url'").get()) {
  db.exec('alter table pengumuman add column gambar_url text')
}

// Open Recruitment di portal: pendaftar, seleksi, dan pengumuman hasil.
if (!db.prepare("select 1 from pragma_table_info('rekrutmen') where name = 'hasil_umum'").get()) {
  db.exec('alter table rekrutmen add column hasil_umum integer not null default 0')
}
db.exec(`
create table if not exists rekrutmen_pendaftar (
  id text primary key,
  nama text not null,
  nim text not null unique,
  email text not null,
  bidang_id text references rekrutmen_bidang(id) on delete set null,
  bidang_nama text not null default '',
  alasan text not null default '',
  status text not null default 'baru' check (status in ('baru','screening','wawancara','lulus','tidak_lulus')),
  catatan text not null default '',
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists idx_rek_pendaftar_status on rekrutmen_pendaftar(status, bidang_id);
`)

// Transparansi penggalangan dana: kampanye dan catatan pemasukan atau pengeluaran.
db.exec(`
create table if not exists dana (
  id text primary key,
  judul text not null,
  deskripsi text not null default '',
  target integer,
  mulai text not null,
  selesai text,
  info_rekening text not null default '',
  ditutup integer not null default 0,
  status text not null default 'draf' check (status in ('draf','terbit')),
  penulis_id text references users(id) on delete set null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table if not exists dana_mutasi (
  id text primary key,
  dana_id text not null references dana(id) on delete cascade,
  jenis text not null check (jenis in ('masuk','keluar')),
  tanggal text not null,
  pihak text not null default '',
  jumlah integer not null check (jumlah > 0),
  keterangan text not null default '',
  tampil_nama integer not null default 0,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists idx_dana_mutasi on dana_mutasi(dana_id, tanggal);
`)

if (!db.prepare("select 1 from pragma_table_info('dana') where name = 'lingkup'").get()) {
  db.exec("alter table dana add column lingkup text not null default 'eksternal'")
}

// Alur persetujuan berjenjang: jabatan pada akun pengurus dan tahap pada proposal.
if (!db.prepare("select 1 from pragma_table_info('users') where name = 'jabatan'").get()) {
  db.exec('alter table users add column jabatan text')
}
if (!db.prepare("select 1 from pragma_table_info('struktur') where name = 'foto'").get()) {
  db.exec('alter table struktur add column foto text')
}
if (!db.prepare("select 1 from pragma_table_info('proposals') where name = 'tahap'").get()) {
  db.exec('alter table proposals add column tahap text')
}

// Peran super_admin: SQLite tidak bisa mengubah batasan CHECK, jadi tabel users dibangun ulang.
// Admin pertama yang sudah disetujui dinaikkan menjadi super_admin bila belum ada super admin.
if (!db.prepare("select 1 from sqlite_master where type = 'table' and name = 'users' and sql like '%super_admin%'").get()) {
  const sqlAsli = db.prepare("select sql from sqlite_master where type = 'table' and name = 'users'").get().sql
  const sqlBaru = sqlAsli
    .replace(/CREATE TABLE\s+users\b/i, 'CREATE TABLE users_baru')
    .replace("check (role in ('admin','pengurus','pembina','kaprodi'))", "check (role in ('super_admin','admin','pengurus','pembina','kaprodi'))")
  const kolom = db.prepare("select name from pragma_table_info('users')").all().map((c) => c.name).join(', ')
  db.pragma('foreign_keys = OFF')
  try {
    db.transaction(() => {
      db.exec(sqlBaru)
      db.exec(`insert into users_baru (${kolom}) select ${kolom} from users`)
      db.exec('drop table users')
      db.exec('alter table users_baru rename to users')
      db.exec('create index if not exists idx_users_status on users(status)')
      db.exec(`update users set role = 'super_admin'
               where id = (select id from users where role = 'admin' and status = 'approved' order by created_at limit 1)
                 and not exists (select 1 from users where role = 'super_admin')`)
    })()
  } finally {
    db.pragma('foreign_keys = ON')
  }
  console.log('[server] Tabel users diperbarui dengan peran super_admin.')
}
if (!db.prepare("select sql from sqlite_master where name = 'proposal_events'").get().sql.includes("'diteruskan'")) {
  db.transaction(() => {
    db.exec(`
create table proposal_events_baru (
  id integer primary key autoincrement,
  proposal_id text not null references proposals(id) on delete cascade,
  actor_id text not null references users(id),
  actor_nama text not null,
  aksi text not null check (aksi in ('dibuat','berkas_diganti','dikirim','dikembalikan','diajukan_kembali','disetujui','diteruskan','dilewati')),
  catatan text,
  tahap text,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
insert into proposal_events_baru (id, proposal_id, actor_id, actor_nama, aksi, catatan, created_at)
  select id, proposal_id, actor_id, actor_nama, aksi, catatan, created_at from proposal_events;
drop table proposal_events;
alter table proposal_events_baru rename to proposal_events;
create index if not exists idx_events_proposal on proposal_events(proposal_id);
`)
  })()
}

// Publikasi: karya ilmiah mahasiswa (jurnal, artikel, prosiding, dan sejenisnya). Menyimpan metadata dan tautan luar, bukan berkas.
db.exec(`
create table if not exists publikasi (
  id text primary key,
  judul text not null,
  penulis text not null,
  jenis text not null default 'jurnal' check (jenis in ('jurnal','prosiding','artikel','karya_tulis','laporan')),
  tahun integer not null,
  abstrak text not null,
  kata_kunci text not null default '',
  tautan text,
  status text not null default 'draf' check (status in ('draf','terbit')),
  terbit_at text,
  penulis_id text references users(id) on delete set null,
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists idx_publikasi_status on publikasi(status, tahun);
`)

// Publikasi: berkas unggahan (PDF atau DOCX) dan hubungan dari berita acara ke publikasi sebagai luaran kegiatan.
{
  const kolom = (t) => db.prepare(`select name from pragma_table_info('${t}')`).all().map((c) => c.name)
  const pb = kolom('publikasi')
  if (!pb.includes('berkas_nama')) db.exec('alter table publikasi add column berkas_nama text')
  if (!pb.includes('berkas_file')) db.exec('alter table publikasi add column berkas_file text')
  if (!kolom('berita_acara').includes('publikasi_id')) db.exec('alter table berita_acara add column publikasi_id text references publikasi(id) on delete set null')
}

// Pengingat pemeriksaan proposal: kapan terakhir diingatkan dan berapa kali pada tahap berjalan.
{
  const kolom = db.prepare("select name from pragma_table_info('proposals')").all().map((c) => c.name)
  if (!kolom.includes('pengingat_at')) db.exec('alter table proposals add column pengingat_at text')
  if (!kolom.includes('pengingat_n')) db.exec('alter table proposals add column pengingat_n integer not null default 0')
}

// ---------- Pembaruan PRD & MVP (PRO-10..15, KEU-1..3, CMS-8..12, PUB-16, PRD 4.4) ----------
{
  const kolom = (t) => db.prepare(`select name from pragma_table_info('${t}')`).all().map((c) => c.name)

  // 1. Departemen pada users dan struktur, serta periode pada struktur (PRD 4.4)
  if (!kolom('users').includes('departemen')) db.exec("alter table users add column departemen text not null default ''")
  const st = kolom('struktur')
  if (!st.includes('departemen')) db.exec("alter table struktur add column departemen text not null default ''")
  if (!st.includes('periode')) db.exec("alter table struktur add column periode text not null default '2025-2026'")

  // 2. Jenis proposal (PRO-13) & status 'ditolak' (PRO-11)
  if (!kolom('proposals').includes('jenis')) {
    db.exec("alter table proposals add column jenis text not null default 'kegiatan_lain'")
  }
  const propSql = db.prepare("select sql from sqlite_master where name = 'proposals'").get()?.sql ?? ''
  if (!propSql.includes("'ditolak'")) {
    db.pragma('foreign_keys = OFF')
    db.transaction(() => {
      db.exec(`
create table proposals_baru (
  id text primary key,
  nama_kegiatan text not null,
  bidang text not null,
  jenis text not null default 'kegiatan_lain' check (jenis in ('workshop_seminar','kegiatan_lain')),
  tanggal_pelaksanaan text not null,
  penanggung_jawab text not null,
  deskripsi text not null default '',
  status text not null default 'draf' check (status in ('draf','menunggu','revisi','disetujui','ditolak')),
  tahap text,
  catatan text,
  berkas_nama text,
  berkas_file text,
  pengusul_id text not null references users(id),
  diajukan_at text,
  diputuskan_at text,
  pengingat_at text,
  pengingat_n integer not null default 0,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
insert into proposals_baru (id, nama_kegiatan, bidang, jenis, tanggal_pelaksanaan, penanggung_jawab, deskripsi, status, tahap, catatan, berkas_nama, berkas_file, pengusul_id, diajukan_at, diputuskan_at, pengingat_at, pengingat_n, created_at, updated_at)
  select id, nama_kegiatan, bidang, coalesce(jenis, 'kegiatan_lain'), tanggal_pelaksanaan, penanggung_jawab, deskripsi, status, tahap, catatan, berkas_nama, berkas_file, pengusul_id, diajukan_at, diputuskan_at, pengingat_at, coalesce(pengingat_n, 0), created_at, updated_at from proposals;
drop table proposals;
alter table proposals_baru rename to proposals;
create index if not exists idx_proposals_status on proposals(status);
create index if not exists idx_proposals_pengusul on proposals(pengusul_id);
`)
    })()
    db.pragma('foreign_keys = ON')
  }

  const evSql = db.prepare("select sql from sqlite_master where name = 'proposal_events'").get()?.sql ?? ''
  if (!evSql.includes("'ditolak_permanen'")) {
    db.pragma('foreign_keys = OFF')
    db.transaction(() => {
      db.exec(`
create table proposal_events_v3 (
  id integer primary key autoincrement,
  proposal_id text not null references proposals(id) on delete cascade,
  actor_id text not null references users(id),
  actor_nama text not null,
  aksi text not null check (aksi in ('dibuat','berkas_diganti','dikirim','dikembalikan','diajukan_kembali','disetujui','diteruskan','dilewati','divalidasi','ditolak_permanen')),
  catatan text,
  tahap text,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
insert into proposal_events_v3 (id, proposal_id, actor_id, actor_nama, aksi, catatan, tahap, created_at)
  select id, proposal_id, actor_id, actor_nama, aksi, catatan, tahap, created_at from proposal_events;
drop table proposal_events;
alter table proposal_events_v3 rename to proposal_events;
create index if not exists idx_events_proposal on proposal_events(proposal_id);
`)
    })()
    db.pragma('foreign_keys = ON')
  }

  // 3. Template pengesahan (PRO-10)
  db.exec(`
create table if not exists template_pengesahan (
  id integer primary key check (id = 1),
  nama text not null,
  file text not null,
  tipe text not null,
  ukuran integer not null,
  uploader_id text references users(id) on delete set null,
  uploader_nama text not null default '',
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
`)

  // 4. Label bakat pada agenda (PRO-12) dan pengeluaran kegiatan untuk Bendahara (KEU-3)
  if (!kolom('agenda').includes('label_bakat')) {
    db.exec("alter table agenda add column label_bakat text not null default ''")
  }
  db.exec(`
create table if not exists agenda_pengeluaran (
  id text primary key,
  agenda_id text not null references agenda(id) on delete cascade,
  keterangan text not null,
  jumlah integer not null check (jumlah > 0),
  tanggal text not null,
  bukti_link text not null default '',
  pencatat_id text references users(id) on delete set null,
  pencatat_nama text not null default '',
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists idx_agenda_pengeluaran on agenda_pengeluaran(agenda_id, tanggal);
`)

  // 5. Permintaan perubahan produk dari KWH (CMS-8)
  db.exec(`
create table if not exists usaha_perubahan (
  id text primary key,
  usaha_id text references usaha(id) on delete set null,
  aksi text not null check (aksi in ('ubah','hapus')),
  nama text,
  deskripsi text,
  harga integer,
  link_pesan text,
  alasan text not null default '',
  status text not null default 'menunggu' check (status in ('menunggu','disetujui','ditolak')),
  catatan_validator text,
  pengaju_id text references users(id) on delete set null,
  pengaju_nama text not null default '',
  validator_id text references users(id) on delete set null,
  validator_nama text,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists idx_usaha_perubahan on usaha_perubahan(usaha_id, status);
`)

  // 6. Folder dokumentasi kegiatan dengan validasi HUMINKOM (CMS-10, BA-6)
  db.exec(`
create table if not exists folder_dokumentasi (
  id text primary key,
  proposal_id text references proposals(id) on delete set null,
  nama_kegiatan text not null,
  bidang text not null,
  tanggal_kegiatan text not null,
  nama_folder text not null,
  tautan_folder text not null default '',
  cek_sampul integer not null default 0,
  cek_kegiatan integer not null default 0,
  cek_materi integer not null default 0,
  cek_peserta integer not null default 0,
  cek_panitia integer not null default 0,
  status text not null default 'menunggu' check (status in ('menunggu','valid','revisi')),
  catatan_validator text not null default '',
  pengunggah_id text references users(id) on delete set null,
  pengunggah_nama text not null default '',
  validator_id text references users(id) on delete set null,
  validator_nama text,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists idx_folder_dok on folder_dokumentasi(status, bidang);
`)

  // 7. Pustaka aset media & permintaan aset (CMS-11)
  db.exec(`
create table if not exists aset_media (
  id text primary key,
  judul text not null,
  kategori text not null check (kategori in ('logo','template','dokumentasi','publikasi','lainnya')),
  bidang text not null default '',
  tautan text not null default '',
  deskripsi text not null default '',
  folder_dokumentasi_id text references folder_dokumentasi(id) on delete set null,
  pembuat_id text references users(id) on delete set null,
  pembuat_nama text not null default '',
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table if not exists permintaan_aset (
  id text primary key,
  judul_permintaan text not null,
  bidang_pemohon text not null,
  kebutuhan text not null,
  tenggat text not null default '',
  tautan_hasil text,
  status text not null default 'menunggu' check (status in ('menunggu','diproses','selesai','ditolak')),
  catatan_validator text not null default '',
  pemohon_id text references users(id) on delete set null,
  pemohon_nama text not null default '',
  validator_id text references users(id) on delete set null,
  validator_nama text,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table if not exists aset_barang (
  id text primary key,
  kode_aset text not null default '',
  nama_barang text not null,
  kategori text not null default 'lainnya' check (kategori in ('elektronik','perlengkapan','atribut','dokumen','lainnya')),
  jumlah_total integer not null default 0 check (jumlah_total >= 0),
  jumlah_tersedia integer not null default 0 check (jumlah_tersedia >= 0),
  kondisi text not null default 'baik' check (kondisi in ('baik','rusak_ringan','rusak_berat','hilang')),
  lokasi text not null default '',
  keterangan text not null default '',
  pembuat_id text references users(id) on delete set null,
  pembuat_nama text not null default '',
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create table if not exists aset_mutasi (
  id text primary key,
  aset_id text not null references aset_barang(id) on delete cascade,
  jenis text not null check (jenis in ('masuk','keluar','pinjam')),
  jumlah integer not null check (jumlah > 0),
  tanggal text not null,
  pihak text not null default '',
  bidang_peminjam text not null default '',
  tanggal_kembali_rencana text not null default '',
  tanggal_kembali_aktual text not null default '',
  status text not null default 'selesai' check (status in ('dipinjam','dikembalikan','selesai')),
  catatan text not null default '',
  pencatat_id text references users(id) on delete set null,
  pencatat_nama text not null default '',
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists idx_aset_mutasi_aset on aset_mutasi(aset_id);
create index if not exists idx_aset_mutasi_jenis on aset_mutasi(jenis, status);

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
`)

  // 8. Konten social media & permintaan konten (CMS-9)
  db.exec(`
create table if not exists konten_sosmed (
  id text primary key,
  judul text not null,
  platform text not null check (platform in ('instagram','tiktok','youtube','linkedin','x')),
  jenis text not null check (jenis in ('feed','reels','story','video','artikel')),
  bidang text not null default '',
  jadwal_tayang text not null,
  tautan_konten text not null default '',
  tautan_desain text not null default '',
  takrir text not null default '',
  status text not null default 'draf' check (status in ('draf','terjadwal','tayang','revisi')),
  catatan_validator text not null default '',
  pengaju_id text references users(id) on delete set null,
  pengaju_nama text not null default '',
  validator_id text references users(id) on delete set null,
  validator_nama text,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists idx_konten_sosmed on konten_sosmed(platform, jadwal_tayang);
create table if not exists permintaan_sosmed (
  id text primary key,
  judul text not null,
  platform text not null default 'instagram' check (platform in ('instagram','tiktok','youtube')),
  usulan_tanggal text,
  keterangan text not null default '',
  bidang_peminta text not null,
  peminta_id text references users(id) on delete set null,
  peminta_nama text not null default '',
  status text not null default 'baru' check (status in ('baru','dijadwalkan','selesai','ditolak')),
  catatan text not null default '',
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
`)

  // 9. Berkas & wawancara panel pada Open Recruitment dan Pemilihan Ketua Umum (PUB-16)
  const rp = kolom('rekrutmen_pendaftar')
  if (!rp.includes('link_gdrive')) db.exec('alter table rekrutmen_pendaftar add column link_gdrive text')
  if (!rp.includes('berkas_cv')) db.exec('alter table rekrutmen_pendaftar add column berkas_cv text')
  if (!rp.includes('berkas_portofolio')) db.exec('alter table rekrutmen_pendaftar add column berkas_portofolio text')
  if (!rp.includes('berkas_sks')) db.exec('alter table rekrutmen_pendaftar add column berkas_sks text')
  if (!rp.includes('cek_cv')) db.exec('alter table rekrutmen_pendaftar add column cek_cv integer not null default 0')
  if (!rp.includes('cek_portofolio')) db.exec('alter table rekrutmen_pendaftar add column cek_portofolio integer not null default 0')
  if (!rp.includes('cek_sks')) db.exec('alter table rekrutmen_pendaftar add column cek_sks integer not null default 0')
  if (!rp.includes('status_berkas')) db.exec("alter table rekrutmen_pendaftar add column status_berkas text not null default 'menunggu'")
  if (!rp.includes('catatan_berkas')) db.exec("alter table rekrutmen_pendaftar add column catatan_berkas text not null default ''")
  if (!rp.includes('pemeriksa_berkas_nama')) db.exec('alter table rekrutmen_pendaftar add column pemeriksa_berkas_nama text')
  if (!rp.includes('catatan_wawancara')) db.exec("alter table rekrutmen_pendaftar add column catatan_wawancara text not null default ''")
  if (!rp.includes('pewawancara_nama')) db.exec('alter table rekrutmen_pendaftar add column pewawancara_nama text')
  if (!rp.includes('pewawancara_jabatan')) db.exec('alter table rekrutmen_pendaftar add column pewawancara_jabatan text')
  if (!rp.includes('wawancara_at')) db.exec('alter table rekrutmen_pendaftar add column wawancara_at text')
  if (!rp.includes('keputusan_wawancara')) db.exec("alter table rekrutmen_pendaftar add column keputusan_wawancara text not null default 'menunggu'")
  if (!rp.includes('pemeriksa_berkas_id')) db.exec('alter table rekrutmen_pendaftar add column pemeriksa_berkas_id text')
  if (!rp.includes('pewawancara_id')) db.exec('alter table rekrutmen_pendaftar add column pewawancara_id text')

  db.exec(`
create table if not exists rekrutmen_wawancara_panel (
  id text primary key,
  pendaftar_id text not null references rekrutmen_pendaftar(id) on delete cascade,
  pewawancara_id text not null references users(id) on delete cascade,
  pewawancara_nama text not null,
  peran_pewawancara text not null,
  keputusan text not null check (keputusan in ('terima','tolak')),
  catatan text not null default '',
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  unique (pendaftar_id, pewawancara_id)
);
create table if not exists pemilihan_kandidat (
  id text primary key,
  nama text not null,
  nim text not null unique,
  email text not null,
  angkatan text not null default '',
  visi text not null default '',
  misi text not null default '',
  link_gdrive text,
  berkas_cv text,
  berkas_portofolio text,
  berkas_sks text,
  cek_cv integer not null default 0,
  cek_portofolio integer not null default 0,
  cek_sks integer not null default 0,
  status_berkas text not null default 'menunggu' check (status_berkas in ('menunggu','revisi','terima','tolak')),
  catatan_berkas text not null default '',
  pemeriksa_berkas_id text,
  pemeriksa_berkas_nama text,
  status text not null default 'baru' check (status in ('baru','screening','wawancara','lulus','tidak_lulus')),
  keputusan_wawancara text not null default 'menunggu' check (keputusan_wawancara in ('menunggu','terima','tolak')),
  catatan_wawancara text not null default '',
  pewawancara_id text,
  pewawancara_nama text,
  pewawancara_jabatan text,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
`)
}

// Foto pendukung berita: daftar nama berkas WebP di folder gambar, disimpan sebagai JSON.
if (!db.prepare("select 1 from pragma_table_info('berita') where name = 'foto'").get()) {
  db.exec("alter table berita add column foto text not null default '[]'")
}

// Tabel dokumentasi tambahan (tidak mengubah tabel yang sudah ada).
buatTabelTambahan(db)

// Peran anggota: anggota HMSI yang didaftarkan admin dan hanya dapat mengajukan publikasi.
// Tabel users dibangun ulang agar batasan CHECK peran memuat 'anggota'.
if (!db.prepare("select sql from sqlite_master where type = 'table' and name = 'users'").get().sql.includes("'kaprodi','anggota'")) {
  const sqlAsli = db.prepare("select sql from sqlite_master where type = 'table' and name = 'users'").get().sql
  const sqlBaru = sqlAsli
    .replace(/CREATE TABLE\s+"?users"?(?=\s|\()/i, 'CREATE TABLE users_baru')
    .replace(/check \(role in \([^)]*\)\)/, "check (role in ('super_admin','admin','pengurus','pembina','kaprodi','anggota'))")
  const kolom = db.prepare("select name from pragma_table_info('users')").all().map((c) => c.name).join(', ')
  db.pragma('foreign_keys = OFF')
  try {
    db.transaction(() => {
      db.exec(sqlBaru)
      db.exec(`insert into users_baru (${kolom}) select ${kolom} from users`)
      db.exec('drop table users')
      db.exec('alter table users_baru rename to users')
      db.exec('create index if not exists idx_users_status on users(status)')
    })()
  } finally {
    db.pragma('foreign_keys = ON')
  }
}

// Stok produk Kewirausahaan. Kosong (null) berarti tidak dibatasi.
if (!db.prepare("select 1 from pragma_table_info('usaha') where name = 'stok'").get()) {
  db.exec('alter table usaha add column stok integer')
}

// Log login dan hak akses masuk: kejadian masuk/keluar/gagal, trafik harian per akun, dan kolom izin masuk.
db.exec(`
create table if not exists log_sesi (
  id text primary key,
  user_id text,
  email text not null default '',
  nama text not null default '',
  peristiwa text not null check (peristiwa in ('masuk','keluar','gagal')),
  ip text not null default '',
  agen text not null default '',
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists idx_log_sesi_waktu on log_sesi(created_at);
create table if not exists trafik (
  user_id text not null,
  tanggal text not null,
  jumlah integer not null default 0,
  terakhir_at text,
  primary key (user_id, tanggal)
);
`)
if (!db.prepare("select 1 from pragma_table_info('users') where name = 'login_aktif'").get()) {
  db.exec('alter table users add column login_aktif integer not null default 1')
}

// Audit perubahan data: setiap permintaan yang mengubah data dari akun yang sedang masuk.
db.exec(`
create table if not exists audit_log (
  id text primary key,
  user_id text,
  nama text not null default '',
  metode text not null,
  jalur text not null,
  status integer not null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists idx_audit_waktu on audit_log(created_at);
`)

// Profil lengkap akun: telepon, alamat, foto (nama berkas di folder gambar), dan avatar warna.
for (const [kolom, tipe] of [['telepon', "text not null default ''"], ['alamat', "text not null default ''"], ['foto', 'text'], ['avatar', "text not null default ''"]]) {
  if (!db.prepare("select 1 from pragma_table_info('users') where name = ?").get(kolom)) db.exec(`alter table users add column ${kolom} ${tipe}`)
}

// Kolom bahasa Inggris untuk berita (kosong = tampil teks Indonesia).
for (const kolom of ['judul_en', 'ringkasan_en', 'isi_en']) {
  if (!db.prepare("select 1 from pragma_table_info('berita') where name = ?").get(kolom)) db.exec(`alter table berita add column ${kolom} text not null default ''`)
}

// Kolom bahasa Inggris untuk FAQ.
for (const kolom of ['question_en', 'answer_en']) {
  if (!db.prepare("select 1 from pragma_table_info('faqs') where name = ?").get(kolom)) db.exec(`alter table faqs add column ${kolom} text not null default ''`)
}

// Kolom bahasa Inggris untuk agenda.
for (const kolom of ['nama_en', 'lokasi_en', 'deskripsi_en', 'info_bayar_en']) {
  if (!db.prepare("select 1 from pragma_table_info('agenda') where name = ?").get(kolom)) db.exec(`alter table agenda add column ${kolom} text not null default ''`)
}

// Kolom bahasa Inggris untuk album galeri.
for (const kolom of ['nama_en', 'deskripsi_en']) {
  if (!db.prepare("select 1 from pragma_table_info('album') where name = ?").get(kolom)) db.exec(`alter table album add column ${kolom} text not null default ''`)
}

// Versi bahasa Inggris profil (tentang, visi, misi).
db.exec(`
create table if not exists profil_en (
  kunci text primary key,
  isi text not null default ''
);
`)

// Laporan kendala: jenis 'hima' ke Pembimbing (kendala HIMA), atau 'website' ke Super Admin (kendala sistem, dengan tiket testcase).
db.exec(`
create table if not exists laporan_kendala (
  id text primary key,
  jenis text not null default 'hima',
  kategori text not null default '',
  bidang text not null,
  judul text not null,
  isi text not null,
  pelapor_id text not null references users(id),
  pelapor_nama text not null default '',
  tiket_kode text not null default '',
  status text not null default 'baru' check (status in ('baru','ditindaklanjuti','selesai')),
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists idx_laporan_kendala_bidang on laporan_kendala(bidang, created_at);
create table if not exists laporan_kendala_balasan (
  id text primary key,
  laporan_id text not null references laporan_kendala(id) on delete cascade,
  pengirim_id text not null references users(id),
  pengirim_nama text not null default '',
  isi text not null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists idx_laporan_kendala_balasan on laporan_kendala_balasan(laporan_id, created_at);
create table if not exists laporan_kendala_dilihat (
  user_id text not null references users(id) on delete cascade,
  laporan_id text not null references laporan_kendala(id) on delete cascade,
  dilihat_at text not null,
  primary key (user_id, laporan_id)
);
`)
for (const [kolom, ddl] of [
  ['jenis', "alter table laporan_kendala add column jenis text not null default 'hima'"],
  ['tiket_kode', "alter table laporan_kendala add column tiket_kode text not null default ''"],
  ['kategori', "alter table laporan_kendala add column kategori text not null default ''"],
]) {
  if (!db.prepare("select 1 from pragma_table_info('laporan_kendala') where name = ?").get(kolom)) db.exec(ddl)
}
// Laporan lama belum punya kategori: isi dari jenisnya.
db.exec("update laporan_kendala set kategori = case when jenis = 'hima' then 'bidang_hima' else 'sistem_website' end where kategori = ''")

// Konten sosmed: platform boleh ditambah sendiri dan format bertambah (podcast), jadi batasan lama dilepas. Nilai divalidasi di rute.
const skemaSosmed = db.prepare("select sql from sqlite_master where type = 'table' and name = 'konten_sosmed'").get()?.sql ?? ''
if (/check \((platform|jenis) in/.test(skemaSosmed)) {
  db.transaction(() => {
    db.exec(skemaSosmed.replace(/ check \((platform|jenis) in \([^)]*\)\)/g, '').replace('konten_sosmed', 'konten_sosmed_baru'))
    db.exec(`
insert into konten_sosmed_baru select * from konten_sosmed;
drop table konten_sosmed;
alter table konten_sosmed_baru rename to konten_sosmed;
create index if not exists idx_konten_sosmed on konten_sosmed(platform, jadwal_tayang);
`)
  })()
}

// Rincian jadwal, tempat, dan panitia pada proposal, program kerja, dan folder dokumentasi. Ditaruh paling akhir supaya tidak hilang saat tabel dibangun ulang.
for (const [tabel, kolom] of [
  ...['jenis_kegiatan', 'tanggal_selesai', 'jam_mulai', 'jam_selesai', 'lokasi', 'ketua_pelaksana'].map((k) => ['proposals', k]),
  ...['tanggal_selesai', 'lokasi', 'penanggung_jawab'].map((k) => ['proker', k]),
  ...['tanggal_selesai', 'lokasi', 'ketua_pelaksana'].map((k) => ['folder_dokumentasi', k]),
  ['dokumen', 'tautan_drive'],
  ['konten_sosmed', 'tanggal_publish'],
  ['album', 'tautan_drive'],
  ['notulensi', 'tautan_drive'],
]) {
  if (!db.prepare('select 1 from pragma_table_info(?) where name = ?').get(tabel, kolom)) db.exec(`alter table ${tabel} add column ${kolom} text not null default ''`)
}

// Foto dokumentasi rapat pada notulensi. Nama berkas tidak pernah dikirim ke peramban.
db.exec(`
create table if not exists notulensi_foto (
  id text primary key,
  notulensi_id text not null references notulensi(id) on delete cascade,
  file text not null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists idx_notulensi_foto on notulensi_foto(notulensi_id);
`)

// Gambar materi konten sosmed. Dibuat setelah pembangunan ulang konten_sosmed di atas supaya tidak ikut terhapus.
db.exec(`
create table if not exists konten_sosmed_foto (
  id text primary key,
  konten_id text not null references konten_sosmed(id) on delete cascade,
  file text not null,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
create index if not exists idx_konten_sosmed_foto on konten_sosmed_foto(konten_id);
`)
