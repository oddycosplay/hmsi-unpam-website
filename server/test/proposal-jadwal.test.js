// @vitest-environment node
import { spawn } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import Database from 'better-sqlite3'
import jwt from 'jsonwebtoken'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const RAHASIA = 'rahasia-uji-jadwal'
let api
let basis

const portKosong = () =>
  new Promise((resolve) => {
    const s = createServer().listen(0, () => {
      const { port } = s.address()
      s.close(() => resolve(port))
    })
  })

beforeAll(async () => {
  const dir = mkdtempSync(join(tmpdir(), 'hmsi-jadwal-'))
  const dbFile = join(dir, 'uji.db')
  const port = await portKosong()
  basis = `http://127.0.0.1:${port}/api`
  api = spawn(process.execPath, [fileURLToPath(new URL('../src/index.js', import.meta.url))], {
    env: { ...process.env, DB_FILE: dbFile, UPLOAD_DIR: join(dir, 'unggah'), JWT_SECRET: RAHASIA, PORT: String(port), NODE_ENV: 'test' },
    stdio: 'ignore',
  })
  for (let i = 0; i < 100; i += 1) {
    if (await fetch(`${basis}/proker`).then((r) => r.ok, () => false)) break
    await new Promise((r) => setTimeout(r, 100))
  }
  const db = new Database(dbFile)
  db.prepare("insert into users (id, email, password_hash, nama, bidang, role, status) values ('hk', 'hk@uji.test', 'x', 'Uji', 'HUMINKOM', 'pengurus', 'approved')").run()
  db.close()
}, 20000)

afterAll(() => api?.kill())

const minta = async (method, jalur, body) => {
  const r = await fetch(`${basis}${jalur}`, {
    method,
    headers: { 'content-type': 'application/json', cookie: `hmsi_session=${jwt.sign({ sub: 'hk' }, RAHASIA)}` },
    body: body && JSON.stringify(body),
  })
  return { status: r.status, data: await r.json() }
}

const proposal = {
  namaKegiatan: 'Kunjungan HIMA',
  jenisKegiatan: 'Studi Banding',
  tanggalPelaksanaan: '2099-01-08',
  tanggalSelesai: '2099-01-10',
  jamMulai: '09:00',
  jamSelesai: '08:00',
  lokasi: 'Kampus Viktor',
  ketuaPelaksana: 'Budi',
  penanggungJawab: 'Divisi Huminkom',
}

describe('jadwal, lokasi, dan panitia', () => {
  it('menyimpan rincian proposal dan mengingat jenis tambahan', async () => {
    const r = await minta('POST', '/proposals', proposal)
    expect(r.status).toBe(201)
    expect(r.data).toMatchObject({ jenis: 'kegiatan_lain', jenisKegiatan: 'Studi Banding', tanggalSelesai: '2099-01-10', lokasi: 'Kampus Viktor', ketuaPelaksana: 'Budi' })
    expect((await minta('GET', '/proposals/jenis-kegiatan')).data).toEqual(['Studi Banding'])
    const ubah = await minta('PATCH', `/proposals/${r.data.id}`, { lokasi: 'Aula' })
    expect(ubah.data).toMatchObject({ lokasi: 'Aula', jenisKegiatan: 'Studi Banding', tanggalSelesai: '2099-01-10' })
  })

  it('menolak urutan jadwal yang salah dan seminar di luar PA', async () => {
    expect((await minta('POST', '/proposals', { ...proposal, tanggalSelesai: '2099-01-07' })).status).toBe(400)
    expect((await minta('POST', '/proposals', { ...proposal, tanggalSelesai: '' })).status).toBe(400)
    expect((await minta('POST', '/proposals', { ...proposal, jenisKegiatan: 'Seminar Nasional' })).status).toBe(403)
  })

  it('menyimpan rincian program kerja', async () => {
    const dasar = { periode: '2098-2099', bidang: 'HUMINKOM', nama: 'Proker uji', tanggal: '2099-02-01', tanggalSelesai: '2099-02-03', lokasi: 'Pamulang', penanggungJawab: 'Sari' }
    const r = await minta('POST', '/kelola/proker', dasar)
    expect(r.status).toBe(201)
    expect(r.data).toMatchObject({ tanggalSelesai: '2099-02-03', lokasi: 'Pamulang', penanggungJawab: 'Sari' })
    expect((await minta('PATCH', `/kelola/proker/${r.data.id}`, { tanggalSelesai: '2099-01-01' })).status).toBe(400)
    const tetap = await minta('PATCH', `/kelola/proker/${r.data.id}`, { nama: 'Proker uji dua' })
    expect(tetap.data).toMatchObject({ lokasi: 'Pamulang', tanggalSelesai: '2099-02-03' })
  })
})

