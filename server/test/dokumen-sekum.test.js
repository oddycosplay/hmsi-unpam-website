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

const RAHASIA = 'rahasia-uji-dokumen-sekum'
const PERAN = {
  sekum: ['pengurus', 'sekum', 'Badan Pengurus Harian'],
  stafPa: ['pengurus', null, 'Pengembangan Akademik'],
  pembina: ['pembina', null, ''],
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

beforeAll(async () => {
  const dir = mkdtempSync(join(tmpdir(), 'hmsi-dok-sekum-'))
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
  for (let i = 0; i < 80; i++) {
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
}, 30000)

afterAll(() => {
  api?.kill()
})

describe('arsip dokumen menu kegiatan khusus sekum', () => {
  const pdf = Buffer.from('%PDF-1.4\n%uji\n')

  it('menampilkan semua menu kegiatan khusus hanya untuk sekum saat kosong', async () => {
    const resSekum = await fetch(`${basis}/api/dokumen/folder`, { headers: { cookie: cookie('sekum') } })
    expect(resSekum.status).toBe(200)
    const foldersSekum = await resSekum.json()
    expect(foldersSekum.filter((f) => !f.kategoriBidang).map((f) => f.nama)).toEqual([
      'Dokumen umum',
      'Dokumen Internal',
      'Musyawarah Besar (MUBES)',
      'Rapat Internal Pengurus',
      'LDKO',
      'PKKMB',
      'MAKRAB',
      'Rekrutmen (Open Recruitment)',
      'RAKASI',
      'HIMA EXCURSION',
      'Seminar / Workshop',
    ])

    const resStaf = await fetch(`${basis}/api/dokumen/folder`, { headers: { cookie: cookie('stafPa') } })
    expect(resStaf.status).toBe(200)
    const foldersStaf = await resStaf.json()
    expect(foldersStaf.filter((f) => !f.kategoriBidang).map((f) => f.nama)).toEqual(['Dokumen umum'])
  })

  it('menolak unggah ke menu kegiatan khusus sekum oleh pengurus lain', async () => {
    const res = await fetch(`${basis}/api/dokumen?proposalId=mubes&jenis=notulensi&akses=pengurus`, {
      method: 'POST',
      headers: { cookie: cookie('stafPa'), 'x-nama-berkas': 'tatib-mubes.pdf' },
      body: pdf,
    })
    expect(res.status).toBe(403)
  })

  it('mengizinkan sekum mengunggah ke folder khusus sekum dan menerapkan visibilitas akses', async () => {
    const upMubes = await fetch(`${basis}/api/dokumen?proposalId=mubes&jenis=notulensi&akses=pengurus`, {
      method: 'POST',
      headers: { cookie: cookie('sekum'), 'x-nama-berkas': 'ketetapan-mubes.pdf' },
      body: pdf,
    })
    expect(upMubes.status).toBe(201)
    const dokMubes = await upMubes.json()
    expect(dokMubes.folderKey).toBe('mubes')

    const upInternal = await fetch(`${basis}/api/dokumen?proposalId=internal&jenis=internal&akses=internal`, {
      method: 'POST',
      headers: { cookie: cookie('sekum'), 'x-nama-berkas': 'sk-internal.pdf' },
      body: pdf,
    })
    expect(upInternal.status).toBe(201)
    const dokInternal = await upInternal.json()
    expect(dokInternal.folderKey).toBe('internal')

    const listMubesStaf = await fetch(`${basis}/api/dokumen?proposalId=mubes`, { headers: { cookie: cookie('stafPa') } }).then((r) => r.json())
    expect(listMubesStaf).toHaveLength(1)
    expect(listMubesStaf[0].nama).toBe('ketetapan-mubes.pdf')

    const listInternalStaf = await fetch(`${basis}/api/dokumen?proposalId=internal`, { headers: { cookie: cookie('stafPa') } }).then((r) => r.json())
    expect(listInternalStaf).toHaveLength(0)

    const listInternalPembina = await fetch(`${basis}/api/dokumen?proposalId=internal`, { headers: { cookie: cookie('pembina') } }).then((r) => r.json())
    expect(listInternalPembina).toHaveLength(1)
    expect(listInternalPembina[0].nama).toBe('sk-internal.pdf')
  })
})
