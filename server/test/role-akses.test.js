// @vitest-environment node
// Uji manajemen matriks Akses Fitur oleh Super Admin dan integrasinya dengan /api/auth/me & /api/auth/login.
import bcrypt from 'bcryptjs'
import { randomUUID } from 'node:crypto'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../src/mailer.js', () => ({ sendMail: vi.fn(), mailEnabled: false }))

const dir = mkdtempSync(join(tmpdir(), 'hmsi-role-akses-'))
process.env.DB_FILE = join(dir, 'uji.db')
process.env.UPLOAD_DIR = join(dir, 'berkas')

let server
let base
let db
let FITUR_CATALOG
let TARGET_ROLES
let resolveTargetKey

beforeAll(async () => {
  ;({ db } = await import('../src/db.js'))
  ;({ FITUR_CATALOG, TARGET_ROLES, resolveTargetKey } = await import('../src/roleAksesCatalog.js'))
  const express = (await import('express')).default
  const cookieParser = (await import('cookie-parser')).default
  const { loadUser } = await import('../src/auth.js')
  const roleAksesRoutes = (await import('../src/routes/roleAkses.js')).default
  const authRoutes = (await import('../src/routes/auth.js')).default
  const app = express()
  app.use(express.json())
  app.use(cookieParser())
  app.use(loadUser)
  app.use('/api/admin/akses-fitur', roleAksesRoutes)
  app.use('/api/auth', authRoutes)
  server = app.listen(0)
  base = `http://127.0.0.1:${server.address().port}`
})

afterAll(() => new Promise((resolve) => server.close(resolve)))

beforeEach(() => {
  db.exec('delete from role_akses_fitur; delete from log_sesi; delete from trafik; delete from users;')
})

async function buatUser({ nama, role = 'pengurus', jabatan = null, bidang = '', password = null }) {
  const { config } = await import('../src/config.js')
  const jwt = (await import('jsonwebtoken')).default
  const id = randomUUID()
  const email = `${id}@uji.local`
  const hash = password ? await bcrypt.hash(password, 4) : 'x'
  db.prepare(
    "insert into users (id, email, nama, role, jabatan, bidang, status, password_hash, email_verified) values (?,?,?,?,?,?,'approved',?,1)",
  ).run(id, email, nama, role, jabatan, bidang, hash)
  return { id, email, nama, cookie: `hmsi_session=${jwt.sign({ sub: id }, config.jwtSecret)}` }
}

