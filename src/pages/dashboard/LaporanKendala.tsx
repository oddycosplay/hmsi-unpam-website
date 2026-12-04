import { useEffect, useState, type FormEvent } from 'react'
import { useBahasa } from '../../lib/bahasa'
import { Card, PageTitle } from '../../components/dashboard/bits'
import { ErrorBox, Field } from '../../components/auth/ui'
import { api } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { useApi } from '../../lib/useApi'

type Jenis = 'hima' | 'website'
type Kategori = 'anggota_hima' | 'bidang_hima' | 'sistem_website' | 'cms_portal'
type Status = 'baru' | 'ditindaklanjuti' | 'selesai'

const kategoriLabel: Record<Kategori, string> = {
  anggota_hima: 'Kendala anggota HIMA (ke Pembimbing)',
  bidang_hima: 'Kendala bidang HIMA (ke Pembimbing)',
  sistem_website: 'Kendala sistem website (ke Super Admin)',
  cms_portal: 'Kendala portal HIMA untuk CMS (ke Super Admin)',
}
const kategoriHima: Kategori[] = ['anggota_hima', 'bidang_hima']

interface Balasan {
  id: string
  pengirimNama: string
  isi: string
  createdAt: string
}

interface Kendala {
  id: string
  jenis: Jenis
  kategori: Kategori
  bidang: string
  judul: string
  isi: string
  pelaporNama: string
  tiketKode: string
  status: Status
  createdAt: string
  baru: boolean
  balasan: Balasan[]
  bisaBalas: boolean
  bisaUbahStatus: boolean
}

const statusLabel = { baru: 'Baru', ditindaklanjuti: 'Ditindaklanjuti', selesai: 'Selesai' } as const

