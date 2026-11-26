import { Router } from 'express'
import { z } from 'zod'
import { requireAuth, requireRole } from '../auth.js'
import { db } from '../db.js'
import {
  DEFAULT_AKSES,
  FITUR_CATALOG,
  getFullAksesMatrix,
  getTargetAksesMap,
  TARGET_ROLES,
  VALID_FITUR_KEYS,
  VALID_TARGET_KEYS,
} from '../roleAksesCatalog.js'

const router = Router()
router.use(requireAuth, requireRole('super_admin'))

const updateAksesSchema = z.strictObject({
  akses: z.record(z.string(), z.boolean()),
})

// Daftar target role, katalog fitur, default diagram, dan matriks akses efektif saat ini.
router.get('/', (_req, res) => {
  res.json({
    targets: TARGET_ROLES,
    fitur: FITUR_CATALOG,
    defaults: DEFAULT_AKSES,
    matrix: getFullAksesMatrix(db),
  })
})

// Simpan perubahan override akses fitur untuk satu targetKey dalam satu transaksi.
router.put('/:targetKey', (req, res) => {
  const { targetKey } = req.params
  if (!VALID_TARGET_KEYS.has(targetKey)) {
    return res.status(404).json({ error: 'Target role tidak ditemukan.' })
  }
  const parsed = updateAksesSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Data akses fitur tidak valid.' })
  }
  const entries = Object.entries(parsed.data.akses)
  for (const [fiturKey] of entries) {
    if (!VALID_FITUR_KEYS.has(fiturKey)) {
      return res.status(400).json({ error: `Fitur tidak dikenal: ${fiturKey}` })
    }
  }

  const upsert = db.prepare(`
    insert into role_akses_fitur (target_key, fitur_key, aktif, updated_at, updated_by)
    values (?, ?, ?, strftime('%Y-%m-%dT%H:%M:%fZ','now'), ?)
    on conflict(target_key, fitur_key) do update set
      aktif = excluded.aktif,
      updated_at = excluded.updated_at,
      updated_by = excluded.updated_by
  `)
  const simpan = db.transaction((daftar) => {
    for (const [fiturKey, aktif] of daftar) {
      upsert.run(targetKey, fiturKey, aktif ? 1 : 0, req.user.id)
    }
  })
  simpan(entries)

  res.json({
    ok: true,
    targetKey,
    akses: getTargetAksesMap(targetKey, db),
  })
})

// Hapus seluruh override untuk satu targetKey sehingga kembali ke bawaan diagram.
router.post('/:targetKey/reset', (req, res) => {
  const { targetKey } = req.params
  if (!VALID_TARGET_KEYS.has(targetKey)) {
    return res.status(404).json({ error: 'Target role tidak ditemukan.' })
  }
  db.prepare('delete from role_akses_fitur where target_key = ?').run(targetKey)
  res.json({
    ok: true,
    targetKey,
    akses: getTargetAksesMap(targetKey, db),
  })
})

export default router
