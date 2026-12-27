// @vitest-environment node
// Hak akses lewat server sungguhan (index.js), supaya urutan router ikut teruji.
import { spawn } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import Database from 'better-sqlite3'
import jwt from 'jsonwebtoken'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const RAHASIA = 'rahasia-uji-hak-akses'
const PERAN = {
  anggota: ['anggota', null, ''],
  stafPa: ['pengurus', null, 'Pengembangan Akademik'],
  stafPao: ['pengurus', null, 'Pembinaan Aparatur Organisasi'],
  stafMb: ['pengurus', null, 'Minat dan Bakat'],
  stafHum: ['pengurus', null, 'HUMINKOM'],
  stafKwh: ['pengurus', null, 'Kewirausahaan'],
  stafBph: ['pengurus', null, 'Badan Pengurus Harian'],
  kabidPao: ['pengurus', 'kepala_bidang', 'Pembinaan Aparatur Organisasi'],
  wakilPao: ['pengurus', 'wakil_kabid', 'Pembinaan Aparatur Organisasi'],
  kabidHum: ['pengurus', 'kepala_bidang', 'HUMINKOM'],
  ketum: ['pengurus', 'ketum', 'Badan Pengurus Harian'],
  bendahara: ['pengurus', 'bendahara', 'Badan Pengurus Harian'],
  sekum: ['pengurus', 'sekum', 'Badan Pengurus Harian'],
  pembina: ['pembina', null, ''],
  admin: ['admin', null, ''],
  superadmin: ['super_admin', null, ''],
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

const minta = (peran, method, path, body) =>
  fetch(`${basis}/api${path}`, {
    method,
    headers: { 'content-type': 'application/json', cookie: `hmsi_session=${jwt.sign({ sub: peran }, RAHASIA)}` },
    body: body ? JSON.stringify(body) : undefined,
  }).then((r) => r.status)

const harapkan = async (status, daftarPeran, method, path, body) => {
  for (const peran of daftarPeran) expect([peran, await minta(peran, method, path, body)]).toEqual([peran, status])
}

beforeAll(async () => {
  const dir = mkdtempSync(join(tmpdir(), 'hmsi-akses-'))
  const port = await portKosong()
  basis = `http://127.0.0.1:${port}`
  const env = { ...process.env, DB_FILE: join(dir, 'uji.db'), UPLOAD_DIR: join(dir, 'berkas'), API_PORT: String(port), JWT_SECRET: RAHASIA, NODE_ENV: 'test', SMTP_HOST: '', ADMIN_EMAIL: '', ADMIN_PASSWORD: '' }
  api = spawn(process.execPath, ['src/index.js'], { cwd: fileURLToPath(new URL('..', import.meta.url)), env, stdio: 'ignore' })
  for (let i = 0; i < 80; i++) {
    if (await fetch(`${basis}/api/health`).then((r) => r.ok).catch(() => false)) break
    await new Promise((r) => setTimeout(r, 250))
  }
  const db = new Database(env.DB_FILE)
  for (const [id, [role, jabatan, bidang]] of Object.entries(PERAN))
    db.prepare("insert into users (id, email, nama, role, jabatan, bidang, status, password_hash, email_verified) values (?,?,?,?,?,?,'approved','x',1)").run(id, `${id}@uji.local`, id, role, jabatan, bidang)
  db.prepare("insert into rekrutmen_pendaftar (id, nama, nim, email) values ('r1','Pelamar','231011400009','p@uji.local')").run()
  db.close()
}, 30000)

afterAll(() => {
  api?.kill()
})

describe('penggalangan dana', () => {
  const kampanye = { judul: 'Donasi uji', mulai: '2027-01-10', infoRekening: 'BCA 000', status: 'terbit' }

  it('hanya Bendahara dan Super Admin yang menulis', async () => {
    await harapkan(403, ['stafPa', 'stafPao', 'ketum'], 'POST', '/kelola/dana', kampanye)
    await harapkan(201, ['bendahara', 'superadmin'], 'POST', '/kelola/dana', kampanye)
    for (const [method, path] of [['PATCH', '/kelola/dana/x'], ['DELETE', '/kelola/dana/x'], ['POST', '/kelola/dana/x/mutasi'], ['PATCH', '/kelola/dana/mutasi/x'], ['DELETE', '/kelola/dana/mutasi/x']])
      await harapkan(403, ['stafPa', 'ketum'], method, path, method === 'DELETE' ? undefined : {})
  })

  it('dibaca oleh peran yang punya fitur dana', async () => {
    await harapkan(200, ['ketum', 'bendahara', 'superadmin'], 'GET', '/kelola/dana')
    await harapkan(403, ['stafPa', 'anggota'], 'GET', '/kelola/dana')
  })

  it('laporan internal hanya untuk Bendahara dan tidak pernah tampil di publik', async () => {
    const mintaJson = async (peran, method, path, body) => {
      const r = await fetch(`${basis}/api${path}`, {
        method,
        headers: { 'content-type': 'application/json', cookie: `hmsi_session=${jwt.sign({ sub: peran }, RAHASIA)}` },
        body: body ? JSON.stringify(body) : undefined,
      })
      return { status: r.status, body: await r.json().catch(() => null) }
    }

    await harapkan(400, ['bendahara'], 'POST', '/kelola/dana', {
      judul: 'LPJ Internal Uji',
      mulai: '2027-01-10',
      lingkup: 'internal',
      status: 'terbit',
    })
    const resBuat = await mintaJson('bendahara', 'POST', '/kelola/dana', {
      judul: 'LPJ Internal Uji',
      mulai: '2027-01-10',
      lingkup: 'internal',
      status: 'draf',
    })
    expect(resBuat.status).toBe(201)
    const idInternal = resBuat.body.id

    const daftarBendahara = await mintaJson('bendahara', 'GET', '/kelola/dana')
    expect(daftarBendahara.status).toBe(200)
    expect(daftarBendahara.body.some((x) => x.id === idInternal)).toBe(true)

    const daftarKetum = await mintaJson('ketum', 'GET', '/kelola/dana')
    expect(daftarKetum.status).toBe(200)
    expect(daftarKetum.body.some((x) => x.id === idInternal)).toBe(false)

    const detailKetum = await mintaJson('ketum', 'GET', `/kelola/dana/${idInternal}`)
    expect(detailKetum.status).toBe(403)

    const publikList = await fetch(`${basis}/api/dana`).then((r) => r.json())
    expect(publikList.some((x) => x.id === idInternal)).toBe(false)

    const publikDetail = await fetch(`${basis}/api/dana/${idInternal}`)
    expect(publikDetail.status).toBe(404)

    const resEks = await mintaJson('bendahara', 'POST', '/kelola/dana', {
      judul: 'Donasi Rakasi Uji',
      mulai: '2027-01-10',
      lingkup: 'eksternal',
      status: 'terbit',
    })
    expect(resEks.status).toBe(201)
    const publikDetailEks = await fetch(`${basis}/api/dana/${resEks.body.id}`)
    expect(publikDetailEks.status).toBe(200)
  })
})

describe('pendaftar open recruitment', () => {
  it('dibaca PAO, Admin, dan panel pewawancara saja', async () => {
    for (const path of ['/kelola/rekrutmen/pendaftar', '/kelola/rekrutmen/pendaftar.csv']) {
      await harapkan(200, ['stafPao', 'ketum', 'bendahara', 'admin', 'superadmin'], 'GET', path)
      await harapkan(403, ['anggota', 'stafPa', 'stafMb', 'pembina'], 'GET', path)
    }
    await harapkan(403, ['stafPa'], 'PATCH', '/kelola/rekrutmen/pendaftar/r1', { status: 'lulus' })
  })

  it('dihapus hanya oleh PAO atau Admin', async () => {
    await harapkan(403, ['stafPa', 'ketum'], 'DELETE', '/kelola/rekrutmen/pendaftar/r1')
    await harapkan(204, ['stafPao'], 'DELETE', '/kelola/rekrutmen/pendaftar/r1')
  })

})

// Pemeriksaan fitur di satu router tidak boleh ikut menutup rute router lain di /api/kelola.
describe('akses fitur tidak bocor ke rute lain', () => {
  it.each([
    ['stafHum', '/kelola/berita'],
    ['stafHum', '/kelola/pengumuman'],
    ['stafHum', '/kelola/publikasi'],
    ['stafHum', '/kelola/mitra'],
    ['stafPa', '/kelola/pengumuman'],
    ['stafPa', '/kelola/proker'],
    ['stafPa', '/kelola/publikasi'],
    ['stafMb', '/kelola/prestasi'],
    ['stafKwh', '/kelola/usaha'],
    ['ketum', '/kelola/aspirasi'],
    ['bendahara', '/kelola/struktur'],
    ['pembina', '/kelola/laporan'],
    ['admin', '/kelola/laporan'],
    ['admin', '/kelola/faq'],
  ])('%s membuka %s', async (peran, path) => {
    await harapkan(200, [peran], 'GET', path)
  })

  it('fitur yang tidak dimiliki tetap ditolak', async () => {
    await harapkan(403, ['stafPa'], 'GET', '/kelola/berita')
    await harapkan(403, ['stafPa'], 'GET', '/kelola/usaha')
    await harapkan(403, ['stafPa'], 'GET', '/kelola/galeri')
    await harapkan(403, ['stafPa'], 'GET', '/kelola/hasil-pemilihan')
  })
})

describe('pengurus BPH dan pendaftar', () => {
  it('BPH boleh melihat, tetapi tidak mengubah', async () => {
    await harapkan(200, ['stafBph'], 'GET', '/kelola/rekrutmen/pendaftar')
    await harapkan(200, ['stafBph'], 'GET', '/kelola/rekrutmen/pendaftar.csv')
    await harapkan(403, ['stafBph'], 'PATCH', '/kelola/rekrutmen/pendaftar/r1', { status: 'lulus' })
  })
})

describe('pesan kontak', () => {
  it('hanya Admin, BPH (Ketum, Sekum, Bendahara), serta Kabid dan Wasekbid PAO', async () => {
    const boleh = ['admin', 'ketum', 'sekum', 'bendahara', 'kabidPao', 'wakilPao']
    const tidak = ['stafBph', 'stafPao', 'kabidHum', 'stafPa', 'anggota', 'pembina', 'superadmin']
    await harapkan(200, boleh, 'GET', '/kelola/pesan-kontak')
    await harapkan(403, tidak, 'GET', '/kelola/pesan-kontak')
    await harapkan(403, ['stafPa', 'kabidHum', 'superadmin'], 'PATCH', '/kelola/pesan-kontak/x', { status: 'dibaca' })
  })

  it('menu mengikuti hak yang sama', async () => {
    for (const [peran, punya] of [['admin', true], ['ketum', true], ['sekum', true], ['bendahara', true], ['kabidPao', true], ['wakilPao', true], ['stafBph', false], ['stafPao', false], ['kabidHum', false], ['superadmin', false]]) {
      const me = await fetch(`${basis}/api/auth/me`, { headers: { cookie: `hmsi_session=${jwt.sign({ sub: peran }, RAHASIA)}` } }).then((r) => r.json())
      const fitur = me.aksesFitur ?? me.user?.aksesFitur ?? []
      expect([peran, fitur.includes('/dashboard/pengurus/pesan-kontak')]).toEqual([peran, punya])
    }
  })
})

describe('arsip internal', () => {
  it('dokumentasi, aset, dan konten sosmed hanya untuk pengurus dan Admin', async () => {
    for (const path of ['/kelola/dokumentasi', '/kelola/aset', '/kelola/aset/permintaan', '/kelola/sosmed']) {
      await harapkan(403, ['anggota', 'pembina'], 'GET', path)
      await harapkan(200, ['stafPa', 'admin', 'superadmin'], 'GET', path)
    }
    await harapkan(403, ['anggota'], 'POST', '/kelola/aset/permintaan', {})
  })
})

describe('profil HMSI', () => {
  it('hanya diubah Ketua Umum, Sekretaris Umum, Bendahara, dan Super Admin', async () => {
    await harapkan(403, ['stafPa', 'stafBph', 'kabidHum', 'anggota', 'admin'], 'PUT', '/kelola/profil', { visi: 'Visi uji' })
    await harapkan(200, ['ketum', 'bendahara', 'sekum', 'superadmin'], 'PUT', '/kelola/profil', { visi: 'Visi uji' })
  })
})

describe('Open Recruitment', () => {
  it('diubah hanya BPH, PAO, dan Super Admin', async () => {
    for (const [method, path] of [['PUT', '/kelola/rekrutmen'], ['POST', '/kelola/rekrutmen/tahap'], ['PATCH', '/kelola/rekrutmen/tahap/x'], ['DELETE', '/kelola/rekrutmen/tahap/x'], ['POST', '/kelola/rekrutmen/bidang'], ['PATCH', '/kelola/rekrutmen/bidang/x'], ['DELETE', '/kelola/rekrutmen/bidang/x']]) {
      await harapkan(403, ['stafPa', 'stafMb', 'kabidHum', 'stafKwh'], method, path, method === 'DELETE' ? undefined : {})
      for (const peran of ['stafPao', 'stafBph', 'ketum', 'sekum', 'superadmin']) expect([peran, method, path, await minta(peran, method, path, method === 'DELETE' ? undefined : {})]).not.toEqual([peran, method, path, 403])
    }
  })
})

describe('BILAS', () => {
  it('dibaca dan diubah hanya BPH dan Super Admin', async () => {
    await harapkan(200, ['stafBph', 'ketum', 'sekum', 'bendahara', 'superadmin'], 'GET', '/kelola/aspirasi')
    await harapkan(403, ['stafPa', 'stafPao', 'kabidHum', 'stafMb', 'anggota'], 'GET', '/kelola/aspirasi')
    await harapkan(403, ['stafPa', 'stafPao'], 'PATCH', '/kelola/aspirasi/x', {})
    await harapkan(403, ['stafPa', 'stafPao'], 'DELETE', '/kelola/aspirasi/x')
  })
})

describe('prestasi', () => {
  const isi = { jenis: 'lomba', tahun: 2026, judul: 'Juara uji coba' }

  it('diubah bidang MB, Ketum, Sekum, Bendahara, dan Super Admin', async () => {
    await harapkan(201, ['stafMb', 'ketum', 'sekum', 'bendahara', 'superadmin'], 'POST', '/kelola/prestasi', isi)
    await harapkan(403, ['stafPa', 'stafPao', 'kabidHum', 'stafBph'], 'POST', '/kelola/prestasi', isi)
    await harapkan(404, ['stafMb'], 'PATCH', '/kelola/prestasi/x', {})
    await harapkan(404, ['stafMb'], 'DELETE', '/kelola/prestasi/x')
  })
})

describe('data bakat', () => {
  it('hanya MB, HUMINKOM, dan Admin', async () => {
    await harapkan(200, ['stafMb', 'admin', 'superadmin'], 'GET', '/kelola/bakat')
    await harapkan(403, ['anggota', 'stafPa', 'pembina', 'ketum'], 'GET', '/kelola/bakat')
  })
})
