// Cadangan harian hmsi.db lewat backup API SQLite (aman untuk mode WAL). Simpan 14 hari terakhir.
// Dijalankan cron di hosting. Jalur bawaan relatif terhadap folder home akun (bisa ditimpa DB_FILE / BACKUP_DIR).
import Database from 'better-sqlite3'
import { mkdirSync, readdirSync, unlinkSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

const SUMBER = process.env.DB_FILE ?? join(homedir(), 'hmsi-data', 'hmsi.db')
const FOLDER = process.env.BACKUP_DIR ?? join(homedir(), 'hmsi-backup')
const SIMPAN = 14

mkdirSync(FOLDER, { recursive: true })
const tgl = new Date().toISOString().slice(0, 10)
const db = new Database(SUMBER, { fileMustExist: true })
await db.backup(`${FOLDER}/hmsi-${tgl}.db`)
db.close()

const lama = readdirSync(FOLDER)
  .filter((f) => /^hmsi-\d{4}-\d{2}-\d{2}\.db$/.test(f))
  .sort()
  .slice(0, -SIMPAN)
for (const f of lama) unlinkSync(`${FOLDER}/${f}`)
console.log('backup ok', tgl)
