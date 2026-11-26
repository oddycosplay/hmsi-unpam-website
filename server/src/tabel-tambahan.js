// Tabel tambahan sesuai struktur dokumentasi (Tabel 3.4 sampai 3.15).
// Hanya menambah tabel baru. Tabel dan data yang sudah ada tidak diubah.
//
// Catatan penyesuaian:
// - Tabel "users" sudah dipakai untuk akun login portal, jadi tabel dokumentasi bernama "users_cms".
// - Id memakai integer autoincrement (bigint di dokumentasi). SQLite tidak membedakan panjang kolom,
//   jadi panjang varchar (mis. 50, 255) tidak dipaksakan di database.
// - Kolom enum dibatasi lewat CHECK.
// - users_cms.user_id (di luar struktur dokumentasi) menghubungkan profil anggota ke akun login di tabel users.

export function buatTabelTambahan(db) {
  db.exec(`
create table if not exists abouts (
  id integer primary key autoincrement,
  title text not null,
  slug text not null,
  description text not null,
  image text,
  created_at text default (strftime('%Y-%m-%d %H:%M:%S','now')),
  updated_at text default (strftime('%Y-%m-%d %H:%M:%S','now'))
);

create table if not exists archives (
  id integer primary key autoincrement,
  title text not null,
  slug text not null,
  perihal text,
  nomor_surat text,
  type text not null check (type in ('Surat Masuk','Surat Keluar','Surat Internal','Laporan','Lain-lain')),
  file text not null,
  created_at text default (strftime('%Y-%m-%d %H:%M:%S','now')),
  updated_at text default (strftime('%Y-%m-%d %H:%M:%S','now'))
);

create table if not exists categories (
  id integer primary key autoincrement,
  name text not null,
  slug text not null,
  created_at text default (strftime('%Y-%m-%d %H:%M:%S','now')),
  updated_at text default (strftime('%Y-%m-%d %H:%M:%S','now'))
);

create table if not exists fields (
  id integer primary key autoincrement,
  name text not null,
  slug text not null,
  created_at text default (strftime('%Y-%m-%d %H:%M:%S','now')),
  updated_at text default (strftime('%Y-%m-%d %H:%M:%S','now'))
);

create table if not exists departments (
  id integer primary key autoincrement,
  field_id integer not null references fields(id),
  name text not null,
  slug text not null,
  created_at text default (strftime('%Y-%m-%d %H:%M:%S','now')),
  updated_at text default (strftime('%Y-%m-%d %H:%M:%S','now'))
);

create table if not exists positions (
  id integer primary key autoincrement,
  name text not null,
  slug text not null,
  created_at text default (strftime('%Y-%m-%d %H:%M:%S','now')),
  updated_at text default (strftime('%Y-%m-%d %H:%M:%S','now'))
);

create table if not exists users_cms (
  id integer primary key autoincrement,
  nba text,
  position_id integer not null references positions(id),
  field_id integer not null references fields(id),
  department_id integer not null references departments(id),
  name text not null,
  username text not null,
  email text not null,
  password text not null,
  address text not null,
  no_hp text,
  image text,
  status text check (status in ('aktif','nonaktif','demisioner')),
  role text not null default 'anggota' check (role in ('anggota','admin','superadmin')),
  created_at text default (strftime('%Y-%m-%d %H:%M:%S','now')),
  updated_at text default (strftime('%Y-%m-%d %H:%M:%S','now'))
);

create table if not exists posts (
  id integer primary key autoincrement,
  user_id integer not null references users_cms(id),
  category_id integer not null references categories(id),
  title text not null,
  slug text not null,
  excerpt text not null,
  body text not null,
  image text,
  created_at text default (strftime('%Y-%m-%d %H:%M:%S','now')),
  updated_at text default (strftime('%Y-%m-%d %H:%M:%S','now'))
);

create table if not exists comments (
  id integer primary key autoincrement,
  on_post integer not null references posts(id),
  name text not null,
  body text not null,
  created_at text default (strftime('%Y-%m-%d %H:%M:%S','now')),
  updated_at text default (strftime('%Y-%m-%d %H:%M:%S','now'))
);

create table if not exists contacts (
  id integer primary key autoincrement,
  name text not null,
  email text not null,
  no_hp text not null,
  subject text not null,
  message text not null,
  created_at text default (strftime('%Y-%m-%d %H:%M:%S','now')),
  updated_at text default (strftime('%Y-%m-%d %H:%M:%S','now'))
);

create table if not exists events (
  id integer primary key autoincrement,
  category_id integer not null references categories(id),
  title text not null,
  slug text not null,
  start text not null,
  end text not null,
  location text,
  cost real,
  excerpt text,
  description text,
  image text,
  created_at text default (strftime('%Y-%m-%d %H:%M:%S','now')),
  updated_at text default (strftime('%Y-%m-%d %H:%M:%S','now'))
);

create table if not exists faqs (
  id integer primary key autoincrement,
  question text not null,
  slug text not null,
  answer text not null,
  created_at text default (strftime('%Y-%m-%d %H:%M:%S','now')),
  updated_at text default (strftime('%Y-%m-%d %H:%M:%S','now'))
);
`)

  // Penghubung ke akun login. Ditambahkan bila tabel users_cms sudah ada tanpa kolom ini.
  const kolom = db.prepare("select name from pragma_table_info('users_cms')").all().map((c) => c.name)
  if (!kolom.includes('user_id')) {
    db.exec('alter table users_cms add column user_id text references users(id)')
  }
  db.exec('create unique index if not exists idx_users_cms_user on users_cms(user_id)')

  // Data pendaftaran: username, status anggota (aktif, nonaktif, demisioner), dan posisi.
  const kolomUsers = db.prepare("select name from pragma_table_info('users')").all().map((c) => c.name)
  if (!kolomUsers.includes('username')) db.exec('alter table users add column username text')
  if (!kolomUsers.includes('status_anggota')) db.exec("alter table users add column status_anggota text not null default 'aktif'")
  if (!kolomUsers.includes('posisi')) db.exec("alter table users add column posisi text not null default 'Anggota'")
  db.exec('create unique index if not exists idx_users_username on users(username collate nocase)')

  // Artikel kegiatan dapat dihubungkan ke album galeri. Sampul artikel diambil dari album itu.
  const kolomBerita = db.prepare("select name from pragma_table_info('berita')").all().map((c) => c.name)
  if (!kolomBerita.includes('album_id')) {
    db.exec('alter table berita add column album_id text references album(id)')
  }

  // Override matriks hak akses fitur per target role/sub-role oleh Super Admin.
  db.exec(`
create table if not exists role_akses_fitur (
  target_key text not null,
  fitur_key text not null,
  aktif integer not null check (aktif in (0,1)),
  updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_by text,
  primary key (target_key, fitur_key)
);
`)
}
