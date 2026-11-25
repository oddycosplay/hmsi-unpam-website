// @vitest-environment node
// Uji ajuan bidang ke HUMINKOM: folder dokumentasi, permintaan aset, dan konten sosmed.
import { randomUUID } from 'node:crypto'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import Database from 'better-sqlite3'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

vi.mock('../src/mailer.js', () => ({ sendMail: vi.fn(), mailEnabled: false }))

const dir = mkdtempSync(join(tmpdir(), 'hmsi-dok-'))
process.env.DB_FILE = join(dir, 'uji.db')
process.env.UPLOAD_DIR = join(dir, 'berkas')

let server
let base
let db

beforeAll(async () => {
  // Database lama: tabel kosong dengan susunan kolom yang tidak cocok dengan server.
  const lama = new Database(process.env.DB_FILE)
  lama.exec('create table folder_dokumentasi (id text primary key, bidang text, status text, cek_nama integer); create table aset_media (id text primary key, nama text, jenis text, status text); create table permintaan_aset (id text primary key, kebutuhan text); create table konten_sosmed (id text primary key, platform text, jadwal_tayang text)')
  lama.close()

  ;({ db } = await import('../src/db.js'))
  const express = (await import('express')).default
  const cookieParser = (await import('cookie-parser')).default
  const { loadUser } = await import('../src/auth.js')
  const { kelolaFitur } = await import('../src/routes/fitur.js')
  const app = express()
  app.use(express.json())
  app.use(cookieParser())
  app.use(loadUser)
  app.use('/api/kelola', kelolaFitur)
  server = app.listen(0)
  base = `http://127.0.0.1:${server.address().port}/api/kelola`
})

afterAll(() => new Promise((resolve) => server.close(resolve)))

async function buatUser(bidang) {
  const { config } = await import('../src/config.js')
  const jwt = (await import('jsonwebtoken')).default
  const id = randomUUID()
  db.prepare("insert into users (id, email, nama, role, jabatan, bidang, status, password_hash, email_verified) values (?,?,?,'pengurus',null,?,'approved','x',1)").run(id, `${id}@uji.local`, `Kabid ${bidang}`, bidang)
  return `hmsi_session=${jwt.sign({ sub: id }, config.jwtSecret)}`
}

async function minta(method, path, cookie, body) {
  const r = await fetch(base + path, { method, headers: { 'content-type': 'application/json', cookie }, body: body ? JSON.stringify(body) : undefined })
  return { status: r.status, data: await r.json() }
}

describe('folder dokumentasi', () => {
  it('diajukan bidang MB, divalidasi HUMINKOM, lalu masuk Pustaka Aset', async () => {
    const mb = await buatUser('MB')
    const huminkom = await buatUser('HUMINKOM')
    const cek = { cekSampul: true, cekKegiatan: true, cekMateri: true, cekPeserta: true, cekPanitia: true }

    const ajuan = await minta('POST', '/dokumentasi', mb, { namaKegiatan: 'SI-MABAR Fun Futsal', tanggalKegiatan: '2026-11-06', tautanFolder: 'https://drive.google.com/drive/folders/contoh', ...cek })
    expect(ajuan.status).toBe(201)
    expect(ajuan.data).toMatchObject({ bidang: 'MB', status: 'menunggu', cekSampul: true, pengunggahNama: 'Kabid MB' })

    const valid = await minta('POST', `/dokumentasi/${ajuan.data.id}/validasi`, huminkom, { ...cek, status: 'valid' })
    expect(valid.status).toBe(200)
    expect(valid.data).toMatchObject({ status: 'valid', validatorNama: 'Kabid HUMINKOM' })

    const aset = await minta('GET', '/aset', huminkom)
    expect(aset.data).toEqual([expect.objectContaining({ judul: 'Dokumentasi: SI-MABAR Fun Futsal', kategori: 'dokumentasi', bidang: 'MB', folderDokumentasiId: ajuan.data.id })])
  })
})

describe('permintaan aset', () => {
  it('diajukan bidang MB lalu diselesaikan HUMINKOM', async () => {
    const mb = await buatUser('MB')
    const huminkom = await buatUser('HUMINKOM')

    const ajuan = await minta('POST', '/aset/permintaan', mb, { judulPermintaan: 'Poster futsal', kebutuhan: 'Poster ukuran feed Instagram', tenggat: '' })
    expect(ajuan.status).toBe(201)
    expect(ajuan.data).toMatchObject({ bidangPemohon: 'MB', status: 'menunggu', pemohonNama: 'Kabid MB' })

    const selesai = await minta('PATCH', `/aset/permintaan/${ajuan.data.id}`, huminkom, { status: 'selesai', tautanHasil: 'https://drive.google.com/x', catatanValidator: '' })
    expect(selesai.status).toBe(200)
    expect(selesai.data).toMatchObject({ status: 'selesai', tautanHasil: 'https://drive.google.com/x', validatorNama: 'Kabid HUMINKOM' })
  })
})

describe('konten sosmed', () => {
  it('ajuan bidang MB berstatus draf sampai dijadwalkan HUMINKOM', async () => {
    const mb = await buatUser('MB')
    const huminkom = await buatUser('HUMINKOM')
    const isi = { judul: 'Rekap futsal', platform: 'instagram', jenis: 'reels', jadwalTayang: '2026-12-01', tautanKonten: '', tautanDesain: '', takrir: 'Takarir', status: 'terjadwal', catatanValidator: '' }

    const ajuan = await minta('POST', '/sosmed', mb, isi)
    expect(ajuan.status).toBe(201)
    expect(ajuan.data).toMatchObject({ bidang: 'MB', status: 'draf', jenis: 'reels', pengajuNama: 'Kabid MB' })

    const jadwal = await minta('PATCH', `/sosmed/${ajuan.data.id}`, huminkom, isi)
    expect(jadwal.status).toBe(200)
    expect(jadwal.data).toMatchObject({ status: 'terjadwal', validatorNama: 'Kabid HUMINKOM' })
  })
})
