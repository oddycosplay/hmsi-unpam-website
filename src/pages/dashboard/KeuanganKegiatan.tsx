import { useBahasa } from '../../lib/bahasa'
import { useMemo, useState, type FormEvent } from 'react'
import { eAdminUser } from '../../lib/types'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle, Stat } from '../../components/dashboard/bits'
import { Modal, Select } from '../../components/dashboard/forms'
import { api } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { uang } from '../../lib/bisnis'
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

interface KasTransaksi {
  id: string
  kodeLpj: string
  bulan: string
  tanggal: string
  keterangan: string
  jenis: 'debit' | 'kredit'
  jumlah: number
  metode: string
  sumber: string
  pencatatNama: string
}

interface RabRealisasi {
  id: string
  kodeLpj: string
  bidang: string
  kegiatan: string
  biaya: number
  periode: string
  keterangan: string
  pencatatNama: string
}

interface KegiatanItemDetail {
  id: string
  kodeLpj: string
  kegiatan: string
  divisi: string
  uraian: string
  satuan: string
  volume: string
  hargaSatuan: number
  jumlah: number
  halaman: number
}

interface BuktiItem {
  id: string
  kodeLpj: string
  halaman: number
  judul: string
  fileUrl: string
  keterangan: string
  pencatatNama: string
}

interface DataKasResponse {
  items: KasTransaksi[]
  ringkasan: {
    totalDebit: number
    totalKredit: number
    saldoKas: number
    jumlahTransaksi: number
  }
  rab: {
    items: RabRealisasi[]
    totalRab: number
  }
  kegiatanItems?: KegiatanItemDetail[]
  bukti?: BuktiItem[]
}