describe('arsip dokumen', () => {
  const kirim = (folder, tautan, nama) =>
    fetch(`${basis}/dokumen?proposalId=${encodeURIComponent(folder)}&jenis=pendukung`, {
      method: 'POST',
      headers: { cookie: `hmsi_session=${jwt.sign({ sub: 'hk' }, RAHASIA)}`, 'x-tautan-drive': encodeURIComponent(tautan), 'x-nama-berkas': encodeURIComponent(nama) },
    })

  it('menyimpan tautan Drive pada kategori bidang sendiri lalu bisa diubah', async () => {
    const folder = 'HUMINKOM:safari-hima'
    expect((await kirim(folder, 'https://contoh.test/x', 'Foto')).status).toBe(400)
    expect((await kirim('PA:seminar', 'https://drive.google.com/drive/folders/abc', 'Foto')).status).toBe(403)
    const r = await kirim(folder, 'https://drive.google.com/drive/folders/abc', 'Foto Safari')
    expect(r.status).toBe(201)
    const d = await r.json()
    expect(d).toMatchObject({ tipe: 'TAUTAN', folderKey: folder, nama: 'Foto Safari' })
    expect((await minta('GET', `/dokumen?proposalId=${encodeURIComponent(folder)}`)).data[0]).toMatchObject({ bisaUbah: true })
    const ubah = await minta('PATCH', `/dokumen/${d.id}`, { nama: 'Foto baru', folder: 'umum', jenis: 'lpj', akses: 'pengurus', tautanDrive: d.tautanDrive })
    expect(ubah.data).toMatchObject({ nama: 'Foto baru', jenis: 'lpj', akses: 'pengurus' })
    expect(ubah.data.folderKey).toBeUndefined()
  })

  it('menampilkan PDF di peramban', async () => {
    const cookie = `hmsi_session=${jwt.sign({ sub: 'hk' }, RAHASIA)}`
    const d = await fetch(`${basis}/dokumen?jenis=lpj`, { method: 'POST', headers: { cookie, 'x-nama-berkas': 'laporan.pdf' }, body: '%PDF-1.4 uji' }).then((r) => r.json())
    const r = await fetch(`${basis}/dokumen/${d.id}/lihat`, { headers: { cookie } })
    expect(r.status).toBe(200)
    expect(r.headers.get('content-disposition')).toContain('inline')
    expect((await fetch(`${basis}/dokumen/${d.id}/lihat`)).status).toBe(401)
  })
})

describe('notulensi', () => {
  it('menyimpan peserta hadir, tautan Drive, dan foto dokumentasi', async () => {
    const cookie = `hmsi_session=${jwt.sign({ sub: 'hk' }, RAHASIA)}`
    expect((await minta('GET', '/notulensi/pengurus')).data).toContain('Uji')
    const dasar = { judul: 'Rapat uji', tanggal: '2026-12-01', peserta: 'Uji\nBudi' }
    expect((await minta('POST', '/notulensi', { ...dasar, tautanDrive: 'https://contoh.test' })).status).toBe(400)
    const n = (await minta('POST', '/notulensi', { ...dasar, tautanDrive: 'https://drive.google.com/x' })).data
    expect(n).toMatchObject({ peserta: 'Uji\nBudi', tautanDrive: 'https://drive.google.com/x', foto: [] })
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
    const kirim = (isi) => fetch(`${basis}/notulensi/${n.id}/foto`, { method: 'POST', headers: { cookie }, body: isi })
    expect((await kirim('bukan gambar')).status).toBe(415)
    const foto = await kirim(png).then((r) => r.json())
    const url = `${basis}/notulensi/${n.id}/foto/${foto.id}`
    expect((await fetch(url, { headers: { cookie } })).headers.get('content-type')).toBe('image/webp')
    expect((await fetch(url)).status).toBe(401)
    expect((await minta('DELETE', `/notulensi/${n.id}/foto/${foto.id}`)).status).toBe(200)
  })
})

