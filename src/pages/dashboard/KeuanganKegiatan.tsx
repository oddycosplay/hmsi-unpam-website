import { useBahasa } from '../../lib/bahasa'
import { useState, type FormEvent } from 'react'
import { eAdminUser } from '../../lib/types'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, PageTitle, Stat } from '../../components/dashboard/bits'
import { Modal } from '../../components/dashboard/forms'
import { api } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { rupiah } from '../../lib/bisnis'
import { fmtTanggal } from '../../lib/proposals'
import { useApi } from '../../lib/useApi'

interface PengeluaranItem {
  id: string
  agendaId: string
  keterangan: string
  jumlah: number
  tanggal: string
  buktiLink?: string
  pencatatNama: string
}

interface KeuanganAgenda {
  agendaId: string
  namaAgenda: string
  tanggal: string
  biayaSatuan: number
  totalPendaftar: number
  totalLunas: number
  pemasukan: number
  pengeluaran: number
  saldo: number
  rincianPengeluaran: PengeluaranItem[]
}

interface DataKeuangan {
  ringkasan: {
    totalPemasukan: number
    totalPengeluaran: number
    totalSaldo: number
  }
  items: KeuanganAgenda[]
}

export default function KeuanganKegiatan() {
  const { t } = useBahasa()
  const { user } = useAuth()
  const { data, loading, error, reload } = useApi<DataKeuangan>('/kelola/keuangan')
  const [bukaAgenda, setBukaAgenda] = useState<KeuanganAgenda | null>(null)
  const [f, setF] = useState({ keterangan: '', jumlah: '', tanggal: '', buktiLink: '' })
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [hapusId, setHapusId] = useState<string | null>(null)

  const adalahBendahara = user?.jabatan === 'bendahara' || eAdminUser(user?.role)

  async function tambahPengeluaran(e: FormEvent) {
    e.preventDefault()
    if (!bukaAgenda) return
    setErr('')
    const r = await api(`/kelola/keuangan/${bukaAgenda.agendaId}/pengeluaran`, {
      method: 'POST',
      body: {
        keterangan: f.keterangan,
        jumlah: Number(f.jumlah),
        tanggal: f.tanggal,
        buktiLink: f.buktiLink,
      },
    })
    if (!r.ok) return setErr(r.data.error ?? t('Gagal mencatat pengeluaran.'))
    setBukaAgenda(null)
    setF({ keterangan: '', jumlah: '', tanggal: '', buktiLink: '' })
    setMsg(t('Pengeluaran kegiatan berhasil dicatat.'))
    reload()
  }

  async function hapusPengeluaran(id: string) {
    setHapusId(null)
    const r = await api(`/kelola/keuangan/pengeluaran/${id}`, { method: 'DELETE' })
    if (r.ok) {
      setMsg(t('Catatan pengeluaran dihapus.'))
      reload()
    }
  }

  return (
    <>
      <PageTitle
        title={t("Keuangan Kegiatan (Bendahara)")}
        text={t("Pemasukan dihitung otomatis dari jumlah peserta agenda yang berstatus Lunas dikali biaya pendaftaran. Pengeluaran kegiatan dicatat oleh Bendahara.")}
      />

      {msg && (
        <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">
          {msg && t(msg)}
        </p>
      )}
      {(error || err) && (
        <div className="mb-4">
          <ErrorBox>{error || err}</ErrorBox>
        </div>
      )}

      {data && (
        <div className="mb-6 flex flex-wrap gap-4">
          <Stat label={t("Total pemasukan kegiatan")} value={rupiah(data.ringkasan.totalPemasukan)} note="Dari peserta berstatus Lunas" color="#14532d" />
          <Stat label={t("Total pengeluaran kegiatan")} value={rupiah(data.ringkasan.totalPengeluaran)} note="Tercatat oleh Bendahara" color="#a3162b" />
          <Stat label={t("Saldo bersih kegiatan")} value={rupiah(data.ringkasan.totalSaldo)} note="Pemasukan dikurangi pengeluaran" color="#1e40af" />
        </div>
      )}

      <Card>
        {loading ? (
          <p className="text-fg-muted">{t("Memuat...")}</p>
        ) : !data?.items.length ? (
          <p className="py-4 text-fg-muted">{t("Belum ada agenda kegiatan.")}</p>
        ) : (
          <div className="flex flex-col gap-5">
            {data.items.map((a) => (
              <div key={a.agendaId} className="rounded-xl border border-edge p-4 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold">{a.namaAgenda}</h3>
                    <div className="text-xs text-fg-muted">
                      {fmtTanggal(a.tanggal)}{' '}{t('· Biaya tiket:')}{' '}{a.biayaSatuan > 0 ? rupiah(a.biayaSatuan) : t('Gratis')}{' '}{t('· Peserta lunas:')}{' '}{a.totalLunas}/{a.totalPendaftar}
                    </div>
                  </div>
                  {adalahBendahara && (
                    <button
                      type="button"
                      onClick={() => {
                        setBukaAgenda(a)
                        setF({ keterangan: '', jumlah: '', tanggal: a.tanggal, buktiLink: '' })
                      }}
                      className="min-h-10 cursor-pointer rounded-xl bg-brand-blue px-4 text-xs font-bold text-white"
                    >
                      {t('+ Catat pengeluaran')}
                    </button>
                  )}
                </div>

                <div className="mt-3 grid gap-3 rounded-xl bg-subtle p-3 text-xs sm:grid-cols-3">
                  <div>
                    <span className="text-fg-muted">{t("Pemasukan otomatis:")}</span>
                    <div className="text-sm font-bold text-[#14532d]">{rupiah(a.pemasukan)}</div>
                  </div>
                  <div>
                    <span className="text-fg-muted">{t("Total pengeluaran:")}</span>
                    <div className="text-sm font-bold text-[#a3162b]">{rupiah(a.pengeluaran)}</div>
                  </div>
                  <div>
                    <span className="text-fg-muted">{t("Saldo kegiatan:")}</span>
                    <div className="text-sm font-bold text-fg">{rupiah(a.saldo)}</div>
                  </div>
                </div>

                {a.rincianPengeluaran.length > 0 && (
                  <div className="mt-3">
                    <div className="mb-1.5 text-xs font-bold text-fg-muted uppercase">{t("Rincian Pengeluaran")}</div>
                    <div className="flex flex-col gap-1.5">
                      {a.rincianPengeluaran.map((p) => (
                        <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f1f2f5] py-1.5 text-xs last:border-0">
                          <div>
                            <b>{p.keterangan}</b> <span className="text-fg-muted">({fmtTanggal(p.tanggal)}{' '}{t('· dicatat')}{' '}{p.pencatatNama})</span>
                            {p.buktiLink && (
                              <a href={p.buktiLink} target="_blank" rel="noopener noreferrer" className="ml-2 font-bold text-brand-blue">
                                {t('Bukti ↗')}
                              </a>
                            )}
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-bold text-[#a3162b]">{rupiah(p.jumlah)}</span>
                            {adalahBendahara &&
                              (hapusId === p.id ? (
                                <>
                                  <button type="button" onClick={() => void hapusPengeluaran(p.id)} className="cursor-pointer rounded bg-[#a3162b] px-2 py-0.5 text-[11px] font-bold text-white">
                                    {t('Ya, hapus')}
                                  </button>
                                  <button type="button" onClick={() => setHapusId(null)} className="cursor-pointer rounded border border-edge px-2 py-0.5 text-[11px] font-bold">
                                    {t('Batal')}
                                  </button>
                                </>
                              ) : (
                                <button type="button" onClick={() => setHapusId(p.id)} className="cursor-pointer rounded border border-edge px-2 py-0.5 text-[11px] font-bold text-[#a3162b]">
                                  {t('Hapus')}
                                </button>
                              ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {bukaAgenda && (
        <Modal title={`${t('Catat Pengeluaran:')} ${bukaAgenda.namaAgenda}`} onClose={() => setBukaAgenda(null)}>
          <form onSubmit={tambahPengeluaran} className="flex flex-col gap-4">
            <Field
              id="kp-ket"
              label={t("Keterangan pengeluaran")}
              placeholder={t("Contoh: Konsumsi peserta & plakat narasumber")}
              value={f.keterangan}
              onChange={(e) => setF({ ...f, keterangan: e.target.value })}
              required
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                id="kp-jml"
                type="number"
                min={1}
                label={t("Jumlah (rupiah)")}
                value={f.jumlah}
                onChange={(e) => setF({ ...f, jumlah: e.target.value })}
                required
              />
              <Field id="kp-tgl" type="date" label={t("Tanggal pengeluaran")} value={f.tanggal} onChange={(e) => setF({ ...f, tanggal: e.target.value })} required />
            </div>
            <Field
              id="kp-bukti"
              type="url"
              label={t("Tautan nota / bukti transaksi (opsional)")}
              placeholder={t("https://drive.google.com/...")}
              value={f.buktiLink}
              onChange={(e) => setF({ ...f, buktiLink: e.target.value })}
            />
            <button type="submit" className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white">
              {t('Simpan pengeluaran')}
            </button>
          </form>
        </Modal>
      )}
    </>
  )
}
