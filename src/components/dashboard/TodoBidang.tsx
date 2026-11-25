import { useState, type FormEvent } from 'react'
import { api } from '../../lib/api'
import { useApi } from '../../lib/useApi'
import { Card, Chip } from './bits'
import { useBahasa } from '../../lib/bahasa'

interface TodoItem {
  id: string
  judul: string
  pic: string
  tenggat: string | null
  selesai: boolean
}
interface TodoResponse {
  bidang: string
  bisaKelola: boolean
  items: TodoItem[]
}

// To-do per bidang. Sekretaris Umum dan Bendahara mengelola; pengurus lain dan Ketua Umum hanya melihat.
export default function TodoBidang({ kode, namaBidang }: { kode: string; namaBidang: string }) {
  const { t } = useBahasa()
  const { data, error, reload } = useApi<TodoResponse>(`/kelola/todo?bidang=${encodeURIComponent(kode)}`)
  const [judul, setJudul] = useState('')
  const [pic, setPic] = useState('')
  const [tenggat, setTenggat] = useState('')
  const [pesan, setPesan] = useState('')

  const items = data?.items ?? []
  const selesai = items.filter((t) => t.selesai).length
  const bisaKelola = Boolean(data?.bisaKelola)

  async function tambah(e: FormEvent) {
    e.preventDefault()
    const r = await api('/kelola/todo', { method: 'POST', body: { bidang: kode, judul, pic, tenggat: tenggat || null } })
    if (!r.ok) return setPesan(r.data.error ?? t('To-do gagal ditambahkan.'))
    setJudul('')
    setPic('')
    setTenggat('')
    setPesan('')
    reload()
  }

  async function ubahSelesai(todo: TodoItem) {
    const r = await api(`/kelola/todo/${todo.id}`, { method: 'PATCH', body: { selesai: !todo.selesai } })
    if (!r.ok) return setPesan(r.data.error ?? t('To-do gagal diperbarui.'))
    reload()
  }

  async function hapus(todo: TodoItem) {
    const r = await api(`/kelola/todo/${todo.id}`, { method: 'DELETE' })
    if (!r.ok) return setPesan(r.data.error ?? t('To-do gagal dihapus.'))
    reload()
  }

  return (
    <Card className="md:col-span-2">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-lg font-extrabold">{t('To-do')}{' '}{namaBidang}</h3>
        <Chip tone="gray">
          {selesai}/{items.length}{' '}{t('selesai')}
        </Chip>
      </div>
      {error && <p className="text-sm text-[#a3162b]">{error && t(error)}</p>}
      {pesan && <p role="status" className="mb-3 text-sm text-[#a3162b]">{pesan && t(pesan)}</p>}
      {items.length === 0 ? (
        <p className="py-2 text-sm text-fg-muted">{t('Belum ada to-do untuk bidang ini.')}</p>
      ) : (
        <ul className="flex flex-col">
          {items.map((todo) => (
            <li key={todo.id} className="flex flex-wrap items-center gap-3 border-b border-[#f1f2f5] py-2.5 text-sm last:border-0">
              <label className="flex min-h-11 flex-1 cursor-pointer items-center gap-3">
                <input type="checkbox" checked={todo.selesai} disabled={!bisaKelola} onChange={() => ubahSelesai(todo)} className="h-5 w-5" />
                <span className={todo.selesai ? 'text-fg-muted line-through' : 'font-semibold'}>{todo.judul}</span>
              </label>
              <span className="text-xs text-fg-muted">
                {todo.pic ? `PIC: ${todo.pic}` : ''}
                {todo.pic && todo.tenggat ? ' · ' : ''}
                {todo.tenggat ? `${t('Tenggat')} ${todo.tenggat}` : ''}
              </span>
              {bisaKelola && (
                <button type="button" onClick={() => hapus(todo)} className="min-h-11 cursor-pointer px-2 text-sm font-bold text-[#a3162b]">
                  {t('Hapus')}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {bisaKelola && (
        <form onSubmit={tambah} className="mt-4 grid gap-3 sm:grid-cols-[2fr_1fr_1fr_auto]">
          <input required minLength={3} value={judul} onChange={(e) => setJudul(e.target.value)} placeholder={t('Tugas baru')} aria-label={t('Judul to-do')} className="min-h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3 text-[15px]" />
          <input value={pic} onChange={(e) => setPic(e.target.value)} placeholder="PIC" aria-label="PIC" className="min-h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3 text-[15px]" />
          <input type="date" value={tenggat} onChange={(e) => setTenggat(e.target.value)} aria-label={t('Tenggat')} className="min-h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3 text-[15px]" />
          <button type="submit" className="min-h-11 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white">{t('Tambah')}</button>
        </form>
      )}
    </Card>
  )
}
