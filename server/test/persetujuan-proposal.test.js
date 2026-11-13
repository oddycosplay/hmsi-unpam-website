// @vitest-environment node
// Uji alur persetujuan proposal (TC-P01 sampai TC-P22 di docs/testcase-persetujuan-proposal.md).
// Memakai basis data sementara dan server Express kecil di atas router proposal.
import { randomUUID } from 'node:crypto'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../src/mailer.js', () => ({ sendMail: vi.fn(), mailEnabled: false }))

const dir = mkdtempSync(join(tmpdir(), 'hmsi-persetujuan-'))
process.env.DB_FILE = join(dir, 'uji.db')
process.env.UPLOAD_DIR = join(dir, 'berkas')

let server
let base
let db
let jwt
let config
let sendMail

beforeAll(async () => {
  ;({ db } = await import('../src/db.js'))
  ;({ config } = await import('../src/config.js'))
  ;({ sendMail } = await import('../src/mailer.js'))
  jwt = (await import('jsonwebtoken')).default
  const express = (await import('express')).default
  const cookieParser = (await import('cookie-parser')).default
  const { loadUser } = await import('../src/auth.js')
  const proposalRoutes = (await import('../src/routes/proposals.js')).default

  const app = express()
  app.use(express.json())
  app.use(cookieParser())
  app.use(loadUser)
  app.use('/api/proposals', proposalRoutes)
  server = app.listen(0)
  base = `http://127.0.0.1:${server.address().port}/api/proposals`
})

afterAll(() => new Promise((resolve) => server.close(resolve)))

beforeEach(() => {
  db.exec('delete from proposal_events; delete from proposals; delete from tokens; delete from users;')
  sendMail.mockReset()
  sendMail.mockResolvedValue(undefined)
})

function buatUser({ nama, role = 'pengurus', jabatan = null, bidang = '' }) {
  const id = randomUUID()
  const email = `${id}@uji.local`
  db.prepare("insert into users (id, email, nama, role, jabatan, bidang, status, password_hash, email_verified) values (?,?,?,?,?,?,'approved','x',1)").run(
    id,
    email,
    nama,
    role,
    jabatan,
    bidang,
  )
  return { id, email, nama, role, jabatan, cookie: `hmsi_session=${jwt.sign({ sub: id }, config.jwtSecret)}` }
}

function skenario({ kaprodi = false, bendahara = true, ketum = true } = {}) {
  const s = {
    pengusul: buatUser({ nama: 'Pengusul', bidang: 'Pengembang Akademik' }),
    sekum: buatUser({ nama: 'Sekretaris Umum', jabatan: 'sekum', bidang: 'BPH' }),
    pembina: buatUser({ nama: 'Pembina', role: 'pembina' }),
  }
  if (bendahara) s.bendahara = buatUser({ nama: 'Bendahara', jabatan: 'bendahara', bidang: 'BPH' })
  if (ketum) s.ketum = buatUser({ nama: 'Ketua Umum', jabatan: 'ketum', bidang: 'BPH' })
  if (kaprodi) s.kaprodi = buatUser({ nama: 'Kaprodi', role: 'kaprodi' })
  return s
}

async function api(method, path, user, body) {
  const res = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json', ...(user ? { cookie: user.cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  return { status: res.status, data: await res.json().catch(() => ({})) }
}

const kirim = (id, u) => api('POST', `/${id}/kirim`, u)
const putus = (id, u, body) => api('POST', `/${id}/keputusan`, u, body)
const row = (id) => db.prepare('select status, tahap, catatan from proposals where id = ?').get(id)
const events = (id) => db.prepare('select aksi, tahap, catatan from proposal_events where proposal_id = ? order by id').all(id)

async function buatProposal(pengusul, { berkas = true } = {}) {
  const r = await api('POST', '', pengusul, {
    namaKegiatan: 'Seminar uji persetujuan',
    bidang: 'Pengembang Akademik',
    tanggalPelaksanaan: '2099-01-10',
    penanggungJawab: 'Penanggung Jawab Uji',
  })
  expect(r.status).toBe(201)
  if (berkas) db.prepare("update proposals set berkas_file = 'uji.pdf', berkas_nama = 'uji.pdf' where id = ?").run(r.data.id)
  return r.data.id
}

