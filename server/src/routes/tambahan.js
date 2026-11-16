import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { requireAuth, requireRole } from '../auth.js'
import { db } from '../db.js'

// FAQ publik, langganan email, dan kelola FAQ (admin).
db.exec(`
create table if not exists newsletter (
  email text primary key,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
`)
if (db.prepare('select count(*) c from faqs').get().c === 0) {
  const awal = [
    ['Apa itu HMSI UNPAM?', 'HMSI UNPAM adalah singkatan dari Himpunan Mahasiswa Sistem Informasi Universitas Pamulang yang merupakan Organisasi Kemahasiswaan yang menaungi aspirasi mahasiswa SI diberbagai bidang, baik yang bersifat akademik maupun nonakademik.'],
    ['Siapa saja yang ada di HMSI UNPAM?', 'Seluruh mahasiswa Sistem Informasi Universitas Pamulang yang terbagi menjadi dua, yaitu: MAHASISWA AKTIF dan MAHASISWA PASIF. MAHASISWA AKTIF adalah mahasiswa yang mengikuti seluruh rangkaian proses menjadi anggota resmi HMSI UNPAM. MAHASISWA PASIF adalah mahasiswa yang tidak menjadi anggota resmi HMSI UNPAM.'],
    ['Bagaimana cara bergabung di HMSI UNPAM?', 'HMSI UNPAM membuka pendaftaran untuk calon kader setiap periodenya. Just stay tune on Our Social Media.'],
    ['Apa saja keuntungan menjadi anggota resmi HMSI UNPAM?', 'Selain dapat belajar mengenai dunia teknologi lainnya, HMSI UNPAM juga memberikan dampak yang luar biasa untuk pengalaman dalam belajar berorganisasi, meningkatkan kemampuan public speaking, leadership, kewirausahaan dan lain-lain.'],
  ]
  const ins = db.prepare('insert into faqs (question, slug, answer) values (?, ?, ?)')
  for (const [q, a] of awal) ins.run(q, slugDari(q), a)
}

function slugDari(teks) {
  return String(teks).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 120) || 'faq'
}
const faqOut = (r) => ({ id: r.id, pertanyaan: r.question, jawaban: r.answer, pertanyaanEn: r.question_en ?? '', jawabanEn: r.answer_en ?? '', slug: r.slug })

export const publikTambahan = Router()
publikTambahan.get('/faq', (_req, res) => {
  res.json(db.prepare('select * from faqs order by id').all().map(faqOut))
})

const emailSchema = z.object({ email: z.string().trim().toLowerCase().email('Email tidak valid.').max(150) })
publikTambahan.post('/newsletter', (req, res) => {
  const parsed = emailSchema.safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Data tidak valid.' })
  // Sudah berlangganan dianggap berhasil, supaya tidak membocorkan daftar email yang sudah terdaftar.
  db.prepare('insert or ignore into newsletter (email) values (?)').run(parsed.data.email)
  res.status(201).json({ ok: true })
})

export const kelolaTambahan = Router()
kelolaTambahan.use('/faq', requireAuth, requireRole('admin'))
const faqSchema = z.object({
  pertanyaan: z.string().trim().min(5, 'Pertanyaan minimal 5 huruf.').max(300),
  jawaban: z.string().trim().min(3, 'Jawaban minimal 3 huruf.').max(3000),
  pertanyaanEn: z.string().trim().max(300).default(''),
  jawabanEn: z.string().trim().max(3000).default(''),
})
kelolaTambahan.get('/faq', (_req, res) => res.json(db.prepare('select * from faqs order by id').all().map(faqOut)))
kelolaTambahan.post('/faq', (req, res) => {
  const parsed = faqSchema.safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Data tidak valid.' })
  const d = parsed.data
  const r = db.prepare('insert into faqs (question, slug, answer, question_en, answer_en) values (?, ?, ?, ?, ?)').run(d.pertanyaan, slugDari(d.pertanyaan), d.jawaban, d.pertanyaanEn, d.jawabanEn)
  res.status(201).json(faqOut(db.prepare('select * from faqs where id = ?').get(r.lastInsertRowid)))
})
kelolaTambahan.patch('/faq/:id', (req, res) => {
  const cur = db.prepare('select * from faqs where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'FAQ tidak ditemukan.' })
  const parsed = faqSchema.safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Data tidak valid.' })
  const d = parsed.data
  db.prepare('update faqs set question=?, slug=?, answer=?, question_en=?, answer_en=?, updated_at=? where id=?').run(d.pertanyaan, slugDari(d.pertanyaan), d.jawaban, d.pertanyaanEn, d.jawabanEn, new Date().toISOString(), cur.id)
  res.json(faqOut(db.prepare('select * from faqs where id = ?').get(cur.id)))
})
kelolaTambahan.delete('/faq/:id', (req, res) => {
  const r = db.prepare('delete from faqs where id = ?').run(req.params.id)
  if (!r.changes) return res.status(404).json({ error: 'FAQ tidak ditemukan.' })
  res.status(204).end()
})
