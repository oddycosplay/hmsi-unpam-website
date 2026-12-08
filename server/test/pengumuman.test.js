// @vitest-environment node
// Uji gambar pengumuman: unggah, ganti, hapus, dan penolakan isian yang tidak sah.
import { randomUUID } from 'node:crypto'
import { existsSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

vi.mock('../src/mailer.js', () => ({ sendMail: vi.fn(), mailEnabled: false }))

const dir = mkdtempSync(join(tmpdir(), 'hmsi-png-'))
process.env.DB_FILE = join(dir, 'uji.db')
process.env.UPLOAD_DIR = join(dir, 'berkas')

let server
let base
let cookie
let png
let imageDir

beforeAll(async () => {
  const { db } = await import('../src/db.js')
  const express = (await import('express')).default
  const cookieParser = (await import('cookie-parser')).default
  const { loadUser } = await import('../src/auth.js')
  const { publik, kelola } = await import('../src/routes/pengumuman.js')
  const { config } = await import('../src/config.js')
  ;({ imageDir } = await import('../src/upload.js'))
  const jwt = (await import('jsonwebtoken')).default
  const sharp = (await import('sharp')).default
  png = await sharp({ create: { width: 20, height: 10, channels: 3, background: '#1e40af' } }).png().toBuffer()

  const id = randomUUID()
  db.prepare("insert into users (id, email, nama, role, status, password_hash, email_verified) values (?,?,'Pengurus','pengurus','approved','x',1)").run(id, `${id}@uji.local`)
  cookie = `hmsi_session=${jwt.sign({ sub: id }, config.jwtSecret)}`

  const app = express()
  app.use(express.json())
  app.use(cookieParser())
  app.use(loadUser)
  app.use('/api', publik)
  app.use('/api/kelola', kelola)
  server = app.listen(0)
  base = `http://127.0.0.1:${server.address().port}/api`
})

afterAll(() => new Promise((resolve) => server.close(resolve)))

async function minta(method, path, body) {
  const mentah = Buffer.isBuffer(body)
  const r = await fetch(base + path, { method, headers: { 'content-type': mentah ? 'image/png' : 'application/json', cookie }, body: body && (mentah ? body : JSON.stringify(body)) })
  return { status: r.status, data: r.status === 204 ? null : await r.json() }
}
const berkas = (url) => join(imageDir, url.split('/').pop())

describe('gambar pengumuman', () => {
  it('diunggah, diganti, dibuang, dan ikut terhapus bersama pengumumannya', async () => {
    const { data: p } = await minta('POST', '/kelola/pengumuman', { judul: 'Judul uji', isi: 'Isi pengumuman uji coba.', status: 'terbit' })

    const satu = await minta('POST', `/kelola/pengumuman/${p.id}/gambar`, png)
    expect(satu.status).toBe(201)
    expect(satu.data.gambarUrl).toMatch(/^\/api\/gambar\/.+\.webp$/)
    expect(existsSync(berkas(satu.data.gambarUrl))).toBe(true)
    expect((await minta('GET', '/pengumuman')).data[0].gambarUrl).toBe(satu.data.gambarUrl)

    // Mengubah isian lain tidak menghilangkan gambar.
    expect((await minta('PATCH', `/kelola/pengumuman/${p.id}`, { judul: 'Judul baru' })).data.gambarUrl).toBe(satu.data.gambarUrl)

    const dua = await minta('POST', `/kelola/pengumuman/${p.id}/gambar`, png)
    expect(existsSync(berkas(dua.data.gambarUrl))).toBe(true)
    expect((await minta('GET', '/pengumuman')).data[0].gambarUrl).toBe(dua.data.gambarUrl)

    const kosong = await minta('PATCH', `/kelola/pengumuman/${p.id}`, { gambarUrl: null })
    expect(kosong.data.gambarUrl).toBeUndefined()
    expect(existsSync(berkas(dua.data.gambarUrl))).toBe(false)

    const tiga = await minta('POST', `/kelola/pengumuman/${p.id}/gambar`, png)
    expect((await minta('DELETE', `/kelola/pengumuman/${p.id}`)).status).toBe(204)
    expect(existsSync(berkas(tiga.data.gambarUrl))).toBe(false)
  })

  it('menolak berkas bukan gambar dan alamat gambar buatan sendiri', async () => {
    const { data: p } = await minta('POST', '/kelola/pengumuman', { judul: 'Judul uji', isi: 'Isi pengumuman uji coba.' })
    expect((await minta('POST', `/kelola/pengumuman/${p.id}/gambar`, Buffer.from('bukan gambar'))).status).toBe(415)
    expect((await minta('PATCH', `/kelola/pengumuman/${p.id}`, { gambarUrl: '/api/gambar/milik-orang.webp' })).status).toBe(400)
    expect((await minta('POST', '/kelola/pengumuman/tidak-ada/gambar', png)).status).toBe(404)
  })
})
