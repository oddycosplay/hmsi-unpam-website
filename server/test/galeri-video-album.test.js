// @vitest-environment node
// Video Drive boleh dimasukkan ke folder album (mis. Dies Natalis): tampil di album, bukan di daftar video lepas.
import { randomUUID } from 'node:crypto'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const dir = mkdtempSync(join(tmpdir(), 'hmsi-galvid-'))
process.env.DB_FILE = join(dir, 'uji.db')
process.env.UPLOAD_DIR = join(dir, 'berkas')

let server
let base
let db
let cookie

beforeAll(async () => {
  ;({ db } = await import('../src/db.js'))
  const express = (await import('express')).default
  const cookieParser = (await import('cookie-parser')).default
  const { loadUser } = await import('../src/auth.js')
  const { publikGaleri, kelolaGaleri } = await import('../src/routes/galeri.js')
  const { config } = await import('../src/config.js')
  const jwt = (await import('jsonwebtoken')).default
  const id = randomUUID()
  db.prepare("insert into users (id, email, nama, role, status, password_hash, email_verified) values (?,?,?,'super_admin','approved','x',1)").run(id, 'sa@uji.test', 'SA')
  cookie = `hmsi_session=${jwt.sign({ sub: id }, config.jwtSecret)}`
  const app = express()
  app.use(express.json())
  app.use(cookieParser())
  app.use(loadUser)
  app.use('/api', publikGaleri)
  app.use('/api/kelola', kelolaGaleri)
  server = app.listen(0)
  base = `http://127.0.0.1:${server.address().port}/api`
})

afterAll(() => new Promise((resolve) => server.close(resolve)))

const minta = async (method, path, body) => {
  const r = await fetch(base + path, { method, headers: { 'content-type': 'application/json', cookie }, body: body ? JSON.stringify(body) : undefined })
  return { status: r.status, data: r.status === 204 ? null : await r.json() }
}

describe('video di dalam folder album', () => {
  it('video berfolder tampil di album, hilang dari daftar lepas, dan kembali lepas saat album dihapus', async () => {
    const album = await minta('POST', '/kelola/galeri', { nama: 'Dies Natalis Uji', jenis: 'internal', status: 'terbit' })
    expect(album.status).toBe(201)
    const url = 'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOp/view'
    const dalam = await minta('POST', '/kelola/video-galeri', { judul: 'Video dalam folder', driveUrl: url, jenis: 'internal', albumId: album.data.id })
    const lepas = await minta('POST', '/kelola/video-galeri', { judul: 'Video lepas', driveUrl: url, jenis: 'internal' })
    expect(dalam.status).toBe(201)
    expect(dalam.data.albumId).toBe(album.data.id)

    const detail = await minta('GET', `/galeri/${album.data.id}`)
    expect(detail.data.video.map((v) => v.judul)).toEqual(['Video dalam folder'])
    const kartu = (await minta('GET', '/galeri')).data.find((a) => a.id === album.data.id)
    expect(kartu.jumlahVideo).toBe(1)
    expect(kartu.sampulUrl).toContain('drive.google.com/thumbnail?id=1AbCdEfGhIjKlMnOp')
    const daftar = await minta('GET', '/video-galeri')
    expect(daftar.data.map((v) => v.judul)).toEqual(['Video lepas'])

    const salah = await minta('PATCH', `/kelola/video-galeri/${lepas.data.id}`, { albumId: 'tidak-ada' })
    expect(salah.status).toBe(400)

    await minta('DELETE', `/kelola/galeri/${album.data.id}`)
    const sesudah = await minta('GET', '/video-galeri')
    expect(sesudah.data.map((v) => v.judul).sort()).toEqual(['Video dalam folder', 'Video lepas'])
  })
})
