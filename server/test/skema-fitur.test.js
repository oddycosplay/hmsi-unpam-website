// @vitest-environment node
// Uji bahwa query server cocok dengan susunan tabel: pencarian, perubahan produk, pengeluaran, pemilihan, dan rekrutmen.
import { randomUUID } from 'node:crypto'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import Database from 'better-sqlite3'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

vi.mock('../src/mailer.js', () => ({ sendMail: vi.fn(), mailEnabled: false }))

const dir = mkdtempSync(join(tmpdir(), 'hmsi-skema-'))
process.env.DB_FILE = join(dir, 'uji.db')
process.env.UPLOAD_DIR = join(dir, 'berkas')

let server
let base
let db
let bendahara
let huminkom
let kwh
let pao
let bph

beforeAll(async () => {
  // Database lama: tabel hasil pemilihan masih memakai kolom perolehan.
  const lama = new Database(process.env.DB_FILE)
  lama.exec("create table hasil_calon_pemilihan (id text primary key, nama text not null, perolehan integer, urutan integer not null default 100, keterangan text not null default '', status text not null default 'draf', created_at text, updated_at text)")
  lama.close()

  ;({ db } = await import('../src/db.js'))
  const express = (await import('express')).default
  const cookieParser = (await import('cookie-parser')).default
  const { loadUser } = await import('../src/auth.js')
  const { kelolaFitur, publikFitur } = await import('../src/routes/fitur.js')
  const { kelolaBisnis } = await import('../src/routes/bisnis.js')
  const { publik: publikKonten } = await import('../src/routes/konten.js')
  const { kelolaPemilihan } = await import('../src/routes/pemilihan.js')
  const { kelola: kelolaPendaftar } = await import('../src/routes/rekrutmenPendaftar.js')
  const app = express()
  app.use(express.json())
  app.use(cookieParser())
  app.use(loadUser)
  app.use('/publik', publikKonten, publikFitur)
  app.use('/fitur', kelolaFitur)
  app.use('/bisnis', kelolaBisnis)
  app.use('/pemilihan', kelolaPemilihan)
  app.use('/rekrutmen', kelolaPendaftar)
  server = app.listen(0)
  base = `http://127.0.0.1:${server.address().port}`

  bendahara = await buatUser('BPH', 'bendahara')
  huminkom = await buatUser('HUMINKOM')
  kwh = await buatUser('KWH')
  pao = await buatUser('PAO')
  bph = await buatUser('BPH', 'ketum')
})

afterAll(() => new Promise((resolve) => server.close(resolve)))

async function buatUser(bidang, jabatan = null) {
  const { config } = await import('../src/config.js')
  const jwt = (await import('jsonwebtoken')).default
  const id = randomUUID()
  db.prepare("insert into users (id, email, nama, role, jabatan, bidang, status, password_hash, email_verified) values (?,?,?,'pengurus',?,?,'approved','x',1)").run(id, `${id}@uji.local`, `Uji ${bidang}`, jabatan, bidang)
  return { id, cookie: `hmsi_session=${jwt.sign({ sub: id }, config.jwtSecret)}` }
}

async function minta(method, path, user, body) {
  const r = await fetch(base + path, { method, headers: { 'content-type': 'application/json', cookie: user?.cookie ?? '' }, body: body ? JSON.stringify(body) : undefined })
  return { status: r.status, data: r.status === 204 ? null : await r.json() }
}

describe('pencarian publik', () => {
  it('menemukan publikasi lewat isi abstrak', async () => {
    db.prepare("insert into publikasi (id, judul, penulis, tahun, abstrak, status) values (?,'Judul','Penulis',2026,'Membahas turnamen futsal','terbit')").run(randomUUID())
    const r = await minta('GET', '/publik/cari?q=futsal')
    expect(r.status).toBe(200)
    expect(r.data.publikasi).toEqual([expect.objectContaining({ judul: 'Judul', ringkasan: 'Membahas turnamen futsal' })])
  })
})

describe('perubahan produk', () => {
  const buatProduk = () => {
    const id = randomUUID()
    db.prepare("insert into usaha (id, nama, harga, status, penulis_id) values (?,'Kaos',50000,'terbit',?)").run(id, kwh.id)
    return id
  }

  it('diajukan KWH lalu disetujui HUMINKOM', async () => {
    const produk = buatProduk()
    const ajuan = await minta('POST', `/bisnis/usaha/${produk}/perubahan`, kwh, { aksi: 'ubah', nama: 'Kaos HMSI', harga: 60000, linkPesan: null, alasan: 'Harga naik' })
    expect(ajuan.status).toBe(201)
    const putus = await minta('POST', `/bisnis/usaha-perubahan/${ajuan.data.id}/keputusan`, huminkom, { setuju: true, catatan: '' })
    expect(putus.status).toBe(200)
    expect(db.prepare('select nama, harga from usaha where id = ?').get(produk)).toEqual({ nama: 'Kaos HMSI', harga: 60000 })
  })

  it('persetujuan hapus tetap menyimpan riwayat ajuan', async () => {
    const produk = buatProduk()
    const ajuan = await minta('POST', `/bisnis/usaha/${produk}/perubahan`, kwh, { aksi: 'hapus', alasan: 'Stok habis' })
    const putus = await minta('POST', `/bisnis/usaha-perubahan/${ajuan.data.id}/keputusan`, huminkom, { setuju: true, catatan: '' })
    expect(putus.status).toBe(200)
    expect(putus.data).toMatchObject({ status: 'disetujui', nama: 'Kaos' })
  })
})