// Mengirim proposal lalu menyetujui tiap tahap oleh pemegangnya sampai tahap target.
async function sampai(id, s, target) {
  expect((await kirim(id, s.pengusul)).status).toBe(200)
  for (let i = 0; i < 10 && row(id).tahap !== target; i++) {
    const res = await putus(id, s[row(id).tahap], { setuju: true })
    expect(res.status).toBe(200)
  }
  expect(row(id).tahap).toBe(target)
}

describe('A. Pengiriman', () => {
  it('sends a proposal with a file to the sekum step', async () => {
    const s = skenario()
    const id = await buatProposal(s.pengusul)
    const r = await kirim(id, s.pengusul)
    expect(r.status).toBe(200)
    expect(row(id)).toMatchObject({ status: 'menunggu', tahap: 'sekum' })
    expect(events(id).map((e) => e.aksi)).toContain('dikirim')
  })

  it('rejects sending a proposal without a file', async () => {
    const s = skenario()
    const id = await buatProposal(s.pengusul, { berkas: false })
    const r = await kirim(id, s.pengusul)
    expect(r.status).toBe(400)
    expect(r.data.error).toBe('Unggah berkas proposal dulu sebelum mengirim.')
  })

  it('rejects sending a proposal that is already waiting', async () => {
    const s = skenario()
    const id = await buatProposal(s.pengusul)
    await kirim(id, s.pengusul)
    const r = await kirim(id, s.pengusul)
    expect(r.status).toBe(409)
    expect(r.data.error).toBe('Proposal ini sudah dikirim.')
  })

  it('resubmits a returned proposal from the step that returned it', async () => {
    const s = skenario()
    const id = await buatProposal(s.pengusul)
    await sampai(id, s, 'ketum')
    expect((await putus(id, s.ketum, { setuju: false, catatan: 'Perbaiki anggaran' })).status).toBe(200)
    expect(row(id).status).toBe('revisi')

    const r = await kirim(id, s.pengusul)
    expect(r.status).toBe(200)
    expect(row(id)).toMatchObject({ status: 'menunggu', tahap: 'ketum' })
    expect(events(id).map((e) => e.aksi)).toContain('diajukan_kembali')
  })
})

describe('B. Antrean dan hak memutuskan', () => {
  it('lets the holder of the current step decide', async () => {
    const s = skenario()
    const id = await buatProposal(s.pengusul)
    await sampai(id, s, 'bendahara')
    const r = await putus(id, s.bendahara, { setuju: true })
    expect(r.status).toBe(200)
    expect(row(id).tahap).toBe('ketum')
  })

  it('rejects a decision from someone who does not hold the current step', async () => {
    const s = skenario()
    const id = await buatProposal(s.pengusul)
    await sampai(id, s, 'bendahara')
    const r = await putus(id, s.ketum, { setuju: true })
    expect(r.status).toBe(403)
    expect(r.data.error).toBe('Proposal ini sedang menunggu pemeriksaan Bendahara.')
  })

  it('rejects a decision from the proposal submitter', async () => {
    const s = skenario()
    const id = await buatProposal(s.pengusul)
    await kirim(id, s.pengusul)
    const r = await putus(id, s.pengusul, { setuju: true })
    expect(r.status).toBe(403)
    expect(r.data.error).toBe('Kamu tidak bisa memutuskan proposal yang kamu ajukan sendiri.')
  })

  it('rejects a decision on a proposal that is no longer waiting', async () => {
    const s = skenario({ kaprodi: true })
    const id = await buatProposal(s.pengusul)
    await sampai(id, s, 'kaprodi')
    await putus(id, s.kaprodi, { setuju: true })
    expect(row(id).status).toBe('disetujui')
    const r = await putus(id, s.kaprodi, { setuju: true })
    expect(r.status).toBe(409)
    expect(r.data.error).toBe('Proposal ini tidak sedang menunggu pemeriksaan.')
  })
})