async function minta(method, path, user, body) {
  const headers = { 'content-type': 'application/json' }
  if (user?.cookie) headers.cookie = user.cookie
  const r = await fetch(base + path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  return { status: r.status, data: await r.json() }
}

describe('manajemen akses fitur (super_admin)', () => {
  it('resolveTargetKey memetakan seluruh role dan sub-role dengan tepat', () => {
    expect(resolveTargetKey({ role: 'super_admin' })).toBe('super_admin')
    expect(resolveTargetKey({ role: 'admin' })).toBe('admin')
    expect(resolveTargetKey({ role: 'pembina' })).toBe('pembina')
    expect(resolveTargetKey({ role: 'kaprodi' })).toBe('kaprodi')
    expect(resolveTargetKey({ role: 'anggota' })).toBe('anggota')
    expect(resolveTargetKey({ role: 'pengurus', jabatan: 'ketum', bidang: 'BPH' })).toBe('pengurus:ketum')
    expect(resolveTargetKey({ role: 'pengurus', jabatan: 'sekum', bidang: '' })).toBe('pengurus:sekum')
    expect(resolveTargetKey({ role: 'pengurus', jabatan: 'bendahara', bidang: '' })).toBe('pengurus:bendahara')
    expect(resolveTargetKey({ role: 'pengurus', jabatan: 'anggota', bidang: 'PA' })).toBe('pengurus:PA')
    expect(resolveTargetKey({ role: 'pengurus', jabatan: 'kepala_bidang', bidang: 'PAO' })).toBe('pengurus:PAO')
    expect(resolveTargetKey({ role: 'pengurus', jabatan: 'wakil_kabid', bidang: 'HUMINKOM' })).toBe('pengurus:HUMINKOM')
    expect(resolveTargetKey({ role: 'pengurus', jabatan: 'anggota', bidang: 'KWH' })).toBe('pengurus:KWH')
    expect(resolveTargetKey({ role: 'pengurus', jabatan: 'anggota', bidang: 'Minat dan Bakat' })).toBe('pengurus:MB')
    expect(resolveTargetKey({ role: 'pengurus', jabatan: 'anggota', bidang: 'BPH' })).toBe('pengurus:BPH')
  })

  it('menolak akses tanpa login (401) dan non-super_admin (403) pada GET, PUT, RESET', async () => {
    const admin = await buatUser({ nama: 'Admin Biasa', role: 'admin' })
    const ketum = await buatUser({ nama: 'Ketum', role: 'pengurus', jabatan: 'ketum', bidang: 'BPH' })
    const pembina = await buatUser({ nama: 'Pembina', role: 'pembina' })
    const anggota = await buatUser({ nama: 'Anggota', role: 'anggota' })

    expect((await minta('GET', '/api/admin/akses-fitur', null)).status).toBe(401)

    for (const u of [admin, ketum, pembina, anggota]) {
      expect((await minta('GET', '/api/admin/akses-fitur', u)).status).toBe(403)
      expect((await minta('PUT', '/api/admin/akses-fitur/admin', u, { akses: { '/dashboard/admin/faq': false } })).status).toBe(403)
      expect((await minta('POST', '/api/admin/akses-fitur/admin/reset', u)).status).toBe(403)
    }
  })

  it('GET /api/admin/akses-fitur mengembalikan katalog target, fitur, defaults, dan matrix lengkap', async () => {
    const superAdmin = await buatUser({ nama: 'Super Admin', role: 'super_admin' })
    const r = await minta('GET', '/api/admin/akses-fitur', superAdmin)
    expect(r.status).toBe(200)
    expect(r.data.targets).toHaveLength(TARGET_ROLES.length)
    expect(r.data.fitur).toHaveLength(FITUR_CATALOG.length)
    expect(Object.keys(r.data.matrix)).toHaveLength(TARGET_ROLES.length)
    expect(r.data.matrix.admin['/dashboard/admin']).toBe(true)
    expect(r.data.matrix.admin['/dashboard/pengurus/keuangan']).toBe(false)
    expect(r.data.matrix['pengurus:HUMINKOM']['/dashboard/pengurus/berita']).toBe(true)
    expect(r.data.matrix['pengurus:KWH']['/dashboard/pengurus/usaha']).toBe(true)
    expect(r.data.matrix['pengurus:MB']['/dashboard/pengurus/bakat']).toBe(true)
  })

  it('PUT menyimpan override secara persisten, memvalidasi payload, dan RESET mengembalikan bawaan diagram', async () => {
    const superAdmin = await buatUser({ nama: 'Super Admin', role: 'super_admin' })

    // Target tidak dikenal -> 404
    expect((await minta('PUT', '/api/admin/akses-fitur/role_ngawur', superAdmin, { akses: {} })).status).toBe(404)
    expect((await minta('POST', '/api/admin/akses-fitur/role_ngawur/reset', superAdmin)).status).toBe(404)

    // Fitur tidak dikenal atau payload tidak valid -> 400
    expect((await minta('PUT', '/api/admin/akses-fitur/admin', superAdmin, { akses: { '/dashboard/tidak-ada': true } })).status).toBe(400)
    expect((await minta('PUT', '/api/admin/akses-fitur/admin', superAdmin, { akses: { '/dashboard/admin': 'ya' } })).status).toBe(400)

    // Simpan perubahan untuk pengurus:HUMINKOM (dengan URL encoding untuk ':')
    const put = await minta('PUT', '/api/admin/akses-fitur/pengurus%3AHUMINKOM', superAdmin, {
      akses: {
        '/dashboard/pengurus/berita': false,
        '/dashboard/pengurus/usaha': true,
      },
    })
    expect(put.status).toBe(200)
    expect(put.data.ok).toBe(true)
    expect(put.data.targetKey).toBe('pengurus:HUMINKOM')
    expect(put.data.akses['/dashboard/pengurus/berita']).toBe(false)
    expect(put.data.akses['/dashboard/pengurus/usaha']).toBe(true)

    // Persisten di SQLite dan tercermin pada GET berikutnya
    const rows = db.prepare("select fitur_key, aktif, updated_by from role_akses_fitur where target_key = 'pengurus:HUMINKOM'").all()
    expect(rows).toHaveLength(2)
    expect(rows.every((row) => row.updated_by === superAdmin.id)).toBe(true)

    const afterPut = await minta('GET', '/api/admin/akses-fitur', superAdmin)
    expect(afterPut.data.matrix['pengurus:HUMINKOM']['/dashboard/pengurus/berita']).toBe(false)
    expect(afterPut.data.matrix['pengurus:HUMINKOM']['/dashboard/pengurus/usaha']).toBe(true)

    // Reset mengembalikan ke bawaan diagram dan menghapus baris override
    const reset = await minta('POST', '/api/admin/akses-fitur/pengurus%3AHUMINKOM/reset', superAdmin)
    expect(reset.status).toBe(200)
    expect(reset.data.ok).toBe(true)
    expect(reset.data.akses['/dashboard/pengurus/berita']).toBe(true)
    expect(reset.data.akses['/dashboard/pengurus/usaha']).toBe(false)
    expect(db.prepare("select count(*) n from role_akses_fitur where target_key = 'pengurus:HUMINKOM'").get().n).toBe(0)
  })

  it('/api/auth/me tanpa sesi menjawab 200 null, bukan 401 (pemantau situs menghitung 401 sebagai resource rusak)', async () => {
    const r = await minta('GET', '/api/auth/me', null)
    expect(r.status).toBe(200)
    expect(r.data).toBeNull()
  })

  it('/api/auth/me dan /api/auth/login mengembalikan aksesFitur dinamis sesuai perubahan Super Admin', async () => {
    const superAdmin = await buatUser({ nama: 'Super Admin', role: 'super_admin' })
    const admin = await buatUser({ nama: 'Admin', role: 'admin', password: 'password123' })
    const huminkom = await buatUser({ nama: 'Staff Huminkom', role: 'pengurus', jabatan: 'anggota', bidang: 'HUMINKOM' })

    // Super admin mendapat seluruh fitur katalog kecuali pesan kontak
    const meSuper = await minta('GET', '/api/auth/me', superAdmin)
    expect(meSuper.status).toBe(200)
    expect(meSuper.data.aksesFitur).toHaveLength(FITUR_CATALOG.length - 1)
    expect(meSuper.data.aksesFitur).not.toContain('/dashboard/pengurus/pesan-kontak')

    // Admin awal memiliki /dashboard/admin/faq dan belum memiliki /dashboard/pengurus/galeri
    const meAdminAwal = await minta('GET', '/api/auth/me', admin)
    expect(meAdminAwal.data.aksesFitur).toContain('/dashboard/admin/faq')
    expect(meAdminAwal.data.aksesFitur).not.toContain('/dashboard/pengurus/galeri')

    // Super Admin mengubah akses admin & HUMINKOM
    await minta('PUT', '/api/admin/akses-fitur/admin', superAdmin, {
      akses: {
        '/dashboard/admin/faq': false,
        '/dashboard/pengurus/galeri': true,
      },
    })
    await minta('PUT', '/api/admin/akses-fitur/pengurus%3AHUMINKOM', superAdmin, {
      akses: {
        '/dashboard/pengurus/sosmed': false,
      },
    })

    // /api/auth/me dan /api/auth/login langsung mencerminkan perubahan
    const meAdminBaru = await minta('GET', '/api/auth/me', admin)
    expect(meAdminBaru.data.aksesFitur).not.toContain('/dashboard/admin/faq')
    expect(meAdminBaru.data.aksesFitur).toContain('/dashboard/pengurus/galeri')

    const loginAdmin = await minta('POST', '/api/auth/login', null, { email: admin.email, password: 'password123' })
    expect(loginAdmin.status).toBe(200)
    expect(loginAdmin.data.aksesFitur).not.toContain('/dashboard/admin/faq')
    expect(loginAdmin.data.aksesFitur).toContain('/dashboard/pengurus/galeri')

    const meHuminkom = await minta('GET', '/api/auth/me', huminkom)
    expect(meHuminkom.data.aksesFitur).not.toContain('/dashboard/pengurus/sosmed')
    expect(meHuminkom.data.aksesFitur).toContain('/dashboard/pengurus/berita')

    // Reset admin -> /api/auth/me kembali ke bawaan
    await minta('POST', '/api/admin/akses-fitur/admin/reset', superAdmin)
    const meAdminReset = await minta('GET', '/api/auth/me', admin)
    expect(meAdminReset.data.aksesFitur).toContain('/dashboard/admin/faq')
    expect(meAdminReset.data.aksesFitur).not.toContain('/dashboard/pengurus/galeri')
  })
})