describe('keuangan kegiatan', () => {
  it('bendahara mencatat pengeluaran', async () => {
    const agenda = randomUUID()
    db.prepare("insert into agenda (id, nama, tanggal, penulis_id) values (?,'Futsal','2026-11-06',?)").run(agenda, bendahara.id)
    const r = await minta('POST', `/fitur/keuangan/${agenda}/pengeluaran`, bendahara, { keterangan: 'Sewa lapangan', jumlah: 150000, tanggal: '2026-11-06', buktiLink: '' })
    expect(r.status).toBe(201)
    const daftar = await minta('GET', '/fitur/keuangan', bendahara)
    expect(daftar.data.ringkasan.totalPengeluaran).toBe(150000)
  })

  it('biaya lama berupa teks dirapikan saat server mulai sehingga pemasukan terhitung', async () => {
    const buat = (biaya) => {
      const id = randomUUID()
      db.prepare("insert into agenda (id, nama, tanggal, biaya, penulis_id) values (?,'Lama','2026-11-07',?,?)").run(id, biaya, bendahara.id)
      return id
    }
    const berbayar = buat('Rp 15.000')
    const gratis = buat('Gratis')
    db.prepare("insert into pendaftar_agenda (id, agenda_id, nama, nim, email, lunas) values (?,?,'Peserta','231011400003','l@uji.local',1)").run(randomUUID(), berbayar)

    vi.resetModules()
    await import('../src/db.js')

    expect(db.prepare('select biaya from agenda where id = ?').get(gratis).biaya).toBeNull()
    const daftar = await minta('GET', '/fitur/keuangan', bendahara)
    expect(daftar.data.items.find((x) => x.agendaId === berbayar)).toMatchObject({ biayaSatuan: 15000, pemasukan: 15000 })
    expect(daftar.data.ringkasan.totalPemasukan).toBe(15000)
  })
})

describe('kandidat ketua umum', () => {
  it('mendaftar, diperiksa berkasnya, lalu diwawancarai', async () => {
    const daftar = await minta('POST', '/publik/pemilihan/daftar', null, { nama: 'Calon', nim: '231011400001', email: 'calon@uji.local', angkatan: '2023', visi: 'Visi calon ketua', misi: 'Misi calon ketua' })
    expect(daftar.status).toBe(201)
    const berkas = await minta('POST', `/fitur/pemilihan/kandidat/${daftar.data.id}/berkas`, pao, { statusBerkas: 'terima' })
    expect(berkas.status).toBe(200)
    const wawancara = await minta('POST', `/fitur/pemilihan/kandidat/${daftar.data.id}/wawancara`, bph, { keputusan: 'terima' })
    expect(wawancara.status).toBe(200)
    const lolos = await minta('GET', '/publik/pemilihan/kandidat-lolos')
    expect(lolos.data).toEqual([expect.objectContaining({ nama: 'Calon', visi: 'Visi calon ketua' })])
  })

  it('daftar kandidat hanya untuk pemeriksa berkas dan panel pewawancara', async () => {
    const anggota = await buatUser('PAO')
    db.prepare("update users set role = 'anggota' where id = ?").run(anggota.id)
    for (const user of [anggota, kwh, huminkom]) expect((await minta('GET', '/fitur/pemilihan/kandidat', user)).status).toBe(403)
    expect((await minta('GET', '/fitur/pemilihan/kandidat')).status).toBe(401)
    for (const user of [pao, bph, bendahara]) expect((await minta('GET', '/fitur/pemilihan/kandidat', user)).status).toBe(200)
  })
})

describe('hasil pemilihan', () => {
  it('menyimpan suara online dan offline pada database lama', async () => {
    const r = await minta('POST', '/pemilihan/hasil-pemilihan', bph, { nama: 'Calon', suaraOnline: 10, suaraOffline: 5, terpilih: true, urutan: 1, status: 'draf' })
    expect(r.status).toBe(201)
    expect(r.data).toMatchObject({ total: 15, terpilih: true })
  })
})

describe('seleksi open recruitment', () => {
  it('berkas diperiksa PAO lalu panel memberi keputusan wawancara', async () => {
    const id = randomUUID()
    db.prepare("insert into rekrutmen_pendaftar (id, nama, nim, email) values (?,'Pendaftar','231011400002','p@uji.local')").run(id)
    const berkas = await minta('POST', `/rekrutmen/rekrutmen/pendaftar/${id}/berkas`, pao, { cekCv: true, cekPortofolio: true, cekSks: true, statusBerkas: 'terima', catatanBerkas: '' })
    expect(berkas.status).toBe(200)
    expect(berkas.data).toMatchObject({ status: 'wawancara', keputusanWawancara: 'menunggu' })
    const wawancara = await minta('POST', `/rekrutmen/rekrutmen/pendaftar/${id}/wawancara`, bph, { keputusan: 'terima', catatan: 'Baik' })
    expect(wawancara.status).toBe(200)
    expect(wawancara.data).toMatchObject({ status: 'lulus', keputusanWawancara: 'terima', panelWawancara: [expect.objectContaining({ peran: 'Ketua Umum', keputusan: 'terima' })] })
  })
})
