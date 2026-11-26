import { useBahasa } from '../../lib/bahasa'
import { useState, type FormEvent } from 'react'
import { eAdminUser } from '../../lib/types'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { Modal, RowActions, Textarea } from '../../components/dashboard/forms'
import { api, uploadGambar } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { rupiah, type Usaha, type UsahaPerubahan } from '../../lib/bisnis'
import type { StatusTerbit } from '../../lib/konten'
import { normKodeBidang } from '../../lib/types'
import { useApi } from '../../lib/useApi'
import PesananUsaha from './PesananUsaha'

function UsahaForm({ usaha, onClose, onSaved }: { usaha: Usaha | null; onClose: () => void; onSaved: () => void }) {
  const { t } = useBahasa()
  const [f, setF] = useState({
    nama: usaha?.nama ?? '',
    deskripsi: usaha?.deskripsi ?? '',
    harga: usaha?.harga != null ? String(usaha.harga) : '',
    linkPesan: usaha?.linkPesan ?? '',
  })
  const [foto, setFoto] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function simpan(target: StatusTerbit, e?: FormEvent) {
    e?.preventDefault()
    setBusy(true)
    setError('')
    const body = {
      nama: f.nama,
      deskripsi: f.deskripsi,
      harga: f.harga === '' ? null : Number(f.harga),
      linkPesan: f.linkPesan || null,
      status: target,
    }
    const r = await api<Usaha>(usaha ? `/kelola/usaha/${usaha.id}` : '/kelola/usaha', { method: usaha ? 'PATCH' : 'POST', body })
    if (!r.ok) {
      setBusy(false)
      return setError(r.data.error ?? t('Produk gagal disimpan.'))
    }
    if (foto) {
      const up = await uploadGambar(`/kelola/usaha/${r.data.id}/foto`, foto)
      if (!up.ok) {
        setBusy(false)
        return setError(`Data tersimpan, tetapi foto gagal diunggah: ${up.error}`)
      }
    }
    setBusy(false)
    onSaved()
  }

  const terbit = usaha?.status === 'terbit'
  return (
    <Modal title={usaha ? t('Ubah produk') : t('Produk baru')} onClose={onClose}>
      <form onSubmit={(e) => simpan('terbit', e)} className="flex flex-col gap-4">
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        <Field autoFocus id="u-nama" label={t("Nama produk atau usaha")} value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} required />
        <Textarea id="u-desk" label={t("Deskripsi singkat (opsional)")} rows={3} maxLength={1000} value={f.deskripsi} onChange={(e) => setF({ ...f, deskripsi: e.target.value })} />
        <Field
          id="u-harga"
          type="number"
          min={0}
          step={1}
          label={t("Harga dalam rupiah (opsional)")}
          value={f.harga}
          onChange={(e) => setF({ ...f, harga: e.target.value })}
          hint={t("Isi 0 untuk gratis. Kosongkan bila harga tidak ditampilkan.")}
        />
        <Field
          id="u-link"
          type="url"
          label={t("Tautan pemesanan (opsional)")}
          placeholder={t("https://wa.me/62...")}
          value={f.linkPesan}
          onChange={(e) => setF({ ...f, linkPesan: e.target.value })}
          hint={t("Tombol “Pesan lewat HMSI” hanya tampil bila diisi.")}
        />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="u-foto" className="text-[13px] font-bold">
            {t('Foto')}{' '}{usaha?.fotoUrl ? t('(ganti)') : t('(opsional)')}
          </label>
          {usaha?.fotoUrl && <img src={usaha.fotoUrl} alt={`${t('Foto')} ${usaha.nama}`} className="h-24 w-fit max-w-full rounded-lg border border-edge object-cover" />}
          <input id="u-foto" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={(e) => setFoto(e.target.files?.[0] ?? null)} className="text-sm" />
          <span className="text-xs text-fg-muted">{t("PNG, JPEG, WebP, atau SVG (otomatis diubah ke WebP), maksimal 1 MB.")}</span>
        </div>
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

function AjuanPerubahanModal({
  usaha,
  aksiAwal,
  onClose,
  onSaved,
}: {
  usaha: Usaha
  aksiAwal: 'ubah' | 'hapus'
  onClose: () => void
  onSaved: () => void
}) {
  const { t } = useBahasa()
  const [aksi, setAksi] = useState<'ubah' | 'hapus'>(aksiAwal)
  const [f, setF] = useState({
    nama: usaha.nama,
    deskripsi: usaha.deskripsi,
    harga: usaha.harga != null ? String(usaha.harga) : '',
    linkPesan: usaha.linkPesan ?? '',
    alasan: '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function kirim(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const r = await api(`/kelola/usaha/${usaha.id}/perubahan`, {
      method: 'POST',
      body: {
        aksi,
        nama: f.nama,
        deskripsi: f.deskripsi,
        harga: f.harga === '' ? null : Number(f.harga),
        linkPesan: f.linkPesan || null,
        alasan: f.alasan,
      },
    })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Ajuan perubahan gagal dikirim.'))
    onSaved()
  }

  return (
    <Modal title={`${t('Ajukan perubahan produk:')} ${usaha.nama}`} onClose={onClose}>
      <form onSubmit={kirim} className="flex flex-col gap-4">
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        <p className="text-xs text-fg-muted">
          {t('Perubahan atau penghapusan produk oleh bidang Kewirausahaan akan diteruskan ke HUMINKOM untuk divalidasi sebelum tampil di situs.')}
        </p>
        <div className="flex gap-2">
          {(['ubah', 'hapus'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setAksi(k)}
              className={`min-h-10 cursor-pointer rounded-full border px-4 text-sm font-bold ${aksi === k ? 'border-brand-blue bg-[#e8eefb] text-[#1e3a8a]' : 'border-edge bg-surface'}`}
            >
              {k === 'ubah' ? t('Ubah data produk') : t('Hapus produk')}
            </button>
          ))}
        </div>
        {aksi === 'ubah' && (
          <>
            <Field id="up-nama" label={t("Nama produk baru")} value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} required />
            <Textarea id="up-desk" label={t("Deskripsi")} rows={3} value={f.deskripsi} onChange={(e) => setF({ ...f, deskripsi: e.target.value })} />
            <Field id="up-harga" type="number" min={0} label={t("Harga (rupiah)")} value={f.harga} onChange={(e) => setF({ ...f, harga: e.target.value })} />
            <Field id="up-link" type="url" label={t("Tautan pemesanan")} value={f.linkPesan} onChange={(e) => setF({ ...f, linkPesan: e.target.value })} />
          </>
        )}
        <Textarea
          id="up-alasan"
          label={t("Alasan perubahan / penghapusan")}
          rows={3}
          value={f.alasan}
          onChange={(e) => setF({ ...f, alasan: e.target.value })}
          placeholder={t("Contoh: Stok habis atau pembaruan harga produksi semester baru.")}
          required
        />
        <button type="submit" disabled={busy} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">
          {busy ? t('Mengirim ajuan...') : t('Kirim ajuan ke HUMINKOM')}
        </button>
      </form>
    </Modal>
  )
}