export default function KeuanganKegiatan() {
  const { t } = useBahasa()
  const { user } = useAuth()
  const { data, loading, error, reload } = useApi<DataKeuangan>('/kelola/keuangan')
  const { data: kasData, loading: kasLoading, error: kasError, reload: reloadKas } = useApi<DataKasResponse>('/kelola/kas')

  const [tab, setTab] = useState<'kas' | 'rab' | 'rincian' | 'bukti' | 'agenda'>('kas')
  const [filterJenis, setFilterJenis] = useState<'semua' | 'debit' | 'kredit'>('semua')
  const [cariKas, setCariKas] = useState('')
  const [filterKegiatan, setFilterKegiatan] = useState('SEMUA')
  const [cariBukti, setCariBukti] = useState('')
  const [previewBukti, setPreviewBukti] = useState<BuktiItem | null>(null)
  const [bukaBukti, setBukaBukti] = useState(false)
  const [fBukti, setFBukti] = useState({ judul: '', fileUrl: '', keterangan: '' })

  const [bukaAgenda, setBukaAgenda] = useState<KeuanganAgenda | null>(null)
  const [f, setF] = useState({ keterangan: '', jumlah: '', tanggal: '', buktiLink: '' })

  const [bukaKas, setBukaKas] = useState(false)
  const [editKas, setEditKas] = useState<KasTransaksi | null>(null)
  const [fKas, setFKas] = useState({
    bulan: '',
    tanggal: new Date().toISOString().slice(0, 10),
    keterangan: '',
    jenis: 'kredit' as 'debit' | 'kredit',
    jumlah: '',
    metode: 'tf',
  })

  const [bukaRab, setBukaRab] = useState(false)
  const [editRab, setEditRab] = useState<RabRealisasi | null>(null)
  const [fRab, setFRab] = useState({
    bidang: 'PAO',
    kegiatan: '',
    biaya: '',
    periode: '2026/2027',
    keterangan: '',
  })

  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [hapusId, setHapusId] = useState<string | null>(null)
  const [hapusKasId, setHapusKasId] = useState<string | null>(null)
  const [hapusRabId, setHapusRabId] = useState<string | null>(null)

  const adalahBendahara = user?.jabatan === 'bendahara' || eAdminUser(user?.role)

  const kasTampil = useMemo(() => {
    const items = kasData?.items ?? []
    const q = cariKas.trim().toLowerCase()
    return items.filter((item) => {
      if (filterJenis !== 'semua' && item.jenis !== filterJenis) return false
      if (!q) return true
      return (
        item.keterangan.toLowerCase().includes(q) ||
        item.bulan.toLowerCase().includes(q) ||
        item.metode.toLowerCase().includes(q) ||
        item.tanggal.toLowerCase().includes(q)
      )
    })
  }, [kasData, filterJenis, cariKas])

  const rincianTampil = useMemo(() => {
    const items = kasData?.kegiatanItems ?? []
    if (filterKegiatan === 'SEMUA') return items
    return items.filter((x) => x.kegiatan === filterKegiatan)
  }, [kasData, filterKegiatan])

  const buktiTampil = useMemo(() => {
    const items = kasData?.bukti ?? []
    const q = cariBukti.trim().toLowerCase()
    if (!q) return items
    return items.filter(
      (b) =>
        b.judul.toLowerCase().includes(q) ||
        String(b.halaman).includes(q) ||
        b.keterangan.toLowerCase().includes(q),
    )
  }, [kasData, cariBukti])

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

  function bukaTambahKas() {
    setEditKas(null)
    setFKas({
      bulan: '',
      tanggal: new Date().toISOString().slice(0, 10),
      keterangan: '',
      jenis: 'kredit',
      jumlah: '',
      metode: 'tf',
    })
    setErr('')
    setBukaKas(true)
  }

  function bukaUbahKas(item: KasTransaksi) {
    setEditKas(item)
    setFKas({
      bulan: item.bulan,
      tanggal: item.tanggal,
      keterangan: item.keterangan,
      jenis: item.jenis,
      jumlah: String(item.jumlah),
      metode: item.metode,
    })
    setErr('')
    setBukaKas(true)
  }

  async function simpanKas(e: FormEvent) {
    e.preventDefault()
    setErr('')
    setMsg('')
    const r = await api(editKas ? `/kelola/kas/${editKas.id}` : '/kelola/kas', {
      method: editKas ? 'PATCH' : 'POST',
      body: {
        bulan: fKas.bulan,
        tanggal: fKas.tanggal,
        keterangan: fKas.keterangan,
        jenis: fKas.jenis,
        jumlah: Number(fKas.jumlah),
        metode: fKas.metode,
      },
    })
    if (!r.ok) return setErr(r.data.error ?? 'Gagal menyimpan transaksi kas.')
    setBukaKas(false)
    setMsg(editKas ? 'Transaksi kas diperbarui.' : 'Transaksi kas berhasil dicatat.')
    reloadKas()
  }

  async function hapusKas(id: string) {
    setHapusKasId(null)
    const r = await api(`/kelola/kas/${id}`, { method: 'DELETE' })
    if (r.ok) {
      setMsg('Transaksi kas dihapus.')
      reloadKas()
    } else {
      setErr(r.data.error ?? 'Gagal menghapus transaksi kas.')
    }
  }

  function bukaTambahRab() {
    setEditRab(null)
    setFRab({ bidang: 'PAO', kegiatan: '', biaya: '', periode: '2026/2027', keterangan: '' })
    setErr('')
    setBukaRab(true)
  }

  function bukaUbahRab(item: RabRealisasi) {
    setEditRab(item)
    setFRab({
      bidang: item.bidang,
      kegiatan: item.kegiatan,
      biaya: String(item.biaya),
      periode: item.periode,
      keterangan: item.keterangan,
    })
    setErr('')
    setBukaRab(true)
  }

  async function simpanRab(e: FormEvent) {
    e.preventDefault()
    setErr('')
    setMsg('')
    const r = await api(editRab ? `/kelola/rab/${editRab.id}` : '/kelola/rab', {
      method: editRab ? 'PATCH' : 'POST',
      body: {
        bidang: fRab.bidang,
        kegiatan: fRab.kegiatan,
        biaya: Number(fRab.biaya),
        periode: fRab.periode,
        keterangan: fRab.keterangan,
      },
    })
    if (!r.ok) return setErr(r.data.error ?? 'Gagal menyimpan data RAB.')
    setBukaRab(false)
    setMsg(editRab ? 'Realisasi anggaran diperbarui.' : 'Realisasi anggaran bidang ditambahkan.')
    reloadKas()
  }

  async function hapusRab(id: string) {
    setHapusRabId(null)
    const r = await api(`/kelola/rab/${id}`, { method: 'DELETE' })
    if (r.ok) {
      setMsg('Data RAB dihapus.')
      reloadKas()
    } else {
      setErr(r.data.error ?? 'Gagal menghapus data RAB.')
    }
  }

  async function simpanBukti(e: FormEvent) {
    e.preventDefault()
    setErr('')
    setMsg('')
    const r = await api('/kelola/kas/bukti', { method: 'POST', body: fBukti })
    if (!r.ok) return setErr(r.data.error ?? 'Gagal menambah bukti pengeluaran.')
    setBukaBukti(false)
    setFBukti({ judul: '', fileUrl: '', keterangan: '' })
    setMsg('Bukti pengeluaran berhasil ditambahkan.')
    reloadKas()
  }

  async function hapusBukti(id: string) {
    const r = await api(`/kelola/kas/bukti/${id}`, { method: 'DELETE' })
    if (r.ok) {
      setMsg('Bukti pengeluaran dihapus.')
      reloadKas()
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle
          title={t('Keuangan & Buku Kas (Bendahara)')}
          text={t('Kelola buku kas umum (debit/kredit), realisasi anggaran bidang (RAB), serta pemasukan dan pengeluaran agenda kegiatan HMSI.')}
        />
        {adalahBendahara && tab === 'kas' && (
          <button
            type="button"
            onClick={bukaTambahKas}
            className="min-h-11 cursor-pointer rounded-xl bg-brand-blue px-5 text-sm font-bold text-white"
          >
            + Catat Transaksi Kas
          </button>
        )}
        {adalahBendahara && tab === 'rab' && (
          <button
            type="button"
            onClick={bukaTambahRab}
            className="min-h-11 cursor-pointer rounded-xl bg-brand-blue px-5 text-sm font-bold text-white"
          >
            + Tambah RAB Bidang
          </button>
        )}
        {adalahBendahara && tab === 'bukti' && (
          <button
            type="button"
            onClick={() => { setErr(''); setBukaBukti(true) }}
            className="min-h-11 cursor-pointer rounded-xl bg-brand-blue px-5 text-sm font-bold text-white"
          >
            + Tambah Bukti Nota
          </button>
        )}
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {[
          { key: 'kas', label: 'Buku Kas Umum (Debit/Kredit)' },
          { key: 'rab', label: 'Realisasi Anggaran Bidang (RAB)' },
          { key: 'rincian', label: 'Rincian LPJ Kegiatan' },
          { key: 'bukti', label: `Bukti Screenshot & Nota (${kasData?.bukti?.length ?? 0})` },
          { key: 'agenda', label: 'Keuangan Agenda Portal' },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key as 'kas' | 'rab' | 'rincian' | 'bukti' | 'agenda')}
            className={`cursor-pointer rounded-xl px-4 py-2 text-sm font-bold transition ${
              tab === item.key
                ? 'bg-brand-blue text-white'
                : 'border border-edge bg-surface text-fg hover:bg-subtle'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {msg && (
        <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">
          {msg && t(msg)}
        </p>
      )}
      {(error || kasError || err) && (
        <div className="mb-4">
          <ErrorBox>{error || kasError || err}</ErrorBox>
        </div>
      )}

      {tab === 'kas' && (
        <>
          {kasData && (
            <div className="mb-6 flex flex-wrap gap-4">
              <Stat
                label="Total Pemasukan (Debit)"
                value={uang(kasData.ringkasan.totalDebit)}
                note={`${kasData.ringkasan.jumlahTransaksi} transaksi tercatat`}
                color="#14532d"
              />
              <Stat
                label="Total Pengeluaran (Kredit)"
                value={uang(kasData.ringkasan.totalKredit)}
                note="Operasional, reimburse & kegiatan"
                color="#a3162b"
              />
              <Stat
                label="Saldo Kas Terkini"
                value={uang(kasData.ringkasan.saldoKas)}
                note="Debit dikurangi Kredit"
                color="#1e40af"
              />
            </div>
          )}

          <Card>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {(['semua', 'debit', 'kredit'] as const).map((j) => (
                  <button
                    key={j}
                    type="button"
                    onClick={() => setFilterJenis(j)}
                    className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-bold uppercase ${
                      filterJenis === j ? 'bg-brand-blue text-white' : 'bg-subtle text-fg-muted'
                    }`}
                  >
                    {j === 'semua' ? 'Semua' : j === 'debit' ? 'Debit (Masuk)' : 'Kredit (Keluar)'}
                  </button>
                ))}
              </div>
              <input
                type="search"
                value={cariKas}
                onChange={(e) => setCariKas(e.target.value)}
                placeholder="Cari keterangan, bulan, metode..."
                className="w-full rounded-xl border border-edge bg-surface px-3.5 py-2 text-sm text-fg sm:w-72"
              />
            </div>

            {kasLoading ? (
              <p className="text-fg-muted">{t('Memuat...')}</p>
            ) : !kasTampil.length ? (
              <p className="py-4 text-fg-muted">Belum ada catatan transaksi kas.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-edge text-sm">
                  <thead>
                    <tr className="text-left text-xs font-bold uppercase text-fg-muted">
                      <th className="px-3 py-2.5">Tanggal</th>
                      <th className="px-3 py-2.5">Bulan</th>
                      <th className="px-3 py-2.5">Keterangan</th>
                      <th className="px-3 py-2.5">Jenis</th>
                      <th className="px-3 py-2.5">Nominal</th>
                      <th className="px-3 py-2.5">Metode</th>
                      {adalahBendahara && <th className="px-3 py-2.5 text-right">Aksi</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-edge/60">
                    {kasTampil.map((item) => (
                      <tr key={item.id}>
                        <td className="whitespace-nowrap px-3 py-2.5 text-xs text-fg-muted">
                          {fmtTanggal(item.tanggal)}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-xs font-semibold">
                          {item.bulan || '-'}
                        </td>
                        <td className="px-3 py-2.5 font-medium">{item.keterangan}</td>
                        <td className="whitespace-nowrap px-3 py-2.5">
                          <Chip tone={item.jenis === 'debit' ? 'green' : 'red'}>
                            {item.jenis === 'debit' ? 'Debit' : 'Kredit'}
                          </Chip>
                        </td>
                        <td
                          className={`whitespace-nowrap px-3 py-2.5 font-bold ${
                            item.jenis === 'debit' ? 'text-[#14532d]' : 'text-[#a3162b]'
                          }`}
                        >
                          {item.jenis === 'debit' ? '+' : '-'} {uang(item.jumlah)}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-xs uppercase text-fg-muted">
                          {item.metode || '-'}
                        </td>
                        {adalahBendahara && (
                          <td className="whitespace-nowrap px-3 py-2.5 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => bukaUbahKas(item)}
                                className="cursor-pointer rounded border border-edge px-2 py-1 text-xs font-bold"
                              >
                                Edit
                              </button>
                              {hapusKasId === item.id ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => void hapusKas(item.id)}
                                    className="cursor-pointer rounded bg-[#a3162b] px-2 py-1 text-xs font-bold text-white"
                                  >
                                    Ya, hapus
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setHapusKasId(null)}
                                    className="cursor-pointer rounded border border-edge px-2 py-1 text-xs font-bold"
                                  >
                                    Batal
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setHapusKasId(item.id)}
                                  className="cursor-pointer rounded border border-edge px-2 py-1 text-xs font-bold text-[#a3162b]"
                                >
                                  Hapus
                                </button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}

      {tab === 'rab' && (
        <>
          {kasData && (
            <div className="mb-6 flex flex-wrap gap-4">
              <Stat
                label="Total Realisasi Anggaran Bidang"
                value={uang(kasData.rab.totalRab)}
                note={`${kasData.rab.items.length} kegiatan bidang tercatat`}
                color="#1e40af"
              />
            </div>
          )}

          <Card>
            {kasLoading ? (
              <p className="text-fg-muted">{t('Memuat...')}</p>
            ) : !kasData?.rab.items.length ? (
              <p className="py-4 text-fg-muted">Belum ada data realisasi anggaran bidang.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-edge text-sm">
                  <thead>
                    <tr className="text-left text-xs font-bold uppercase text-fg-muted">
                      <th className="px-3 py-2.5">Bidang</th>
                      <th className="px-3 py-2.5">Kegiatan</th>
                      <th className="px-3 py-2.5">Biaya Realisasi</th>
                      <th className="px-3 py-2.5">Periode</th>
                      <th className="px-3 py-2.5">Keterangan</th>
                      {adalahBendahara && <th className="px-3 py-2.5 text-right">Aksi</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-edge/60">
                    {kasData.rab.items.map((r) => (
                      <tr key={r.id}>
                        <td className="whitespace-nowrap px-3 py-2.5">
                          <Chip tone="blue">{r.bidang}</Chip>
                        </td>
                        <td className="px-3 py-2.5 font-semibold">{r.kegiatan}</td>
                        <td className="whitespace-nowrap px-3 py-2.5 font-bold text-[#1e40af]">
                          {uang(r.biaya)}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 text-xs text-fg-muted">
                          {r.periode}
                        </td>
                        <td className="px-3 py-2.5 text-xs text-fg-muted">{r.keterangan || '-'}</td>
                        {adalahBendahara && (
                          <td className="whitespace-nowrap px-3 py-2.5 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => bukaUbahRab(r)}
                                className="cursor-pointer rounded border border-edge px-2 py-1 text-xs font-bold"
                              >
                                Edit
                              </button>
                              {hapusRabId === r.id ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => void hapusRab(r.id)}
                                    className="cursor-pointer rounded bg-[#a3162b] px-2 py-1 text-xs font-bold text-white"
                                  >
                                    Ya, hapus
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setHapusRabId(null)}
                                    className="cursor-pointer rounded border border-edge px-2 py-1 text-xs font-bold"
                                  >
                                    Batal
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setHapusRabId(r.id)}
                                  className="cursor-pointer rounded border border-edge px-2 py-1 text-xs font-bold text-[#a3162b]"
                                >
                                  Hapus
                                </button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}

      {tab === 'rincian' && (
        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {['SEMUA', 'IMPACT', 'SASTECH I', 'SASTECH II', 'LDKO VIII', 'INAUGURASI'].map((keg) => (
                <button
                  key={keg}
                  type="button"
                  onClick={() => setFilterKegiatan(keg)}
                  className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-bold ${
                    filterKegiatan === keg ? 'bg-brand-blue text-white' : 'bg-subtle text-fg-muted'
                  }`}
                >
                  {keg}
                </button>
              ))}
            </div>
            <div className="text-xs font-semibold text-fg-muted">
              {rincianTampil.length} item rincian LPJ 2026/2027
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-edge text-sm">
              <thead>
                <tr className="text-left text-xs font-bold uppercase text-fg-muted">
                  <th className="px-3 py-2.5">Kegiatan</th>
                  <th className="px-3 py-2.5">Divisi</th>
                  <th className="px-3 py-2.5">Uraian</th>
                  <th className="px-3 py-2.5">Vol / Satuan</th>
                  <th className="px-3 py-2.5">Jumlah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-edge/60">
                {rincianTampil.map((r) => (
                  <tr key={r.id}>
                    <td className="whitespace-nowrap px-3 py-2"><Chip tone="blue">{r.kegiatan}</Chip></td>
                    <td className="whitespace-nowrap px-3 py-2 text-xs text-fg-muted">{r.divisi}</td>
                    <td className="px-3 py-2 font-medium">{r.uraian}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-xs text-fg-muted">
                      {[r.volume, r.satuan].filter(Boolean).join(' ') || '-'}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 font-bold text-[#a3162b]">{uang(r.jumlah)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'bukti' && (
        <Card>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-semibold text-fg-muted">
              Lampiran bukti transfer, struk, dan nota pengeluaran LPJ Bendahara Umum 2026/2027 (Halaman 61–99). Klik gambar untuk memperbesar.
            </div>
            <input
              type="search"
              value={cariBukti}
              onChange={(e) => setCariBukti(e.target.value)}
              placeholder="Cari halaman (mis. 62) atau judul..."
              className="w-full rounded-xl border border-edge bg-surface px-3.5 py-2 text-sm text-fg sm:w-72"
            />
          </div>

          {!buktiTampil.length ? (
            <p className="py-4 text-fg-muted">Belum ada bukti screenshot yang cocok.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {buktiTampil.map((b) => (
                <div key={b.id} className="flex flex-col overflow-hidden rounded-xl border border-edge bg-surface">
                  <button
                    type="button"
                    onClick={() => setPreviewBukti(b)}
                    className="group relative aspect-[3/4] w-full cursor-pointer overflow-hidden bg-subtle"
                  >
                    <img
                      src={b.fileUrl}
                      alt={b.judul}
                      loading="lazy"
                      className="h-full w-full object-cover transition group-hover:scale-105"
                    />
                  </button>
                  <div className="flex flex-1 flex-col justify-between gap-2 p-3 text-xs">
                    <div>
                      <div className="font-bold text-fg">{b.judul}</div>
                      {b.keterangan && <div className="mt-0.5 text-fg-muted">{b.keterangan}</div>}
                    </div>
                    {adalahBendahara && (
                      <button
                        type="button"
                        onClick={() => void hapusBukti(b.id)}
                        className="self-end cursor-pointer rounded border border-edge px-2 py-0.5 text-[11px] font-bold text-[#a3162b]"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {tab === 'agenda' && (
        <>
          {data && (
            <div className="mb-6 flex flex-wrap gap-4">
              <Stat label={t('Total pemasukan kegiatan')} value={uang(data.ringkasan.totalPemasukan)} note="Dari peserta berstatus Lunas" color="#14532d" />
              <Stat label={t('Total pengeluaran kegiatan')} value={uang(data.ringkasan.totalPengeluaran)} note="Tercatat oleh Bendahara" color="#a3162b" />
              <Stat label={t('Saldo bersih kegiatan')} value={uang(data.ringkasan.totalSaldo)} note="Pemasukan dikurangi pengeluaran" color="#1e40af" />
            </div>
          )}

          <Card>
            {loading ? (
              <p className="text-fg-muted">{t('Memuat...')}</p>
            ) : !data?.items.length ? (
              <p className="py-4 text-fg-muted">{t('Belum ada agenda kegiatan.')}</p>
            ) : (
              <div className="flex flex-col gap-5">
                {data.items.map((a) => (
                  <div key={a.agendaId} className="rounded-xl border border-edge p-4 text-sm">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-bold">{a.namaAgenda}</h3>
                        <div className="text-xs text-fg-muted">
                          {fmtTanggal(a.tanggal)}{' '}{t('· Biaya tiket:')}{' '}{a.biayaSatuan > 0 ? uang(a.biayaSatuan) : t('Gratis')}{' '}{t('· Peserta lunas:')}{' '}{a.totalLunas}/{a.totalPendaftar}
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
                        <span className="text-fg-muted">{t('Pemasukan otomatis:')}</span>
                        <div className="text-sm font-bold text-[#14532d]">{uang(a.pemasukan)}</div>
                      </div>
                      <div>
                        <span className="text-fg-muted">{t('Total pengeluaran:')}</span>
                        <div className="text-sm font-bold text-[#a3162b]">{uang(a.pengeluaran)}</div>
                      </div>
                      <div>
                        <span className="text-fg-muted">{t('Saldo kegiatan:')}</span>
                        <div className="text-sm font-bold text-fg">{uang(a.saldo)}</div>
                      </div>
                    </div>

                    {a.rincianPengeluaran.length > 0 && (
                      <div className="mt-3">
                        <div className="mb-1.5 text-xs font-bold text-fg-muted uppercase">{t('Rincian Pengeluaran')}</div>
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
                                <span className="font-bold text-[#a3162b]">{uang(p.jumlah)}</span>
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
        </>
      )}

      {bukaAgenda && (
        <Modal title={`${t('Catat Pengeluaran:')} ${bukaAgenda.namaAgenda}`} onClose={() => setBukaAgenda(null)}>
          <form onSubmit={tambahPengeluaran} className="flex flex-col gap-4">
            <Field
              id="kp-ket"
              label={t('Keterangan pengeluaran')}
              placeholder={t('Contoh: Konsumsi peserta & plakat narasumber')}
              value={f.keterangan}
              onChange={(e) => setF({ ...f, keterangan: e.target.value })}
              required
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                id="kp-jml"
                type="number"
                min={1}
                label={t('Jumlah (rupiah)')}
                value={f.jumlah}
                onChange={(e) => setF({ ...f, jumlah: e.target.value })}
                required
              />
              <Field id="kp-tgl" type="date" label={t('Tanggal pengeluaran')} value={f.tanggal} onChange={(e) => setF({ ...f, tanggal: e.target.value })} required />
            </div>
            <Field
              id="kp-bukti"
              type="url"
              label={t('Tautan nota / bukti transaksi (opsional)')}
              placeholder={t('https://drive.google.com/...')}
              value={f.buktiLink}
              onChange={(e) => setF({ ...f, buktiLink: e.target.value })}
            />
            <button type="submit" className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white">
              {t('Simpan pengeluaran')}
            </button>
          </form>
        </Modal>
      )}

      {bukaKas && (
        <Modal title={editKas ? 'Edit Transaksi Kas' : 'Catat Transaksi Kas'} onClose={() => setBukaKas(false)}>
          <form onSubmit={simpanKas} className="flex flex-col gap-4">
            {err && <ErrorBox>{err}</ErrorBox>}
            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                id="kas-jenis"
                label="Jenis Transaksi"
                value={fKas.jenis}
                onChange={(e) => setFKas({ ...fKas, jenis: e.target.value as 'debit' | 'kredit' })}
              >
                <option value="debit">Debit (Pemasukan)</option>
                <option value="kredit">Kredit (Pengeluaran)</option>
              </Select>
              <Field
                id="kas-tgl"
                type="date"
                label="Tanggal"
                value={fKas.tanggal}
                onChange={(e) => setFKas({ ...fKas, tanggal: e.target.value })}
                required
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                id="kas-bulan"
                label="Bulan (Opsional)"
                placeholder="Contoh: DESEMBER"
                value={fKas.bulan}
                onChange={(e) => setFKas({ ...fKas, bulan: e.target.value })}
              />
              <Field
                id="kas-metode"
                label="Metode / Bukti"
                placeholder="Contoh: tf / cash"
                value={fKas.metode}
                onChange={(e) => setFKas({ ...fKas, metode: e.target.value })}
              />
            </div>
            <Field
              id="kas-ket"
              label="Keterangan"
              placeholder="Contoh: Iuran Kas Pengurus / Pembelian Kertas HVS"
              value={fKas.keterangan}
              onChange={(e) => setFKas({ ...fKas, keterangan: e.target.value })}
              required
            />
            <Field
              id="kas-jml"
              type="number"
              min={1}
              label="Nominal (Rp)"
              value={fKas.jumlah}
              onChange={(e) => setFKas({ ...fKas, jumlah: e.target.value })}
              required
            />
            <button type="submit" className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white">
              Simpan Transaksi
            </button>
          </form>
        </Modal>
      )}

      {bukaRab && (
        <Modal title={editRab ? 'Edit Realisasi Anggaran' : 'Tambah Realisasi Anggaran Bidang'} onClose={() => setBukaRab(false)}>
          <form onSubmit={simpanRab} className="flex flex-col gap-4">
            {err && <ErrorBox>{err}</ErrorBox>}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                id="rab-bidang"
                label="Bidang"
                placeholder="Contoh: BIDANG PAO / BIDANG PA"
                value={fRab.bidang}
                onChange={(e) => setFRab({ ...fRab, bidang: e.target.value })}
                required
              />
              <Field
                id="rab-periode"
                label="Periode"
                value={fRab.periode}
                onChange={(e) => setFRab({ ...fRab, periode: e.target.value })}
              />
            </div>
            <Field
              id="rab-keg"
              label="Nama Kegiatan"
              placeholder="Contoh: Rangkaian Perkaderan / Shastech 1"
              value={fRab.kegiatan}
              onChange={(e) => setFRab({ ...fRab, kegiatan: e.target.value })}
              required
            />
            <Field
              id="rab-biaya"
              type="number"
              min={0}
              label="Biaya Realisasi (Rp)"
              value={fRab.biaya}
              onChange={(e) => setFRab({ ...fRab, biaya: e.target.value })}
              required
            />
            <Field
              id="rab-ket"
              label="Keterangan (Opsional)"
              value={fRab.keterangan}
              onChange={(e) => setFRab({ ...fRab, keterangan: e.target.value })}
            />
            <button type="submit" className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white">
              Simpan RAB
            </button>
          </form>
        </Modal>
      )}

      {bukaBukti && (
        <Modal title="Tambah Bukti Screenshot / Nota" onClose={() => setBukaBukti(false)}>
          <form onSubmit={simpanBukti} className="flex flex-col gap-4">
            {err && <ErrorBox>{err}</ErrorBox>}
            <Field
              id="bkt-judul"
              label="Judul Bukti / Keterangan"
              placeholder="Contoh: Nota Pembelian Konsumsi Pleno"
              value={fBukti.judul}
              onChange={(e) => setFBukti({ ...fBukti, judul: e.target.value })}
              required
            />
            <Field
              id="bkt-url"
              label="URL Gambar / Path"
              placeholder="https://... atau /lpj-bendahara-bukti/..."
              value={fBukti.fileUrl}
              onChange={(e) => setFBukti({ ...fBukti, fileUrl: e.target.value })}
              required
            />
            <Field
              id="bkt-ket"
              label="Catatan Tambahan (Opsional)"
              value={fBukti.keterangan}
              onChange={(e) => setFBukti({ ...fBukti, keterangan: e.target.value })}
            />
            <button type="submit" className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white">
              Simpan Bukti
            </button>
          </form>
        </Modal>
      )}

      {previewBukti && (
        <Modal title={previewBukti.judul} onClose={() => setPreviewBukti(null)}>
          <div className="flex flex-col items-center gap-3">
            <img
              src={previewBukti.fileUrl}
              alt={previewBukti.judul}
              className="max-h-[75vh] w-auto rounded-xl border border-edge object-contain"
            />
            {previewBukti.keterangan && (
              <p className="text-xs text-fg-muted">{previewBukti.keterangan}</p>
            )}
          </div>
        </Modal>
      )}
    </>
  )
}
