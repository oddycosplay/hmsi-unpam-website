// Membersihkan override role_akses_fitur yang tidak sesuai mind map role akses agar lokal & produksi sinkron.

const OVERRIDE_DIHAPUS = [
  ['pengurus:ketum', '/dashboard/pengurus/todo'],
  ['pengurus:ketum', '/dashboard/arsip-dokumen'],
  ['pengurus:ketum', '/dashboard/pengurus/dokumentasi'],
  ['pengurus:ketum', '/dashboard/admin/anggota'],
  ['pengurus:ketum', '/dashboard/admin/faq'],
  ['pengurus:ketum', '/dashboard/rencana-proker'],
  ['pengurus:sekum', '/dashboard/pengurus/dokumentasi'],
  ['pengurus:sekum', '/dashboard/pengurus/aset'],
  ['pengurus:sekum', '/dashboard/pengurus/pesan-kontak'],
  ['pengurus:bendahara', '/dashboard/pengurus/pesan-kontak'],
  ['pengurus:HUMINKOM', '/dashboard/pengurus/aset'],
]

export function syncRoleAksesOverrides(db) {
  const del = db.prepare('delete from role_akses_fitur where target_key = ? and fitur_key = ?')
  let removed = 0
  for (const [targetKey, fiturKey] of OVERRIDE_DIHAPUS) {
    const info = del.run(targetKey, fiturKey)
    removed += info.changes
  }
  return { removed }
}
