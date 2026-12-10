import { Router } from 'express'
import { z } from 'zod'
import { requireAuth } from '../auth.js'
import { db } from '../db.js'

const JENIS_SURAT = ['Surat Masuk', 'Surat Keluar', 'Surat Internal', 'Laporan', 'Lain-lain']

const eAdmin = (role) => role === 'admin' || role === 'super_admin'
const bolehKelolaSurat = (user) =>
  Boolean(user && (eAdmin(user.role) || (user.role === 'pengurus' && user.jabatan === 'sekum')))

const suratOut = (r) => ({
  id: r.id,
  title: r.title,
  slug: r.slug,
  perihal: r.perihal || '',
  nomorSurat: r.nomor_surat || '',
  type: r.type,
  pihak: r.pihak || '',
  file: r.file || '',
  createdAt: r.created_at,
  updatedAt: r.updated_at,
})

const suratSchema = z.object({
  type: z.enum(JENIS_SURAT),
  nomorSurat: z.string().trim().min(2, 'Nomor surat wajib diisi.').max(120),
  perihal: z.string().trim().min(2, 'Perihal / jenis surat wajib diisi.').max(500),
  pihak: z.string().trim().max(300).optional().default(''),
  file: z.string().trim().max(500).optional().default(''),
})

const buatSlugSurat = (teks) =>
  String(teks || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'surat'

export const suratRoutes = Router()
suratRoutes.use(requireAuth)

suratRoutes.get('/surat', (req, res) => {
  const type = String(req.query?.type ?? '').trim()
  const q = String(req.query?.q ?? '').trim().toLowerCase()

  const clauses = []
  const params = []
  if (type && JENIS_SURAT.includes(type)) {
    clauses.push('type = ?')
    params.push(type)
  }
  if (q) {
    clauses.push("(lower(nomor_surat) like ? or lower(perihal) like ? or lower(coalesce(pihak, '')) like ? or lower(title) like ?)")
    const like = `%${q}%`
    params.push(like, like, like, like)
  }

  const where = clauses.length ? `where ${clauses.join(' and ')}` : ''
  const rows = db.prepare(`select * from archives ${where} order by id desc`).all(...params)

  const statsRows = db.prepare('select type, count(*) as c from archives group by type').all()
  const ringkasan = { total: 0, suratMasuk: 0, suratKeluar: 0, suratInternal: 0, lainnya: 0 }
  for (const s of statsRows) {
    ringkasan.total += s.c
    if (s.type === 'Surat Masuk') ringkasan.suratMasuk = s.c
    else if (s.type === 'Surat Keluar') ringkasan.suratKeluar = s.c
    else if (s.type === 'Surat Internal') ringkasan.suratInternal = s.c
    else ringkasan.lainnya += s.c
  }

  res.json({ items: rows.map(suratOut), ringkasan })
})

suratRoutes.post('/surat', (req, res) => {
  if (!bolehKelolaSurat(req.user)) {
    return res.status(403).json({ error: 'Hanya Sekretaris Umum dan Admin yang dapat mencatat surat.' })
  }
  const parsed = suratSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Data tidak valid.' })
  const d = parsed.data
  const title = `${d.perihal} (${d.nomorSurat})`
  const slug = `${buatSlugSurat(d.nomorSurat)}-${Date.now().toString(36)}`
  const info = db
    .prepare(
      `insert into archives (title, slug, perihal, nomor_surat, type, file, pihak)
       values (?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(title, slug, d.perihal, d.nomorSurat, d.type, d.file || 'Arsip Sekretariat', d.pihak || '')
  const saved = db.prepare('select * from archives where id = ?').get(info.lastInsertRowid)
  res.status(201).json(suratOut(saved))
})

suratRoutes.patch('/surat/:id', (req, res) => {
  if (!bolehKelolaSurat(req.user)) {
    return res.status(403).json({ error: 'Hanya Sekretaris Umum dan Admin yang dapat mengubah data surat.' })
  }
  const cur = db.prepare('select * from archives where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Data surat tidak ditemukan.' })
  const parsed = suratSchema.partial().safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Data tidak valid.' })
  const d = parsed.data
  const nextType = d.type ?? cur.type
  const nextNomor = d.nomorSurat ?? cur.nomor_surat
  const nextPerihal = d.perihal ?? cur.perihal
  const nextPihak = d.pihak !== undefined ? d.pihak : (cur.pihak || '')
  const nextFile = d.file !== undefined ? d.file : cur.file
  const nextTitle = `${nextPerihal} (${nextNomor})`
  db.prepare(
    `update archives
     set type = ?, nomor_surat = ?, perihal = ?, pihak = ?, file = ?, title = ?, updated_at = strftime('%Y-%m-%d %H:%M:%S','now')
     where id = ?`,
  ).run(nextType, nextNomor, nextPerihal, nextPihak, nextFile, nextTitle, cur.id)
  const saved = db.prepare('select * from archives where id = ?').get(cur.id)
  res.json(suratOut(saved))
})

suratRoutes.delete('/surat/:id', (req, res) => {
  if (!bolehKelolaSurat(req.user)) {
    return res.status(403).json({ error: 'Hanya Sekretaris Umum dan Admin yang dapat menghapus data surat.' })
  }
  const cur = db.prepare('select id from archives where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Data surat tidak ditemukan.' })
  db.prepare('delete from archives where id = ?').run(cur.id)
  res.json({ ok: true })
})