describe('folder dokumentasi', () => {
  it('menyimpan rentang tanggal, lokasi, dan ketua pelaksana (opsional)', async () => {
    const dasar = { namaKegiatan: 'Bakti sosial', tanggalKegiatan: '2026-12-01', tautanFolder: 'https://drive.google.com/x' }
    expect((await minta('POST', '/kelola/dokumentasi', { ...dasar, tanggalSelesai: '2026-11-30' })).status).toBe(400)
    const r = await minta('POST', '/kelola/dokumentasi', { ...dasar, tanggalSelesai: '2026-12-02', lokasi: 'Pamulang', ketuaPelaksana: 'Sari' })
    expect(r.status).toBe(201)
    expect(r.data).toMatchObject({ tanggalSelesai: '2026-12-02', lokasi: 'Pamulang', ketuaPelaksana: 'Sari' })
    expect((await minta('POST', '/kelola/dokumentasi', dasar)).status).toBe(201)
  })
})

describe('konten sosmed', () => {
  it('menerima Threads, platform tambahan, podcast, dan tanggal publish', async () => {
    const dasar = { judul: 'Episode uji', platform: 'Spotify', jenis: 'podcast', jadwalTayang: '2026-12-10' }
    const r = await minta('POST', '/kelola/sosmed', { ...dasar, tanggalPublish: '2026-12-11' })
    expect(r.status).toBe(201)
    expect(r.data).toMatchObject({ platform: 'Spotify', jenis: 'podcast', tanggalPublish: '2026-12-11' })
    expect((await minta('PATCH', `/kelola/sosmed/${r.data.id}`, { platform: 'threads' })).data).toMatchObject({ platform: 'threads', tanggalPublish: '2026-12-11' })
    expect((await minta('POST', '/kelola/sosmed', { ...dasar, platform: '  ' })).status).toBe(400)
  })
})

describe('gambar konten dan tautan galeri', () => {
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')

  it('mengunggah, menampilkan, dan menghapus gambar konten; ubah sebagian tidak mengosongkan isian lain', async () => {
    const cookie = `hmsi_session=${jwt.sign({ sub: 'hk' }, RAHASIA)}`
    const k = (await minta('POST', '/kelola/sosmed', { judul: 'Poster uji', platform: 'threads', jenis: 'feed', jadwalTayang: '2026-12-10', takrir: 'tetap ada' })).data
    expect(k).toMatchObject({ foto: [], bisaFoto: true })
    const url = `${basis}/kelola/sosmed/${k.id}/foto`
    const g = await fetch(url, { method: 'POST', headers: { cookie }, body: png }).then((r) => r.json())
    expect((await fetch(`${url}/${g.id}`, { headers: { cookie } })).headers.get('content-type')).toBe('image/webp')
    expect((await fetch(`${url}/${g.id}`)).status).toBe(401)
    expect((await minta('PATCH', `/kelola/sosmed/${k.id}`, { status: 'tayang' })).data).toMatchObject({ takrir: 'tetap ada', foto: [g.id] })
    expect((await minta('DELETE', `/kelola/sosmed/${k.id}/foto/${g.id}`)).status).toBe(200)
  })

  it('menyimpan tautan Drive album tanpa menampilkannya ke publik', async () => {
    const dasar = { nama: 'Album uji', jenis: 'lainnya', bidang: 'HUMINKOM', status: 'terbit', namaEn: 'Test album' }
    expect((await minta('POST', '/kelola/galeri', { ...dasar, tautanDrive: 'https://contoh.test' })).status).toBe(400)
    const a = (await minta('POST', '/kelola/galeri', dasar)).data
    const u = (await minta('PATCH', `/kelola/galeri/${a.id}`, { tautanDrive: 'https://drive.google.com/drive/folders/abc' })).data
    expect(u).toMatchObject({ tautanDrive: 'https://drive.google.com/drive/folders/abc', bidang: 'HUMINKOM', namaEn: 'Test album' })
    expect((await minta('GET', `/galeri/${a.id}`)).data.tautanDrive).toBeUndefined()
  })
})