describe('C. Meneruskan antar tahap', () => {
  it('approves at sekum and moves the proposal to bendahara', async () => {
    const s = skenario()
    const id = await buatProposal(s.pengusul)
    await kirim(id, s.pengusul)
    expect((await putus(id, s.sekum, { setuju: true })).status).toBe(200)
    expect(row(id)).toMatchObject({ status: 'menunggu', tahap: 'bendahara' })
    expect(events(id).map((e) => e.aksi)).toContain('diteruskan')
  })

  it('blocks forwarding when the next stage has no active holder', async () => {
    const s = skenario({ bendahara: false })
    const id = await buatProposal(s.pengusul)
    await kirim(id, s.pengusul)
    const r = await putus(id, s.sekum, { setuju: true })
    expect(r.status).toBe(409)
    expect(r.data.error).toBe('Tahap Bendahara belum memiliki pemegang jabatan aktif. Proposal belum bisa diteruskan.')
    expect(row(id)).toMatchObject({ status: 'menunggu', tahap: 'sekum' })
    expect(events(id).map((e) => e.aksi)).not.toContain('dilewati')
  })

  it('blocks forwarding when the next stage is held only by the submitter', async () => {
    const s = skenario({ ketum: false })
    s.pengusul = buatUser({ nama: 'Pengusul Ketum', jabatan: 'ketum', bidang: 'BPH' })
    const id = await buatProposal(s.pengusul)
    await kirim(id, s.pengusul)
    await putus(id, s.sekum, { setuju: true })
    const r = await putus(id, s.bendahara, { setuju: true })
    expect(r.status).toBe(409)
    expect(r.data.error).toBe('Tahap Ketua Umum belum memiliki pemegang jabatan aktif. Proposal belum bisa diteruskan.')
    expect(row(id).tahap).toBe('bendahara')
  })

  it('blocks sending when the sekum stage has no active holder', async () => {
    const s = skenario()
    db.prepare("update users set status = 'pending' where id = ?").run(s.sekum.id)
    const id = await buatProposal(s.pengusul)
    const r = await kirim(id, s.pengusul)
    expect(r.status).toBe(409)
    expect(r.data.error).toBe('Tahap Sekretaris Umum belum memiliki pemegang jabatan aktif. Proposal belum bisa diteruskan.')
    expect(row(id).status).toBe('draf')
  })

  it('forwards from pembina to kaprodi when a kaprodi account is active', async () => {
    const s = skenario({ kaprodi: true })
    const id = await buatProposal(s.pengusul)
    await sampai(id, s, 'pembina')
    expect((await putus(id, s.pembina, { setuju: true })).status).toBe(200)
    expect(row(id)).toMatchObject({ status: 'menunggu', tahap: 'kaprodi' })
  })

  it('blocks approval at pembina when no kaprodi account is active', async () => {
    const s = skenario()
    const id = await buatProposal(s.pengusul)
    await sampai(id, s, 'pembina')
    const r = await putus(id, s.pembina, { setuju: true })
    expect(r.status).toBe(409)
    expect(r.data.error).toBe('Tahap Pembina belum memiliki pemegang jabatan aktif. Proposal belum bisa diteruskan.')
    expect(row(id)).toMatchObject({ status: 'menunggu', tahap: 'pembina' })
  })
})

