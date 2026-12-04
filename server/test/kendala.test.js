// @vitest-environment node
// Uji alur laporan kendala: kendala HIMA ke Pembimbing, kendala website ke Super Admin dengan tiket testcase.
import { randomUUID } from 'node:crypto'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../src/mailer.js', () => ({ sendMail: vi.fn(), mailEnabled: false }))

const dir = mkdtempSync(join(tmpdir(), 'hmsi-kendala-'))
process.env.DB_FILE = join(dir, 'uji.db')
process.env.UPLOAD_DIR = join(dir, 'berkas')

let server
let base
let db

beforeAll(async () => {
  ;({ db } = await import('../src/db.js'))
  const express = (await import('express')).default
  const cookieParser = (await import('cookie-parser')).default
  const { loadUser } = await import('../src/auth.js')
  const { kendalaRouter } = await import('../src/routes/kendala.js')
  const app = express()
  app.use(express.json())
  app.use(cookieParser())
  app.use(loadUser)
  app.use('/api/kendala', kendalaRouter)
  server = app.listen(0)
  base = `http://127.0.0.1:${server.address().port}/api/kendala`
})

afterAll(() => new Promise((resolve) => server.close(resolve)))

beforeEach(() => {
  db.exec('delete from laporan_kendala_balasan; delete from laporan_kendala; delete from users;')
})

async function buatUser({ nama, role = 'pengurus', jabatan = null, bidang = '' }) {
  const { config } = await import('../src/config.js')
  const jwt = (await import('jsonwebtoken')).default
  const id = randomUUID()
  db.prepare("insert into users (id, email, nama, role, jabatan, bidang, status, password_hash, email_verified) values (?,?,?,?,?,?,'approved','x',1)").run(id, `${id}@uji.local`, nama, role, jabatan, bidang)
  return { id, nama, cookie: `hmsi_session=${jwt.sign({ sub: id }, config.jwtSecret)}` }
}

async function minta(method, path, user, body) {
  const r = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json', cookie: user.cookie },
    body: body ? JSON.stringify(body) : undefined,
  })
  return { status: r.status, data: await r.json() }
}

const laporanHima = { kategori: 'bidang_hima', judul: 'Proker tertunda', isi: 'Anggaran bidang belum cair sampai sekarang.' }
const laporanWeb = { kategori: 'sistem_website', judul: 'Tombol daftar error', isi: 'Tombol daftar tidak merespons di halaman rekrutmen.' }

describe('laporan kendala', () => {
  it('kendala HIMA hanya dilaporkan pengurus bidang', async () => {
    const anggota = await buatUser({ nama: 'Anggota', role: 'anggota' })
    const pengurusBidang = await buatUser({ nama: 'Pengurus MB', jabatan: 'anggota', bidang: 'MB' })
    expect((await minta('POST', '', anggota, laporanHima)).status).toBe(403)
    const r = await minta('POST', '', pengurusBidang, laporanHima)
    expect(r.status).toBe(201)
    expect(r.data.bidang).toBe('MB')
    expect(r.data.tiketKode).toBe('')
  })

  it('kendala website ke Super Admin mendapat tiket testcase berurutan, dan pembina tidak melihatnya', async () => {
    const pembina = await buatUser({ nama: 'Pembina', role: 'pembina' })
    const superAdmin = await buatUser({ nama: 'Super', role: 'super_admin' })
    const anggota = await buatUser({ nama: 'Anggota', role: 'anggota' })
    const a = await minta('POST', '', anggota, laporanWeb)
    const b = await minta('POST', '', pembina, { ...laporanWeb, judul: 'Halaman galeri kosong' })
    expect(a.data.tiketKode).toBe('')
    expect(b.data.tiketKode).toBe('')
    const selesaiA = await minta('PATCH', `/${a.data.id}/status`, superAdmin, { status: 'selesai' })
    const selesaiB = await minta('PATCH', `/${b.data.id}/status`, superAdmin, { status: 'selesai' })
    expect(selesaiA.data.tiketKode).toBe('TC-0001')
    expect(selesaiB.data.tiketKode).toBe('TC-0002')
    const lihatPembina = await minta('GET', '', pembina)
    expect(lihatPembina.data.map((l) => l.id)).toEqual([b.data.id])
    const lihatSuper = await minta('GET', '', superAdmin)
    expect(lihatSuper.data).toHaveLength(2)
  })

  it('Super Admin menyelesaikan kendala website dan mengirim pesan ke pelapor', async () => {
    const anggota = await buatUser({ nama: 'Anggota', role: 'anggota' })
    const ketum = await buatUser({ nama: 'Ketum', jabatan: 'ketum', bidang: 'BPH' })
    const superAdmin = await buatUser({ nama: 'Super', role: 'super_admin' })
    const dibuat = await minta('POST', '', anggota, laporanWeb)
    expect((await minta('PATCH', `/${dibuat.data.id}/status`, ketum, { status: 'selesai' })).status).toBe(403)
    const selesai = await minta('PATCH', `/${dibuat.data.id}/status`, superAdmin, { status: 'selesai', pesan: 'Sudah diperbaiki, silakan coba lagi.' })
    expect(selesai.data.status).toBe('selesai')
    const dilihat = await minta('GET', '', anggota)
    expect(dilihat.data[0].balasan.map((b) => b.isi)).toEqual(['Sudah diperbaiki, silakan coba lagi.'])
  })

  it('balasan baru ditandai untuk pelapor sampai dilihat', async () => {
    const anggota = await buatUser({ nama: 'Anggota', role: 'anggota' })
    const superAdmin = await buatUser({ nama: 'Super', role: 'super_admin' })
    const dibuat = await minta('POST', '', anggota, laporanWeb)
    expect(dibuat.data.baru).toBe(false)
    await minta('POST', `/${dibuat.data.id}/balasan`, superAdmin, { isi: 'Sedang kami periksa.' })
    expect((await minta('GET', '', anggota)).data[0].baru).toBe(true)
    await minta('POST', `/${dibuat.data.id}/dilihat`, anggota)
    expect((await minta('GET', '', anggota)).data[0].baru).toBe(false)
  })
})
