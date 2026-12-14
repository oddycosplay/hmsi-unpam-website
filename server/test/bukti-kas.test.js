// @vitest-environment node
import { spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import Database from 'better-sqlite3'
import jwt from 'jsonwebtoken'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

// Screenshot bukti transfer hanya boleh dibuka oleh yang berhak membaca kas.
const RAHASIA = 'rahasia-uji-bukti-kas'
const PERAN = {
  bendahara: ['pengurus', 'bendahara', 'Badan Pengurus Harian'],
  staf: ['pengurus', null, 'Pengembangan Akademik'],
}

let api
let basis

const portKosong = () =>
  new Promise((resolve) => {
    const s = createServer().listen(0, () => {
      const { port } = s.address()
      s.close(() => resolve(port))
    })
  })

const cookie = (sub) => `hmsi_session=${jwt.sign({ sub }, RAHASIA)}`
const ambil = (nama, sub) =>
  fetch(`${basis}/api/kelola/kas/bukti-berkas/${nama}`, { headers: sub ? { cookie: cookie(sub) } : {} })

beforeAll(async () => {
  const dir = mkdtempSync(join(tmpdir(), 'hmsi-bukti-'))
  const folder = join(dir, 'berkas', 'privat', 'lpj-bendahara-bukti')
  mkdirSync(folder, { recursive: true })
  writeFileSync(join(folder, 'bukti-h1-01.jpeg'), 'isi-uji')
  writeFileSync(join(dir, 'berkas', 'rahasia.txt'), 'jangan')
  const port = await portKosong()
  basis = `http://127.0.0.1:${port}`
  const env = {
    ...process.env,
    DB_FILE: join(dir, 'uji.db'),
    UPLOAD_DIR: join(dir, 'berkas'),
    API_PORT: String(port),
    JWT_SECRET: RAHASIA,
    NODE_ENV: 'test',
    SMTP_HOST: '',
    ADMIN_EMAIL: '',
    ADMIN_PASSWORD: '',
  }
  api = spawn(process.execPath, ['src/index.js'], { cwd: fileURLToPath(new URL('..', import.meta.url)), env, stdio: 'ignore' })
  for (let i = 0; i < 200; i++) {
    if (await fetch(`${basis}/api/health`).then((r) => r.ok).catch(() => false)) break
    await new Promise((r) => setTimeout(r, 250))
  }
  const db = new Database(env.DB_FILE)
  for (const [id, [role, jabatan, bidang]] of Object.entries(PERAN)) {
    db.prepare("insert into users (id, email, nama, role, jabatan, bidang, status, password_hash, email_verified) values (?,?,?,?,?,?,'approved','x',1)").run(
      id,
      `${id}@uji.local`,
      id,
      role,
      jabatan,
      bidang,
    )
  }
  db.close()
}, 60000)

afterAll(() => api?.kill())

describe('screenshot bukti kas', () => {
  it('ditolak tanpa login dan bagi yang tidak berhak membaca kas', async () => {
    expect((await ambil('bukti-h1-01.jpeg')).status).toBe(401)
    expect((await ambil('bukti-h1-01.jpeg', 'staf')).status).toBe(403)
  })

  it('bisa dibuka bendahara', async () => {
    const res = await ambil('bukti-h1-01.jpeg', 'bendahara')
    expect(res.status).toBe(200)
    expect(res.headers.get('cache-control')).toContain('private')
    expect(await res.text()).toBe('isi-uji')
  })

  it('menolak nama di luar pola bukti', async () => {
    expect((await ambil('..%2F..%2Frahasia.txt', 'bendahara')).status).toBe(404)
  })
})
