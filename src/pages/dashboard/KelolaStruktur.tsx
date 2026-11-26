import { useBahasa } from '../../lib/bahasa'
import { useState, type FormEvent } from 'react'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { Modal, RowActions } from '../../components/dashboard/forms'
import { api, uploadGambar } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import type { Pengurus } from '../../lib/profil'
import { periodeSekarang } from '../../lib/proker'
import { BIDANG_BAKU, DEPARTEMEN_PER_BIDANG, normKodeBidang } from '../../lib/types'
import { useApi } from '../../lib/useApi'

// Super admin mengelola semua baris. Ketua Umum hanya baris periode kepengurusan berjalan.
export function bolehUbahStruktur(user: { role: string | null; jabatan?: string } | null, periode: string) {
  if (!user?.role) return false
  if (user.role === 'super_admin') return true
  return user.role === 'pengurus' && user.jabatan === 'ketum' && periode === periodeSekarang()
}

function StrukturForm({ item, onClose, onSaved, onChanged }: { item: Pengurus | null; onClose: () => void; onSaved: () => void; onChanged: () => void }) {
  const { t } = useBahasa()
  const [fotoUrl, setFotoUrl] = useState(item?.fotoUrl ?? '')
  const [f, setF] = useState({
    nama: item?.nama ?? '',
    jabatan: item?.jabatan ?? '',
    bidang: item?.bidang ?? '',
    departemen: item?.departemen ?? '',
    periode: item?.periode ?? periodeSekarang(),
    urutan: String(item?.urutan ?? 100),
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const kode = normKodeBidang(f.bidang)
  const daftarDepartemen = kode ? DEPARTEMEN_PER_BIDANG[kode] : []

  async function simpan(status: 'draf' | 'terbit', e?: FormEvent) {
    e?.preventDefault()
    setBusy(true)
    setError('')
    const r = await api(item ? `/kelola/struktur/${item.id}` : '/kelola/struktur', {
      method: item ? 'PATCH' : 'POST',
      body: {
        nama: f.nama,
        jabatan: f.jabatan,
        bidang: f.bidang,
        departemen: f.departemen,
        periode: f.periode || '2025-2026',
        urutan: f.urutan === '' ? 100 : Number(f.urutan),
        status,
      },
    })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Data gagal disimpan.'))
    onSaved()
  }

  const terbit = item?.status === 'terbit'
  return (
    <Modal title={item ? t('Ubah pengurus') : t('Pengurus baru')} onClose={onClose}>
      <form onSubmit={(e) => simpan('terbit', e)} className="flex flex-col gap-4">
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        <Field autoFocus id="s-nama" label={t("Nama")} value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} required />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="s-jabatan" label={t("Jabatan")} placeholder={t("Ketua Umum / Ketua Bidang / Anggota")} value={f.jabatan} onChange={(e) => setF({ ...f, jabatan: e.target.value })} required />
          <Field id="s-periode" label={t("Periode")} placeholder={t("2025-2026")} value={f.periode} onChange={(e) => setF({ ...f, periode: e.target.value })} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="s-bidang" className="text-[13px] font-bold">
              {t('Bidang (opsional)')}
            </label>
            <input
              id="s-bidang"
              list="struktur-bidang-list"
              placeholder={t("Pilih atau ketik bidang")}
              value={f.bidang}
              onChange={(e) => setF({ ...f, bidang: e.target.value, departemen: '' })}
              className="min-h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px]"
            />
            <datalist id="struktur-bidang-list">
              {BIDANG_BAKU.map((b) => (
                <option key={b.kode} value={b.nama}>
                  {b.singkat}
                </option>
              ))}
            </datalist>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="s-dept" className="text-[13px] font-bold">
              {t('Departemen (opsional)')}
            </label>
            <input
              id="s-dept"
              list="struktur-dept-list"
              placeholder={t("Contoh: Departemen Pendidikan")}
              value={f.departemen}
              onChange={(e) => setF({ ...f, departemen: e.target.value })}
              className="min-h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px]"
            />
            <datalist id="struktur-dept-list">
              {daftarDepartemen.map((d) => (
                <option key={d} value={d} />
              ))}
            </datalist>
          </div>
        </div>
        {item ? (
          <div className="flex flex-col gap-2 rounded-xl bg-subtle p-4">
            <label htmlFor="s-foto" className="text-[13px] font-bold">{t("Foto (PNG, JPEG, WebP, atau SVG (otomatis diubah ke WebP), maksimal 1 MB)")}</label>
            {fotoUrl && <img src={fotoUrl} alt={`${t('Foto')} ${item.nama}`} width="80" height="80" className="h-20 w-20 rounded-full object-cover" />}
            <input
              id="s-foto"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              disabled={busy}
              onChange={async (e) => {
                const file = e.target.files?.[0]
                if (!file) return
                setBusy(true)
                setError('')
                const r = await uploadGambar(`/kelola/struktur/${item.id}/foto`, file, 'POST')
                setBusy(false)
                if (!r.ok) return setError(r.error ?? t('Foto gagal diunggah.'))
                setFotoUrl(URL.createObjectURL(file))
                onChanged()
              }}
              className="text-sm"
            />
            {fotoUrl && (
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true)
                  const r = await api(`/kelola/struktur/${item.id}/foto`, { method: 'DELETE' })
                  setBusy(false)
                  if (!r.ok) return setError(r.data.error ?? t('Foto gagal dihapus.'))
                  setFotoUrl('')
                  onChanged()
                }}
                className="min-h-11 w-fit cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold text-[#a3162b]"
              >
                {t('Hapus foto')}
              </button>
            )}
          </div>
        ) : (
          <p className="rounded-xl bg-subtle px-4 py-3 text-xs text-fg-muted">{t("Simpan pengurus dulu, lalu buka Ubah untuk mengunggah foto.")}</p>
        )}
        <Field
          id="s-urutan"
          type="number"
          min={0}
          step={1}
          label={t("Urutan tampil")}
          value={f.urutan}
          onChange={(e) => setF({ ...f, urutan: e.target.value })}
          hint={t("Angka kecil tampil lebih dulu. Contoh: Ketua Umum 1, Sekretaris Umum 2.")}
        />
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className="min-h-12 flex-1 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">
            {terbit ? t('Simpan perubahan') : t('Tampilkan di situs')}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => simpan('draf')}
            className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-surface px-5 font-bold text-fg disabled:opacity-60"
          >
            {terbit ? t('Sembunyikan') : t('Simpan draf')}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default function KelolaStruktur() {
  const { t } = useBahasa()
  const { data, loading, error, reload } = useApi<Pengurus[]>('/kelola/struktur')
  const { user } = useAuth()
  const [form, setForm] = useState<{ item: Pengurus | null } | null>(null)
  const [hapus, setHapus] = useState<string | null>(null)
  const [msg, setMsg] = useState('')
  const bolehBaru = bolehUbahStruktur(user, periodeSekarang())

  async function hapusItem(id: string) {
    const r = await api(`/kelola/struktur/${id}`, { method: 'DELETE' })
    setHapus(null)
    setMsg(r.ok ? t('Pengurus dihapus.') : (r.data.error ?? t('Gagal menghapus.')))
    if (r.ok) reload()
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title={t("Kelola Struktur Pengurus")} text={t("Daftar pengurus per bidang, departemen, dan periode yang tampil di halaman Profil & landing.")} />
        {bolehBaru && (
          <button type="button" onClick={() => setForm({ item: null })} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">
            {t('Pengurus baru')}
          </button>
        )}
      </div>
      {msg && (
        <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">
          {msg && t(msg)}
        </p>
      )}
      <Card>
        {loading ? (
          <p className="text-fg-muted">{t("Memuat...")}</p>
        ) : error ? (
          <ErrorBox>{error && t(error)}</ErrorBox>
        ) : !data?.length ? (
          <p className="py-4 text-fg-muted">{t("Belum ada pengurus. Klik “Pengurus baru” untuk menambah.")}</p>
        ) : (
          data.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center gap-3 border-b border-[#f1f2f5] py-3.5 text-sm last:border-0">
              <span className="w-10 text-center text-xs font-bold text-fg-muted">{s.urutan}</span>
              {s.fotoUrl ? <img src={s.fotoUrl} alt="" width="40" height="40" className="h-10 w-10 rounded-full object-cover" /> : <span className="h-10 w-10 rounded-full bg-subtle" aria-hidden="true" />}
              <span className="flex min-w-44 flex-[2] flex-col">
                <span className="font-bold">{s.nama}</span>
                <span className="text-xs text-fg-muted">
                  {s.jabatan}
                  {s.bidang ? ` · ${s.bidang}` : ''}
                  {s.departemen ? ` (${s.departemen})` : ''}
                  {s.periode ? ` · Periode ${s.periode}` : ''}
                </span>
              </span>
              <span className="flex-1">
                <Chip tone={s.status === 'terbit' ? 'green' : 'gray'}>{s.status === 'terbit' ? t('Tampil') : t('Draf')}</Chip>
              </span>
              {!bolehUbahStruktur(user, s.periode ?? '') ? (
                <span className="text-xs text-fg-muted">{t("Hanya dapat dilihat")}</span>
              ) : hapus === s.id ? (
                <span className="flex flex-1 items-center gap-2">
                  <button type="button" onClick={() => hapusItem(s.id)} className="min-h-11 cursor-pointer rounded-lg bg-[#a3162b] px-4 text-sm font-bold text-white">
                    {t('Ya, hapus')}
                  </button>
                  <button type="button" onClick={() => setHapus(null)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold">
                    {t('Batal')}
                  </button>
                </span>
              ) : (
                <RowActions onEdit={() => setForm({ item: s })} onDelete={() => setHapus(s.id)} />
              )}
            </div>
          ))
        )}
      </Card>
      {form && (
        <StrukturForm
          item={form.item}
          onChanged={reload}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null)
            setMsg(t('Pengurus disimpan.'))
            reload()
          }}
        />
      )}
    </>
  )
}