export default function KelolaUsaha() {
  const { t } = useBahasa()
  const { user } = useAuth()
  const { data, loading, error, reload } = useApi<Usaha[]>('/kelola/usaha')
  const { data: daftarAjuan, reload: reloadAjuan } = useApi<UsahaPerubahan[]>('/kelola/usaha-perubahan')
  const [form, setForm] = useState<{ usaha: Usaha | null } | null>(null)
  const [ajuanModal, setAjuanModal] = useState<{ usaha: Usaha; aksi: 'ubah' | 'hapus' } | null>(null)
  const [hapus, setHapus] = useState<string | null>(null)
  const [catatanTolak, setCatatanTolak] = useState<Record<string, string>>({})
  const [msg, setMsg] = useState('')

  const adalahHuminkom = normKodeBidang(user?.bidang) === 'HUMINKOM' || eAdminUser(user?.role)

  async function hapusUsaha(id: string) {
    const r = await api(`/kelola/usaha/${id}`, { method: 'DELETE' })
    setHapus(null)
    setMsg(r.ok ? t('Produk dihapus.') : (r.data.error ?? t('Produk gagal dihapus.')))
    if (r.ok) reload()
  }

  async function putuskanAjuan(id: string, setuju: boolean) {
    const r = await api(`/kelola/usaha-perubahan/${id}/keputusan`, {
      method: 'POST',
      body: { setuju, catatan: catatanTolak[id] || '' },
    })
    setMsg(r.ok ? (setuju ? t('Ajuan perubahan produk disetujui dan diterapkan.') : t('Ajuan perubahan ditolak.')) : (r.data.error ?? t('Gagal memproses ajuan.')))
    if (r.ok) {
      reload()
      reloadAjuan()
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle
          title={t("Kelola Kewirausahaan")}
          text={t("Produk dan usaha HMSI yang tampil di landing. Kewirausahaan dapat menambah produk langsung; perubahan/penghapusan divalidasi oleh HUMINKOM.")}
        />
        <button type="button" onClick={() => setForm({ usaha: null })} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">
          {t('Produk baru')}
        </button>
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
          <p className="py-4 text-fg-muted">{t("Belum ada produk. Klik “Produk baru” untuk menambah.")}</p>
        ) : (
          data.map((u) => (
            <div key={u.id} className="flex flex-wrap items-center gap-3 border-b border-[#f1f2f5] py-3.5 text-sm last:border-0">
              <span className="flex min-w-48 flex-[2] items-center gap-3">
                {u.fotoUrl ? (
                  <img src={u.fotoUrl} alt="" className="h-12 w-16 rounded-lg object-cover" />
                ) : (
                  <span className="flex h-12 w-16 items-center justify-center rounded-lg border border-dashed border-edge text-[10px] text-fg-muted">{t("Tanpa foto")}</span>
                )}
                <span className="flex flex-col">
                  <span className="font-bold">{u.nama}</span>
                  <span className="text-xs text-fg-muted">{u.harga != null ? rupiah(u.harga) : t('Harga tidak ditampilkan')}</span>
                </span>
              </span>
              <span className="flex-1">
                <Chip tone={u.status === 'terbit' ? 'green' : 'gray'}>{u.status === 'terbit' ? t('Tampil') : t('Draf')}</Chip>
              </span>
              {adalahHuminkom ? (
                hapus === u.id ? (
                  <span className="flex flex-1 items-center gap-2">
                    <button type="button" onClick={() => hapusUsaha(u.id)} className="min-h-11 cursor-pointer rounded-lg bg-[#a3162b] px-4 text-sm font-bold text-white">
                      {t('Ya, hapus')}
                    </button>
                    <button type="button" onClick={() => setHapus(null)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold">
                      {t('Batal')}
                    </button>
                  </span>
                ) : (
                  <RowActions onEdit={() => setForm({ usaha: u })} onDelete={() => setHapus(u.id)} />
                )
              ) : (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setAjuanModal({ usaha: u, aksi: 'ubah' })}
                    className="min-h-10 cursor-pointer rounded-lg border border-edge bg-surface px-3.5 text-xs font-bold text-brand-blue"
                  >
                    {t('Ajukan ubah')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAjuanModal({ usaha: u, aksi: 'hapus' })}
                    className="min-h-10 cursor-pointer rounded-lg border border-edge bg-surface px-3.5 text-xs font-bold text-[#a3162b]"
                  >
                    {t('Ajukan hapus')}
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </Card>

      {!!daftarAjuan?.length && (
        <Card className="mt-6">
          <h2 className="mb-3 text-lg font-bold">{t("Ajuan Perubahan / Penghapusan Produk (Validasi HUMINKOM)")}</h2>
          <div className="flex flex-col gap-3">
            {daftarAjuan.map((a) => (
              <div key={a.id} className="flex flex-col gap-2 rounded-xl border border-edge p-4 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold">{a.namaUsahaLama ?? a.nama ?? t('Produk')}</span>
                    <span className="ml-2 text-xs text-fg-muted">
                      {t('Diajukan oleh')}{' '}{a.pengajuNama}{' '}{t('· Aksi:')}{' '}<b>{a.aksi === 'hapus' ? t('Hapus produk') : t('Ubah data')}</b>
                    </span>
                  </div>
                  <Chip tone={a.status === 'disetujui' ? 'green' : a.status === 'ditolak' ? 'red' : 'blue'}>
                    {a.status === 'disetujui' ? t('Disetujui') : a.status === 'ditolak' ? t('Ditolak') : t('Menunggu HUMINKOM')}
                  </Chip>
                </div>
                {a.aksi === 'ubah' && (
                  <div className="text-xs text-fg-muted">
                    {t('Usulan baru:')}{' '}<b>{a.nama}</b> · {a.harga != null ? rupiah(a.harga) : t('Tanpa harga')} · {a.deskripsi || '-'}
                  </div>
                )}
                <div className="text-xs">
                  <b>{t("Alasan:")}</b> {a.alasan}
                </div>
                {a.catatanValidator && (
                  <div className="text-xs text-[#a3162b]">
                    <b>{t('Catatan HUMINKOM (')}{a.validatorNama}):</b> {a.catatanValidator}
                  </div>
                )}
                {adalahHuminkom && a.status === 'menunggu' && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      placeholder={t("Catatan (wajib bila ditolak)")}
                      value={catatanTolak[a.id] ?? ''}
                      onChange={(e) => setCatatanTolak({ ...catatanTolak, [a.id]: e.target.value })}
                      className="min-h-10 flex-1 rounded-lg border border-edge px-3 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => void putuskanAjuan(a.id, true)}
                      className="min-h-10 cursor-pointer rounded-lg bg-[#14532d] px-4 text-xs font-bold text-white"
                    >
                      {t('Setujui')}
                    </button>
                    <button
                      type="button"
                      onClick={() => void putuskanAjuan(a.id, false)}
                      className="min-h-10 cursor-pointer rounded-lg border border-[#a3162b] bg-surface px-4 text-xs font-bold text-[#a3162b]"
                    >
                      {t('Tolak')}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      <PesananUsaha />
      {form && (
        <UsahaForm
          usaha={form.usaha}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null)
            setMsg(t('Produk disimpan.'))
            reload()
          }}
        />
      )}
      {ajuanModal && (
        <AjuanPerubahanModal
          usaha={ajuanModal.usaha}
          aksiAwal={ajuanModal.aksi}
          onClose={() => setAjuanModal(null)}
          onSaved={() => {
            setAjuanModal(null)
            setMsg(t('Ajuan perubahan produk berhasil dikirim ke HUMINKOM.'))
            reloadAjuan()
          }}
        />
      )}
    </>
  )
}