// Kendala HIMA ke Pembimbing; kendala website dan sistem ke Super Admin, lengkap dengan tiket testcase dan balasan.
export default function LaporanKendala() {
  const { t } = useBahasa()
  const { user } = useAuth()
  const { data, loading, error, reload } = useApi<Kendala[]>('/kendala')
  const isSuperAdmin = user?.role === 'super_admin'
  const bisaLaporHima = user?.role === 'pengurus'
  const [filterStatus, setFilterStatus] = useState<'semua' | Status>('semua')
  const [kategori, setKategori] = useState<Kategori>('sistem_website')
  // Pengurus melihat semua tujuan; role lain hanya kendala sistem dan CMS ke Super Admin.
  const pilihan: Kategori[] = bisaLaporHima ? (Object.keys(kategoriLabel) as Kategori[]) : ['sistem_website', 'cms_portal']
  const kategoriKirim: Kategori = pilihan.includes(kategori) ? kategori : pilihan[0]
  const [judul, setJudul] = useState('')
  const [isi, setIsi] = useState('')
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  // Membuka halaman menandai kendala baru sebagai sudah dilihat; badge "Baru" tetap tampil sampai halaman ditutup.
  useEffect(() => {
    const baru = data?.filter((k) => k.baru) ?? []
    if (!baru.length) return
    Promise.all(baru.map((k) => api(`/kendala/${k.id}/dilihat`, { method: 'POST' })))
      .then(() => reload())
      .catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  async function kirim(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setErr('')
    setMsg('')
    const r = await api<Kendala>('/kendala', { method: 'POST', body: { kategori: kategoriKirim, judul, isi } })
    setBusy(false)
    if (!r.ok) return setErr(r.data.error ?? t('Kendala gagal dikirim.'))
    setMsg(
      kategoriHima.includes(kategoriKirim)
        ? t('Kendala sudah dilaporkan ke Pembimbing.')
        : t('Kendala sudah dilaporkan ke Super Admin. Tiket akan diterbitkan setelah kendala selesai diperbaiki.'),
    )
    setJudul('')
    setIsi('')
    reload()
  }

  const daftarTampil = (data ?? []).filter((k) => filterStatus === 'semua' || k.status === filterStatus)

  return (
    <>
      <PageTitle
        title={t('Laporan kendala')}
        text={
          isSuperAdmin
            ? t('Tinjau dan respon laporan kendala sistem dari pengurus. Ubah status ke Selesai untuk menerbitkan tiket perbaikan.')
            : t('Laporkan kendala HIMA kepada Pembimbing, atau kendala website dan sistem kepada Super Admin.')
        }
      />
      {!isSuperAdmin && (
      <Card className="mb-6">
        <h2 className="mb-3 text-lg font-bold">{t('Lapor kendala baru')}</h2>
        <form onSubmit={kirim} className="flex flex-col gap-4">
          {err && <ErrorBox>{err && t(err)}</ErrorBox>}
          {msg && <p className="text-sm font-semibold text-[#14532d]">{msg && t(msg)}</p>}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="kd-kategori" className="text-[13px] font-bold">{t('Tujuan kendala')}</label>
            <select
              id="kd-kategori"
              value={kategoriKirim}
              onChange={(e) => setKategori(e.target.value as Kategori)}
              className="h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px]"
            >
              {pilihan.map((k) => (
                <option key={k} value={k}>{t(kategoriLabel[k])}</option>
              ))}
            </select>
          </div>
          <Field id="kd-judul" label={t('Judul kendala')} value={judul} onChange={(e) => setJudul(e.target.value)} required />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="kd-isi" className="text-[13px] font-bold">{t('Uraian kendala')}</label>
            <textarea
              id="kd-isi"
              value={isi}
              onChange={(e) => setIsi(e.target.value)}
              required
              rows={4}
              className="rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 py-2.5 text-[15px]"
            />
          </div>
          <button type="submit" disabled={busy} className="min-h-12 w-fit cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white disabled:opacity-50">
            {t('Kirim laporan')}
          </button>
        </form>
      </Card>
      )}
      <Card>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">{t('Daftar kendala')}</h2>
          <div className="flex flex-wrap gap-1.5">
            {(['semua', 'baru', 'ditindaklanjuti', 'selesai'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setFilterStatus(s)}
                className={`cursor-pointer rounded-full px-3 py-1 text-xs font-bold transition ${
                  filterStatus === s ? 'bg-brand-blue text-white' : 'bg-[#f1f2f5] text-fg-muted hover:bg-[#e2e5ec]'
                }`}
              >
                {s === 'semua' ? t('Semua') : t(statusLabel[s])}
              </button>
            ))}
          </div>
        </div>
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        {loading ? (
          <p className="py-4 text-fg-muted">{t('Memuat...')}</p>
        ) : !daftarTampil.length ? (
          <p className="py-4 text-fg-muted">{t('Belum ada kendala yang dilaporkan.')}</p>
        ) : (
          <ul className="flex flex-col divide-y divide-[#f1f2f5]">
            {daftarTampil.map((k) => (
              <KartuKendala key={k.id} kendala={k} onChange={reload} />
            ))}
          </ul>
        )}
      </Card>
    </>
  )
}

function KartuKendala({ kendala: k, onChange }: { kendala: Kendala; onChange: () => void }) {
  const { t } = useBahasa()
  const [tampilBaru] = useState(k.baru)
  const [status, setStatus] = useState<Status>(k.status)
  const [pesanStatus, setPesanStatus] = useState('')
  const [balas, setBalas] = useState('')
  const [err, setErr] = useState('')

  async function simpanStatus() {
    setErr('')
    const r = await api<Kendala>(`/kendala/${k.id}/status`, { method: 'PATCH', body: { status, pesan: pesanStatus } })
    if (!r.ok) return setErr(r.data.error ?? t('Tindak lanjut gagal disimpan.'))
    setPesanStatus('')
    onChange()
  }

  async function kirimBalasan() {
    setErr('')
    const r = await api<Kendala>(`/kendala/${k.id}/balasan`, { method: 'POST', body: { isi: balas } })
    if (!r.ok) return setErr(r.data.error ?? t('Balasan gagal dikirim.'))
    setBalas('')
    onChange()
  }

  return (
    <li className="flex flex-col gap-3 py-4 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-bold">{t(k.judul)}</span>
        {tampilBaru && <span className="rounded-full bg-[#14532d] px-2 py-0.5 text-xs font-bold text-white">{t('Baru')}</span>}
        <span className="rounded-full bg-[#eef2ff] px-2 py-0.5 text-xs font-bold text-brand-blue">{t(kategoriLabel[k.kategori])}</span>
        {k.tiketKode && <span className="rounded-full bg-[#f1f2f5] px-2 py-0.5 text-xs font-bold">{t('Tiket testcase')} {k.tiketKode}</span>}
        <span className="text-xs text-fg-muted">· {k.jenis === 'hima' ? k.bidang : t('Website')} · {k.pelaporNama}</span>
      </div>
      <p className="whitespace-pre-line text-fg-muted">{k.isi}</p>

      {k.balasan.length > 0 && (
        <div className="flex flex-col gap-2 rounded-[10px] bg-[#f7f8fa] p-3">
          {k.balasan.map((b) => (
            <div key={b.id} className="text-sm">
              <span className="font-bold">{b.pengirimNama}</span>
              <span className="text-xs text-fg-muted"> · {new Date(b.createdAt).toLocaleDateString('id-ID')}</span>
              <p className="whitespace-pre-line">{b.isi}</p>
            </div>
          ))}
        </div>
      )}

      {err && <ErrorBox>{err && t(err)}</ErrorBox>}

      {k.bisaUbahStatus && (
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label={t('Status tindak lanjut')}
              value={status}
              onChange={(e) => setStatus(e.target.value as Status)}
              className="h-10 rounded-[10px] border border-[#9aa1b0] bg-surface px-3"
            >
              {(Object.keys(statusLabel) as Status[]).map((s) => (
                <option key={s} value={s}>{t(statusLabel[s])}</option>
              ))}
            </select>
            <span className="text-xs text-fg-muted">{new Date(k.createdAt).toLocaleDateString('id-ID')}</span>
          </div>
          <textarea
            aria-label={t('Pesan ke pelapor')}
            placeholder={t('Pesan ke pelapor (opsional), mis. kendala sudah diselesaikan')}
            value={pesanStatus}
            onChange={(e) => setPesanStatus(e.target.value)}
            rows={2}
            className="rounded-[10px] border border-[#9aa1b0] bg-surface px-3 py-2 text-[15px]"
          />
          <button type="button" onClick={simpanStatus} className="min-h-10 w-fit cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white">
            {k.jenis === 'website' && status === 'selesai' && !k.tiketKode ? t('Selesaikan & Buat Tiket') : t('Simpan tindak lanjut')}
          </button>
        </div>
      )}

      {k.bisaBalas && (
        <div className="flex flex-col gap-2">
          <textarea
            aria-label={t('Tulis balasan')}
            placeholder={t('Tulis balasan untuk pelapor')}
            value={balas}
            onChange={(e) => setBalas(e.target.value)}
            rows={2}
            className="rounded-[10px] border border-[#9aa1b0] bg-surface px-3 py-2 text-[15px]"
          />
          <button type="button" onClick={kirimBalasan} disabled={balas.trim().length < 3} className="min-h-10 w-fit cursor-pointer rounded-xl border border-brand-blue px-5 font-bold text-brand-blue disabled:opacity-50">
            {t('Kirim balasan')}
          </button>
        </div>
      )}

      {!k.bisaUbahStatus && <span className="text-xs font-semibold">{t(statusLabel[k.status])}</span>}
    </li>
  )
}
