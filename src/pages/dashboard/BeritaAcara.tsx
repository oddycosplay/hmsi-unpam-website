import { useBahasa } from '../../lib/bahasa'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { Modal, Select, Textarea } from '../../components/dashboard/forms'
import { api } from '../../lib/api'
import { luaranLabel, type BaRow, type Luaran } from '../../lib/beritaAcara'
import type { Publikasi } from '../../lib/publikasi'
import { fmtTanggal } from '../../lib/proposals'
import { useApi } from '../../lib/useApi'

function BaForm({ row, onClose, onSaved }: { row: BaRow; onClose: () => void; onSaved: () => void }) {
  const { t } = useBahasa()
  const b = row.ba
  const [f, setF] = useState({
    jumlahPeserta: b?.jumlahPeserta != null ? String(b.jumlahPeserta) : '',
    ringkasan: b?.ringkasan ?? '',
    luaran: (b?.luaran ?? 'tidak_ada') as Luaran,
    luaranJudul: b?.luaranJudul ?? '',
    luaranLink: b?.luaranLink ?? '',
    publikasiId: b?.publikasiId ?? '',
    totalBiaya: b?.totalBiaya != null ? String(b.totalBiaya) : '',
    catatan: b?.catatan ?? '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { data: daftarPublikasi } = useApi<Publikasi[]>('/kelola/publikasi')
  const bisaTaut = f.luaran === 'publikasi' || f.luaran === 'karya'

  async function simpan(lengkap: boolean, e?: FormEvent) {
    e?.preventDefault()
    setBusy(true)
    setError('')
    const r = await api(`/berita-acara/proposal/${row.proposalId}`, {
      method: 'PUT',
      body: {
        ...f,
        jumlahPeserta: f.jumlahPeserta === '' ? null : Number(f.jumlahPeserta),
        totalBiaya: f.totalBiaya === '' ? null : Number(f.totalBiaya),
        luaranLink: f.luaranLink || null,
        publikasiId: bisaTaut ? f.publikasiId || null : null,
        lengkap,
      },
    })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Berita acara gagal disimpan.'))
    onSaved()
  }

  const adaLuaran = f.luaran !== 'tidak_ada'
  return (
    <Modal title={`${t('Berita acara:')} ${row.namaKegiatan}`} onClose={onClose}>
      <form onSubmit={(e) => simpan(true, e)} className="flex flex-col gap-4">
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        <p className="text-sm text-fg-muted">
          {row.bidang} · {fmtTanggal(row.tanggal)}{' '}{t('· PJ')}{' '}{row.penanggungJawab}
        </p>
        <Textarea id="ba-ring" label={t("Ringkasan kegiatan")} rows={4} maxLength={3000} value={f.ringkasan} onChange={(e) => setF({ ...f, ringkasan: e.target.value })} hint={t("Minimal 20 huruf untuk ditandai lengkap.")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="ba-peserta" type="number" min={0} label={t("Jumlah peserta")} value={f.jumlahPeserta} onChange={(e) => setF({ ...f, jumlahPeserta: e.target.value })} />
          <Field id="ba-biaya" type="number" min={0} label={t("Total biaya (Rp)")} value={f.totalBiaya} onChange={(e) => setF({ ...f, totalBiaya: e.target.value })} hint={t("Isi 0 bila tanpa biaya.")} />
        </div>
        <Select id="ba-luaran" label={t("Jenis luaran")} value={f.luaran} onChange={(e) => setF({ ...f, luaran: e.target.value as Luaran })}>
          {(Object.keys(luaranLabel) as Luaran[]).map((k) => (
            <option key={k} value={k}>
              {t(luaranLabel[k])}
            </option>
          ))}
        </Select>
        {adaLuaran && (
          <>
            {bisaTaut && (
              <Select
                id="ba-pub"
                label={t("Hubungkan ke publikasi (opsional)")}
                value={f.publikasiId}
                onChange={(e) => {
                  const pub = daftarPublikasi?.find((x) => x.id === e.target.value)
                  setF({ ...f, publikasiId: e.target.value, ...(pub ? { luaranJudul: pub.judul, luaranLink: pub.tautan ?? '' } : {}) })
                }}
              >
                <option value="">{t("Tidak dihubungkan")}</option>
                {(daftarPublikasi ?? []).map((x) => (
                  <option key={x.id} value={x.id}>
                    {t(x.judul)} ({x.tahun})
                  </option>
                ))}
              </Select>
            )}
            {bisaTaut && !daftarPublikasi?.length && <p className="-mt-2 text-xs text-fg-muted">{t("Belum ada publikasi. Tambahkan dulu di menu Publikasi, lalu hubungkan di sini.")}</p>}
            <Field id="ba-judul" label={t("Judul luaran")} maxLength={200} value={f.luaranJudul} onChange={(e) => setF({ ...f, luaranJudul: e.target.value })} />
            <Field id="ba-link" type="url" label={t("Tautan luaran (opsional)")} placeholder={t("https://")} value={f.luaranLink} onChange={(e) => setF({ ...f, luaranLink: e.target.value })} />
          </>
        )}
        <Textarea id="ba-cat" label={t("Catatan (opsional)")} rows={2} maxLength={1000} value={f.catatan} onChange={(e) => setF({ ...f, catatan: e.target.value })} />
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className="min-h-12 flex-1 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">
            {t('Simpan sebagai lengkap')}
          </button>
          <button type="button" disabled={busy} onClick={() => simpan(false)} className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-surface px-5 font-bold disabled:opacity-60">
            {t('Simpan draf')}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export function BeritaAcara() {
  const { t } = useBahasa()
  const { data, loading, error, reload } = useApi<BaRow[]>('/berita-acara')
  const [form, setForm] = useState<BaRow | null>(null)
  const [msg, setMsg] = useState('')

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title={t("Berita Acara Kegiatan")} text={t("Lengkapi berita acara setelah kegiatan dilaksanakan agar masuk arsip. Hanya proposal yang sudah disetujui yang muncul di sini.")} />
        <Link to="/dashboard/arsip-berita-acara" className="inline-flex min-h-12 items-center rounded-xl bg-brand-blue px-6 font-bold text-white no-underline">{t("Daftar berita acara")}</Link>
      </div>
      {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg && t(msg)}</p>}
      <Card>
        {loading ? (
          <p className="text-fg-muted">{t("Memuat...")}</p>
        ) : error ? (
          <ErrorBox>{error && t(error)}</ErrorBox>
        ) : !data?.length ? (
          <p className="py-4 text-fg-muted">{t("Belum ada proposal yang disetujui.")}</p>
        ) : (
          data.map((r) => (
            <div key={r.proposalId} className="flex flex-wrap items-center gap-3 border-b border-[#f1f2f5] py-3.5 text-sm last:border-0">
              <span className="flex min-w-48 flex-[2] flex-col">
                <span className="font-bold">{r.namaKegiatan}</span>
                <span className="text-xs text-fg-muted">
                  {r.bidang} · {fmtTanggal(r.tanggal)}
                </span>
              </span>
              <span className="flex-1">
                {r.ba?.status === 'lengkap' ? <Chip tone="green">{t("Lengkap")}</Chip> : r.ba ? <Chip tone="blue">{t("Draf")}</Chip> : r.sudahWaktunya ? <Chip tone="red">{t("Belum diisi")}</Chip> : <Chip tone="gray">{t("Belum waktunya")}</Chip>}
              </span>
              <span className="flex flex-1">
                {r.sudahWaktunya ? (
                  <button type="button" onClick={() => setForm(r)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold text-brand-blue">
                    {r.ba ? t('Ubah') : t('Isi')}
                  </button>
                ) : (
                  <span className="text-xs text-fg-muted">{t("Bisa diisi setelah kegiatan")}</span>
                )}
              </span>
            </div>
          ))
        )}
      </Card>
      {form && (
        <BaForm
          row={form}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null)
            setMsg(t('Berita acara disimpan.'))
            reload()
          }}
        />
      )}
    </>
  )
}