describe('D. Mengembalikan dan menolak', () => {
  it('returns a proposal to the submitter with a note', async () => {
    const s = skenario()
    const id = await buatProposal(s.pengusul)
    await sampai(id, s, 'ketum')
    expect((await putus(id, s.ketum, { setuju: false, catatan: 'Lengkapi rincian dana' })).status).toBe(200)
    expect(row(id)).toMatchObject({ status: 'revisi', catatan: 'Lengkapi rincian dana' })
    expect(events(id).map((e) => e.aksi)).toContain('dikembalikan')
    expect(sendMail).toHaveBeenCalledWith(expect.objectContaining({ to: s.pengusul.email }))
  })

  it('rejects a return without a note', async () => {
    const s = skenario()
    const id = await buatProposal(s.pengusul)
    await sampai(id, s, 'ketum')
    const r = await putus(id, s.ketum, { setuju: false })
    expect(r.status).toBe(400)
    expect(r.data.error).toBe('Pengembalian atau penolakan wajib disertai catatan.')
    expect(row(id).status).toBe('menunggu')
  })

  it('returns instead of rejecting when a bendahara asks for permanent rejection', async () => {
    const s = skenario()
    const id = await buatProposal(s.pengusul)
    await sampai(id, s, 'bendahara')
    const r = await putus(id, s.bendahara, { setuju: false, tolakPermanen: true, catatan: 'Tidak layak' })
    expect(r.status).toBe(200)
    expect(row(id).status).toBe('revisi')
  })

  it('lets pembina reject a proposal permanently', async () => {
    const s = skenario()
    const id = await buatProposal(s.pengusul)
    await sampai(id, s, 'pembina')
    expect((await putus(id, s.pembina, { setuju: false, tolakPermanen: true, catatan: 'Tidak layak didanai' })).status).toBe(200)
    expect(row(id).status).toBe('ditolak')
  })

  it('rejects permanently at kaprodi', async () => {
    const s = skenario({ kaprodi: true })
    const id = await buatProposal(s.pengusul)
    await sampai(id, s, 'kaprodi')
    expect((await putus(id, s.kaprodi, { setuju: false, tolakPermanen: true, catatan: 'Tidak sesuai pedoman' })).status).toBe(200)
    expect(row(id)).toMatchObject({ status: 'ditolak', catatan: 'Tidak sesuai pedoman' })
    expect(events(id).map((e) => e.aksi)).toContain('ditolak_permanen')
  })
})

describe('E. Keputusan Kaprodi', () => {
  it('approves at kaprodi and records both divalidasi and disetujui', async () => {
    const s = skenario({ kaprodi: true })
    const id = await buatProposal(s.pengusul)
    await sampai(id, s, 'kaprodi')
    expect((await putus(id, s.kaprodi, { setuju: true })).status).toBe(200)
    expect(row(id).status).toBe('disetujui')
    const aksi = events(id).map((e) => e.aksi)
    expect(aksi).toEqual(expect.arrayContaining(['divalidasi', 'disetujui']))
  })

  it('notifies the submitter when the proposal is approved', async () => {
    const s = skenario({ kaprodi: true })
    const id = await buatProposal(s.pengusul)
    await sampai(id, s, 'kaprodi')
    await putus(id, s.kaprodi, { setuju: true })
    expect(sendMail).toHaveBeenCalledWith(expect.objectContaining({ to: s.pengusul.email }))
  })

  it('keeps the decision when the email fails', async () => {
    const s = skenario({ kaprodi: true })
    const id = await buatProposal(s.pengusul)
    await sampai(id, s, 'kaprodi')
    sendMail.mockRejectedValue(new Error('SMTP mati'))
    const r = await putus(id, s.kaprodi, { setuju: true })
    expect(r.status).toBe(200)
    expect(row(id).status).toBe('disetujui')
  })
})

describe('F. Balapan dan konsistensi', () => {
  it('rejects a second decision made at the same time', async () => {
    const s = skenario()
    const id = await buatProposal(s.pengusul)
    await kirim(id, s.pengusul)
    const [a, b] = await Promise.all([putus(id, s.sekum, { setuju: true }), putus(id, s.sekum, { setuju: true })])
    // Keputusan kedua datang setelah tahap sudah pindah ke Bendahara, sehingga Sekum tidak lagi berhak (403).
    expect([a.status, b.status].sort()).toEqual([200, 403])
    expect(events(id).filter((e) => e.aksi === 'diteruskan')).toHaveLength(1)
  })
})
