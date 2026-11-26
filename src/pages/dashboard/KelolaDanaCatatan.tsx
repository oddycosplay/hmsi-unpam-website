import { useBahasa } from '../../lib/bahasa'
import { useAuth } from '../../lib/auth'
import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle, Stat } from '../../components/dashboard/bits'
import { Modal, Select } from '../../components/dashboard/forms'
import { api } from '../../lib/api'
import { rp, type DanaDetail, type Mutasi } from '../../lib/dana'
import { fmtTanggal } from '../../lib/proposals'
import { useApi } from '../../lib/useApi'

const hariIni = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())

function MutasiForm({ danaId, item, onClose, onSaved }: { danaId: string; item: Mutasi | null; onClose: () => void; onSaved: () => void }) {
  const { t } = useBahasa()
  const [f, setF] = useState({ jenis: item?.jenis ?? 'masuk', tanggal: item?.tanggal ?? hariIni(), pihak: item?.pihak ?? '', jumlah: item ? String(item.jumlah) : '', keterangan: item?.keterangan ?? '', tampilNama: item?.tampilNama ?? false })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function simpan(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const body = { tanggal: f.tanggal, pihak: f.pihak, jumlah: Number(f.jumlah), keterangan: f.keterangan, tampilNama: f.tampilNama }
    const r = await api(item ? `/kelola/dana/mutasi/${item.id}` : `/kelola/dana/${danaId}/mutasi`, { method: item ? 'PATCH' : 'POST', body: item ? body : { ...body, jenis: f.jenis } })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Catatan gagal disimpan.'))
    onSaved()
  }
  const masuk = f.jenis === 'masuk'
  return (
    <Modal title={item ? t('Ubah catatan') : t('Catatan dana baru')} onClose={onClose}>
      <form onSubmit={simpan} className="flex flex-col gap-4">
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        {!item && (
          <Select id="mt-jenis" label={t("Jenis")} value={f.jenis} onChange={(e) => setF({ ...f, jenis: e.target.value as 'masuk' | 'keluar' })}>
            <option value="masuk">{t("Pemasukan (sumbangan)")}</option>
            <option value="keluar">{t("Pengeluaran (penggunaan dana)")}</option>
          </Select>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="mt-tgl" type="date" max={hariIni()} label={t("Tanggal")} value={f.tanggal} onChange={(e) => setF({ ...f, tanggal: e.target.value })} required />
          <Field id="mt-jml" type="number" min={1} inputMode="numeric" label={t("Jumlah (rupiah)")} value={f.jumlah} onChange={(e) => setF({ ...f, jumlah: e.target.value })} required />
        </div>
        <Field id="mt-pihak" label={masuk ? t('Nama penyumbang (opsional)') : t('Dibayarkan kepada (opsional)')} value={f.pihak} onChange={(e) => setF({ ...f, pihak: e.target.value })} />
        <Field id="mt-ket" label={masuk ? t('Catatan (opsional)') : t('Keterangan penggunaan dana')} value={f.keterangan} onChange={(e) => setF({ ...f, keterangan: e.target.value })} required={!masuk} />
        {masuk && (
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold">
            <input type="checkbox" checked={f.tampilNama} onChange={(e) => setF({ ...f, tampilNama: e.target.checked })} className="h-5 w-5" />
            {t('Penyumbang mengizinkan namanya tampil di publik')}
          </label>
        )}
        <button type="submit" disabled={busy} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white disabled:opacity-60">{t("Simpan catatan")}</button>
      </form>
    </Modal>
  )
}

export default function KelolaDanaCatatan() {
  const { t, pilih } = useBahasa()
  const { id = '' } = useParams()
  const { data: d, loading, error, reload } = useApi<DanaDetail>(`/kelola/dana/${id}`)
  const { user } = useAuth()
  // Server hanya mengizinkan Bendahara dan Super Admin mengubah; Ketua Umum melihat laporan.
  const bisaUbah = user?.role === 'super_admin' || user?.jabatan === 'bendahara'
  const [form, setForm] = useState<{ item: Mutasi | null } | null>(null)
  const [hapus, setHapus] = useState<string | null>(null)
  const [msg, setMsg] = useState('')

  async function hapusItem(mid: string) {
    const r = await api(`/kelola/dana/mutasi/${mid}`, { method: 'DELETE' })
    setHapus(null)
    setMsg(r.ok ? t('Catatan dihapus.') : (r.data.error ?? t('Catatan gagal dihapus.')))
    if (r.ok) reload()
  }
  return (
    <>
      <Link to="/dashboard/pengurus/dana" className="mb-4 inline-flex min-h-11 items-center font-bold text-brand-blue">{t("← Semua penggalangan dana")}</Link>
      {loading ? (
        <p className="text-fg-muted">{t("Memuat...")}</p>
      ) : error || !d ? (
        <ErrorBox>{error || t('Penggalangan dana tidak ditemukan.')}</ErrorBox>
      ) : (
        <>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <PageTitle title={d.judul} text={t("Catatan pemasukan dan penggunaan dana. Pengeluaran tidak boleh melebihi dana yang terkumpul.")} />
            {bisaUbah && <button type="button" onClick={() => setForm({ item: null })} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">{t("Catatan baru")}</button>}
          </div>
          {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg && t(msg)}</p>}
          <div className="mb-6 flex flex-wrap gap-4">
            <Stat label={t("Terkumpul")} value={rp(d.terkumpul)} note={`${d.jumlahDonasi} donasi${d.target ? ` · target ${rp(d.target)}` : ''}`} color="#1c6b34" />
            <Stat label={t("Terpakai")} value={rp(d.terpakai)} note="Total pengeluaran" color="#a3162b" />
            <Stat label={t("Sisa dana")} value={rp(d.sisa)} note="Terkumpul dikurangi terpakai" color="#1e40af" />
          </div>
          <Card>
            {!d.mutasi.length ? (
              <p className="py-4 text-fg-muted">{bisaUbah ? t("Belum ada catatan. Klik “Catatan baru” untuk mencatat sumbangan atau pengeluaran.") : t("Belum ada catatan.")}</p>
            ) : (
              <div className="relative overflow-x-auto">
                <table className="w-full min-w-180 border-collapse text-sm">
                  <caption className="sr-only">{t("Catatan pemasukan dan pengeluaran")}</caption>
                  <thead>
                    <tr className="bg-subtle text-left text-[13px] text-fg-muted">
                      <th scope="col" className="p-3 font-semibold">{t("Tanggal")}</th>
                      <th scope="col" className="p-3 font-semibold">{t("Jenis")}</th>
                      <th scope="col" className="p-3 font-semibold">{t("Pihak dan keterangan")}</th>
                      <th scope="col" className="p-3 text-right font-semibold">{t("Jumlah")}</th>
                      <th scope="col" className="p-3"><span className="sr-only">{t("Aksi")}</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {d.mutasi.map((m) => (
                      <tr key={m.id} className="border-t border-[#f1f2f5]">
                        <td className="whitespace-nowrap p-3">{fmtTanggal(m.tanggal)}</td>
                        <td className="p-3"><Chip tone={m.jenis === 'masuk' ? 'green' : 'red'}>{m.jenis === 'masuk' ? pilih('Masuk', 'Income') : pilih('Keluar', 'Expense')}</Chip></td>
                        <td className="p-3"><strong>{m.pihak || '-'}</strong>{m.jenis === 'masuk' && <> <span className="text-xs text-fg-muted">({m.tampilNama ? t('nama tampil') : t('tampil sebagai Anonim')})</span></>}{m.keterangan && <><br /><span className="text-xs text-fg-muted">{m.keterangan}</span></>}</td>
                        <td className="whitespace-nowrap p-3 text-right font-bold">{rp(m.jumlah)}</td>
                        <td className="whitespace-nowrap p-3 text-right">
                          {!bisaUbah ? null : hapus === m.id ? (
                            <span className="inline-flex gap-2">
                              <button type="button" onClick={() => hapusItem(m.id)} className="min-h-11 cursor-pointer rounded-lg bg-[#a3162b] px-3 font-bold text-white">{t("Ya, hapus")}</button>
                              <button type="button" onClick={() => setHapus(null)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-3 font-bold">{t("Batal")}</button>
                            </span>
                          ) : (
                            <>
                              <button type="button" onClick={() => setForm({ item: m })} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 font-bold text-brand-blue">{t("Ubah")}</button>{' '}
                              <button type="button" onClick={() => setHapus(m.id)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 font-bold text-[#a3162b]">{t("Hapus")}</button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
          {form && <MutasiForm danaId={d.id} item={form.item} onClose={() => setForm(null)} onSaved={() => { setForm(null); setMsg(t('Catatan disimpan.')); reload() }} />}
        </>
      )}
    </>
  )
}
