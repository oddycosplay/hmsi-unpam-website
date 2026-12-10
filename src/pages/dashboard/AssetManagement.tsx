import { useMemo, useState, type FormEvent } from 'react'
import { useBahasa } from '../../lib/bahasa'
import { useAuth } from '../../lib/auth'
import { eAdminUser } from '../../lib/types'
import { api } from '../../lib/api'
import { useApi } from '../../lib/useApi'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { Modal, Select, Textarea } from '../../components/dashboard/forms'

interface AssetBarang {
  id: string
  kodeAset: string
  namaBarang: string
  kategori: 'elektronik' | 'perlengkapan' | 'atribut' | 'dokumen' | 'lainnya'
  jumlahTotal: number
  jumlahTersedia: number
  kondisi: 'baik' | 'rusak_ringan' | 'rusak_berat' | 'hilang'
  lokasi: string
  keterangan: string
  pembuatNama: string
  createdAt: string
  updatedAt: string
}

interface AssetMutasi {
  id: string
  asetId: string
  namaBarang: string
  kodeAset: string
  jenis: 'masuk' | 'keluar' | 'pinjam'
  jumlah: number
  tanggal: string
  pihak: string
  bidangPeminjam: string
  tanggalKembaliRencana?: string
  tanggalKembaliAktual?: string
  status: 'dipinjam' | 'dikembalikan' | 'selesai'
  catatan: string
  pencatatNama: string
  createdAt: string
}

const kategoriLabel: Record<AssetBarang['kategori'], string> = {
  elektronik: 'Elektronik & Audio',
  perlengkapan: 'Perlengkapan Sekretariat',
  atribut: 'Atribut & Bendera',
  dokumen: 'Arsip & Dokumen Fisik',
  lainnya: 'Lainnya',
}

const kondisiLabel: Record<AssetBarang['kondisi'], string> = {
  baik: 'Baik',
  rusak_ringan: 'Rusak ringan',
  rusak_berat: 'Rusak berat',
  hilang: 'Hilang',
}

const kondisiTone: Record<AssetBarang['kondisi'], 'green' | 'blue' | 'red' | 'gray'> = {
  baik: 'green',
  rusak_ringan: 'blue',
  rusak_berat: 'red',
  hilang: 'red',
}

const hariIni = () => new Date().toISOString().slice(0, 10)

export default function AsetMedia() {
  const { t } = useBahasa()
  const { user } = useAuth()
  const { data: daftarBarang, loading, error, reload: reloadBarang } = useApi<AssetBarang[]>('/kelola/aset/barang')
  const { data: daftarMutasi, reload: reloadMutasi } = useApi<AssetMutasi[]>('/kelola/aset/mutasi')

  const [tab, setTab] = useState<'barang' | 'mutasi' | 'pinjam'>('barang')
  const [cari, setCari] = useState('')
  const [filterKategori, setFilterKategori] = useState<'semua' | AssetBarang['kategori']>('semua')

  const [bukaBarang, setBukaBarang] = useState(false)
  const [editBarang, setEditBarang] = useState<AssetBarang | null>(null)
  const [bukaMutasi, setBukaMutasi] = useState<'masuk' | 'keluar' | 'pinjam' | null>(null)
  const [kembalikanItem, setKembalikanItem] = useState<AssetMutasi | null>(null)
  const [hapusId, setHapusId] = useState<string | null>(null)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  const [fBarang, setFBarang] = useState({
    kodeAset: '',
    namaBarang: '',
    kategori: 'perlengkapan' as AssetBarang['kategori'],
    jumlahTotal: 1,
    kondisi: 'baik' as AssetBarang['kondisi'],
    lokasi: 'Sekretariat HMSI',
    keterangan: '',
  })

  const [fMutasi, setFMutasi] = useState({
    asetId: '',
    jumlah: 1,
    tanggal: hariIni(),
    pihak: '',
    bidangPeminjam: '',
    tanggalKembaliRencana: '',
    catatan: '',
  })

  const [fKembali, setFKembali] = useState({
    tanggalKembaliAktual: hariIni(),
    catatan: '',
  })

  const bolehKelola = Boolean(user && (eAdminUser(user.role) || (user.role === 'pengurus' && user.jabatan === 'sekum')))

  const ringkasan = useMemo(() => {
    const list = daftarBarang ?? []
    const totalJenis = list.length
    const totalUnit = list.reduce((s, b) => s + b.jumlahTotal, 0)
    const totalTersedia = list.reduce((s, b) => s + b.jumlahTersedia, 0)
    const totalDipinjam = Math.max(0, totalUnit - totalTersedia)
    return { totalJenis, totalUnit, totalTersedia, totalDipinjam }
  }, [daftarBarang])

  const barangTersaring = useMemo(() => {
    const q = cari.trim().toLowerCase()
    return (daftarBarang ?? []).filter((b) => {
      if (filterKategori !== 'semua' && b.kategori !== filterKategori) return false
      if (!q) return true
      return (
        b.namaBarang.toLowerCase().includes(q) ||
        b.kodeAset.toLowerCase().includes(q) ||
        b.lokasi.toLowerCase().includes(q)
      )
    })
  }, [daftarBarang, cari, filterKategori])

  const mutasiMasukKeluar = useMemo(
    () => (daftarMutasi ?? []).filter((m) => m.jenis === 'masuk' || m.jenis === 'keluar'),
    [daftarMutasi],
  )

  const daftarPeminjaman = useMemo(
    () => (daftarMutasi ?? []).filter((m) => m.jenis === 'pinjam'),
    [daftarMutasi],
  )

  function reloadAll() {
    reloadBarang()
    reloadMutasi()
  }

  function bukaTambahBarang() {
    setErr('')
    setEditBarang(null)
    setFBarang({
      kodeAset: '',
      namaBarang: '',
      kategori: 'perlengkapan',
      jumlahTotal: 1,
      kondisi: 'baik',
      lokasi: 'Sekretariat HMSI',
      keterangan: '',
    })
    setBukaBarang(true)
  }

  function bukaEditBarang(b: AssetBarang) {
    setErr('')
    setEditBarang(b)
    setFBarang({
      kodeAset: b.kodeAset,
      namaBarang: b.namaBarang,
      kategori: b.kategori,
      jumlahTotal: b.jumlahTotal,
      kondisi: b.kondisi,
      lokasi: b.lokasi,
      keterangan: b.keterangan,
    })
    setBukaBarang(true)
  }

  function bukaFormMutasi(jenis: 'masuk' | 'keluar' | 'pinjam', asetIdDefault = '') {
    setErr('')
    const firstId = asetIdDefault || daftarBarang?.[0]?.id || ''
    setFMutasi({
      asetId: firstId,
      jumlah: 1,
      tanggal: hariIni(),
      pihak: '',
      bidangPeminjam: '',
      tanggalKembaliRencana: '',
      catatan: '',
    })
    setBukaMutasi(jenis)
  }

  async function simpanBarang(e: FormEvent) {
    e.preventDefault()
    setErr('')
    if (editBarang) {
      const r = await api(`/kelola/aset/barang/${editBarang.id}`, {
        method: 'PATCH',
        body: {
          kodeAset: fBarang.kodeAset,
          namaBarang: fBarang.namaBarang,
          kategori: fBarang.kategori,
          kondisi: fBarang.kondisi,
          lokasi: fBarang.lokasi,
          keterangan: fBarang.keterangan,
        },
      })
      if (!r.ok) return setErr(r.data.error ?? t('Gagal memperbarui asset barang.'))
      setMsg(t('Data asset barang diperbarui.'))
    } else {
      const r = await api('/kelola/aset/barang', { method: 'POST', body: fBarang })
      if (!r.ok) return setErr(r.data.error ?? t('Gagal menambahkan asset barang.'))
      setMsg(t('Asset barang HMSI berhasil ditambahkan.'))
    }
    setBukaBarang(false)
    reloadAll()
  }

  async function hapusBarang(id: string) {
    setHapusId(null)
    setErr('')
    const r = await api(`/kelola/aset/barang/${id}`, { method: 'DELETE' })
    if (!r.ok) return setErr(r.data.error ?? t('Gagal menghapus asset barang.'))
    setMsg(t('Asset barang dihapus.'))
    reloadAll()
  }

  async function simpanMutasi(e: FormEvent) {
    e.preventDefault()
    if (!bukaMutasi) return
    setErr('')
    const r = await api('/kelola/aset/mutasi', {
      method: 'POST',
      body: {
        asetId: fMutasi.asetId,
        jenis: bukaMutasi,
        jumlah: Number(fMutasi.jumlah),
        tanggal: fMutasi.tanggal,
        pihak: fMutasi.pihak,
        bidangPeminjam: fMutasi.bidangPeminjam,
        tanggalKembaliRencana: fMutasi.tanggalKembaliRencana,
        catatan: fMutasi.catatan,
      },
    })
    if (!r.ok) return setErr(r.data.error ?? t('Gagal menyimpan catatan mutasi asset.'))
    setMsg(
      bukaMutasi === 'masuk'
        ? t('Barang masuk berhasil dicatat dan stok bertambah.')
        : bukaMutasi === 'keluar'
          ? t('Barang keluar berhasil dicatat dan stok diperbarui.')
          : t('Peminjaman asset HMSI berhasil dicatat.'),
    )
    setBukaMutasi(null)
    reloadAll()
  }

  async function konfirmasiKembali(e: FormEvent) {
    e.preventDefault()
    if (!kembalikanItem) return
    setErr('')
    const r = await api(`/kelola/aset/mutasi/${kembalikanItem.id}/kembalikan`, {
      method: 'PATCH',
      body: fKembali,
    })
    if (!r.ok) return setErr(r.data.error ?? t('Gagal memproses pengembalian asset.'))
    setKembalikanItem(null)
    setMsg(t('Asset telah ditandai dikembalikan dan stok tersedia bertambah.'))
    reloadAll()
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle
          title={t('Management Asset HMSI dan peminjaman Asset HMSI')}
          text={t('Kelola daftar asset barang yang dimiliki HMSI, catat barang masuk dan barang keluar, serta pantau peminjaman asset HMSI.')}
        />
        {bolehKelola && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={bukaTambahBarang}
              className="min-h-11 cursor-pointer rounded-xl bg-brand-blue px-4 text-sm font-bold text-white"
            >
              {t('+ Tambah asset barang')}
            </button>
            <button
              type="button"
              onClick={() => bukaFormMutasi('masuk')}
              disabled={!daftarBarang?.length}
              className="min-h-11 cursor-pointer rounded-xl border border-edge bg-surface px-4 text-sm font-bold text-[#116b40] disabled:opacity-50"
            >
              {t('+ Barang masuk')}
            </button>
            <button
              type="button"
              onClick={() => bukaFormMutasi('keluar')}
              disabled={!daftarBarang?.length}
              className="min-h-11 cursor-pointer rounded-xl border border-edge bg-surface px-4 text-sm font-bold text-[#a3162b] disabled:opacity-50"
            >
              {t('- Barang keluar')}
            </button>
            <button
              type="button"
              onClick={() => bukaFormMutasi('pinjam')}
              disabled={!daftarBarang?.length}
              className="min-h-11 cursor-pointer rounded-xl border-2 border-brand-blue bg-surface px-4 text-sm font-bold text-brand-blue disabled:opacity-50"
            >
              {t('+ Peminjaman asset')}
            </button>
          </div>
        )}
      </div>

      {msg && (
        <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">
          {msg}
        </p>
      )}
      {(error || err) && (
        <div className="mb-4">
          <ErrorBox>{error || err}</ErrorBox>
        </div>
      )}

      {/* Ringkasan KPI Asset */}
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs font-semibold text-fg-muted">{t('Jenis asset dimiliki')}</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-fg">{ringkasan.totalJenis}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-semibold text-fg-muted">{t('Total unit asset')}</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-fg">{ringkasan.totalUnit}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-semibold text-fg-muted">{t('Unit tersedia')}</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-[#116b40]">{ringkasan.totalTersedia}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-semibold text-fg-muted">{t('Sedang dipinjam')}</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-brand-blue">{ringkasan.totalDipinjam}</p>
        </Card>
      </div>

      {/* Tab Navigasi */}
      <div className="mb-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('barang')}
          className={`min-h-10 cursor-pointer rounded-xl px-4 text-sm font-bold ${
            tab === 'barang' ? 'bg-brand-blue text-white' : 'border border-edge bg-surface text-fg'
          }`}
        >
          {t('Daftar Asset Barang')} ({daftarBarang?.length ?? 0})
        </button>
        <button
          type="button"
          onClick={() => setTab('mutasi')}
          className={`min-h-10 cursor-pointer rounded-xl px-4 text-sm font-bold ${
            tab === 'mutasi' ? 'bg-brand-blue text-white' : 'border border-edge bg-surface text-fg'
          }`}
        >
          {t('Barang Masuk & Keluar')} ({mutasiMasukKeluar.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('pinjam')}
          className={`min-h-10 cursor-pointer rounded-xl px-4 text-sm font-bold ${
            tab === 'pinjam' ? 'bg-brand-blue text-white' : 'border border-edge bg-surface text-fg'
          }`}
        >
          {t('Peminjaman Asset HMSI')} ({daftarPeminjaman.filter((p) => p.status === 'dipinjam').length} {t('aktif')})
        </button>
      </div>

      {tab === 'barang' && (
        <Card className="p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-fg">{t('Inventaris Asset Barang HMSI')}</h2>
            <div className="flex flex-wrap gap-2">
              <input
                type="search"
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder={t('Cari nama barang, kode, lokasi...')}
                className="min-h-10 rounded-xl border border-edge bg-surface px-3 text-sm text-fg"
              />
              <select
                value={filterKategori}
                onChange={(e) => setFilterKategori(e.target.value as typeof filterKategori)}
                className="min-h-10 rounded-xl border border-edge bg-surface px-3 text-sm text-fg"
              >
                <option value="semua">{t('Semua kategori')}</option>
                {(Object.keys(kategoriLabel) as AssetBarang['kategori'][]).map((k) => (
                  <option key={k} value={k}>
                    {t(kategoriLabel[k])}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <p className="text-sm text-fg-muted">{t('Memuat daftar asset barang...')}</p>
          ) : !barangTersaring.length ? (
            <p className="text-sm text-fg-muted">{t('Belum ada asset barang HMSI yang didata.')}</p>
          ) : (
            <div className="flex flex-col gap-3">
              {barangTersaring.map((b) => (
                <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-edge p-4">
                  <div className="min-w-[240px] flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {b.kodeAset && <Chip tone="gray">{b.kodeAset}</Chip>}
                      <Chip tone="blue">{t(kategoriLabel[b.kategori])}</Chip>
                      <Chip tone={kondisiTone[b.kondisi]}>{t(kondisiLabel[b.kondisi])}</Chip>
                    </div>
                    <h3 className="mt-1.5 text-sm font-bold text-fg">{b.namaBarang}</h3>
                    <p className="mt-0.5 text-xs text-fg-muted">
                      {t('Tersedia')}: <strong className="text-fg">{b.jumlahTersedia}</strong> / {b.jumlahTotal} {t('unit')}
                      {b.lokasi ? ` · ${t('Lokasi')}: ${b.lokasi}` : ''}
                    </p>
                    {b.keterangan && <p className="mt-1 text-xs text-fg-muted">{b.keterangan}</p>}
                  </div>
                  {bolehKelola && (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => bukaFormMutasi('masuk', b.id)}
                        className="min-h-9 cursor-pointer rounded-lg border border-edge bg-surface px-2.5 text-xs font-bold text-[#116b40]"
                      >
                        {t('+ Masuk')}
                      </button>
                      <button
                        type="button"
                        onClick={() => bukaFormMutasi('keluar', b.id)}
                        className="min-h-9 cursor-pointer rounded-lg border border-edge bg-surface px-2.5 text-xs font-bold text-[#a3162b]"
                      >
                        {t('- Keluar')}
                      </button>
                      <button
                        type="button"
                        onClick={() => bukaFormMutasi('pinjam', b.id)}
                        className="min-h-9 cursor-pointer rounded-lg border border-edge bg-surface px-2.5 text-xs font-bold text-brand-blue"
                      >
                        {t('Pinjam')}
                      </button>
                      <button
                        type="button"
                        onClick={() => bukaEditBarang(b)}
                        className="min-h-9 cursor-pointer rounded-lg border border-edge bg-surface px-2.5 text-xs font-semibold text-fg"
                      >
                        {t('Edit')}
                      </button>
                      {hapusId === b.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => hapusBarang(b.id)}
                            className="min-h-9 cursor-pointer rounded-lg bg-[#a3162b] px-2.5 text-xs font-bold text-white"
                          >
                            {t('Hapus')}
                          </button>
                          <button
                            type="button"
                            onClick={() => setHapusId(null)}
                            className="min-h-9 cursor-pointer rounded-lg border border-edge px-2 text-xs text-fg"
                          >
                            {t('Batal')}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setHapusId(b.id)}
                          className="min-h-9 cursor-pointer rounded-lg border border-edge px-2.5 text-xs font-semibold text-[#a3162b]"
                        >
                          {t('Hapus')}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {tab === 'mutasi' && (
        <Card className="p-5">
          <h2 className="mb-3 text-base font-bold text-fg">{t('Riwayat Barang Masuk & Barang Keluar')}</h2>
          {!mutasiMasukKeluar.length ? (
            <p className="text-sm text-fg-muted">{t('Belum ada catatan barang masuk maupun barang keluar.')}</p>
          ) : (
            <div className="flex flex-col gap-3">
              {mutasiMasukKeluar.map((m) => (
                <div key={m.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-edge p-3.5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Chip tone={m.jenis === 'masuk' ? 'green' : 'red'}>
                        {m.jenis === 'masuk' ? t('Barang Masuk') : t('Barang Keluar')}
                      </Chip>
                      <span className="text-xs font-semibold text-fg-muted">{m.tanggal}</span>
                    </div>
                    <h3 className="mt-1 text-sm font-bold text-fg">
                      {m.namaBarang} — {m.jumlah} {t('unit')}
                    </h3>
                    <p className="text-xs text-fg-muted">
                      {m.pihak ? `${m.jenis === 'masuk' ? t('Sumber') : t('Penerima')}: ${m.pihak} · ` : ''}
                      {t('Dicatat oleh')}: {m.pencatatNama}
                    </p>
                    {m.catatan && <p className="mt-0.5 text-xs text-fg-muted">{m.catatan}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {tab === 'pinjam' && (
        <Card className="p-5">
          <h2 className="mb-3 text-base font-bold text-fg">{t('Daftar Peminjaman Asset HMSI')}</h2>
          {!daftarPeminjaman.length ? (
            <p className="text-sm text-fg-muted">{t('Belum ada riwayat peminjaman asset HMSI.')}</p>
          ) : (
            <div className="flex flex-col gap-3">
              {daftarPeminjaman.map((p) => (
                <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-edge p-4">
                  <div className="min-w-[240px] flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Chip tone={p.status === 'dipinjam' ? 'blue' : 'green'}>
                        {p.status === 'dipinjam' ? t('Sedang dipinjam') : t('Dikembalikan')}
                      </Chip>
                      <span className="text-xs text-fg-muted">{t('Tgl pinjam')}: {p.tanggal}</span>
                      {p.tanggalKembaliRencana && (
                        <span className="text-xs text-fg-muted">· {t('Rencana kembali')}: {p.tanggalKembaliRencana}</span>
                      )}
                      {p.tanggalKembaliAktual && (
                        <span className="text-xs font-semibold text-[#116b40]">· {t('Dikembalikan')}: {p.tanggalKembaliAktual}</span>
                      )}
                    </div>
                    <h3 className="mt-1 text-sm font-bold text-fg">
                      {p.namaBarang} ({p.jumlah} {t('unit')})
                    </h3>
                    <p className="text-xs text-fg-muted">
                      {t('Peminjam')}: {p.pihak}
                      {p.bidangPeminjam ? ` (${p.bidangPeminjam})` : ''} · {t('Dicatat oleh')}: {p.pencatatNama}
                    </p>
                    {p.catatan && <p className="mt-0.5 text-xs text-fg-muted">{p.catatan}</p>}
                  </div>
                  {bolehKelola && p.status === 'dipinjam' && (
                    <button
                      type="button"
                      onClick={() => {
                        setErr('')
                        setFKembali({ tanggalKembaliAktual: hariIni(), catatan: '' })
                        setKembalikanItem(p)
                      }}
                      className="min-h-9 cursor-pointer rounded-lg border border-edge bg-surface px-3.5 text-xs font-bold text-[#116b40]"
                    >
                      {t('Tandai dikembalikan')}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {bukaBarang && (
        <Modal title={editBarang ? t('Edit Asset Barang HMSI') : t('Tambah Asset Barang HMSI')} onClose={() => setBukaBarang(false)}>
          <form onSubmit={simpanBarang} className="flex flex-col gap-4">
            <Field
              id="ab-kode"
              label={t('Kode asset (opsional)')}
              placeholder="HMSI-INV-001"
              value={fBarang.kodeAset}
              onChange={(e) => setFBarang({ ...fBarang, kodeAset: e.target.value })}
            />
            <Field
              id="ab-nama"
              label={t('Nama barang')}
              placeholder={t('Contoh: Proyektor Epson EB-X500')}
              value={fBarang.namaBarang}
              onChange={(e) => setFBarang({ ...fBarang, namaBarang: e.target.value })}
              required
            />
            <Select
              id="ab-kat"
              label={t('Kategori barang')}
              value={fBarang.kategori}
              onChange={(e) => setFBarang({ ...fBarang, kategori: e.target.value as AssetBarang['kategori'] })}
            >
              {(Object.keys(kategoriLabel) as AssetBarang['kategori'][]).map((k) => (
                <option key={k} value={k}>
                  {t(kategoriLabel[k])}
                </option>
              ))}
            </Select>
            {!editBarang && (
              <Field
                id="ab-jml"
                type="number"
                min={0}
                label={t('Jumlah awal dimiliki')}
                value={String(fBarang.jumlahTotal)}
                onChange={(e) => setFBarang({ ...fBarang, jumlahTotal: Math.max(0, Number(e.target.value) || 0) })}
                required
              />
            )}
            <Select
              id="ab-kondisi"
              label={t('Kondisi barang')}
              value={fBarang.kondisi}
              onChange={(e) => setFBarang({ ...fBarang, kondisi: e.target.value as AssetBarang['kondisi'] })}
            >
              {(Object.keys(kondisiLabel) as AssetBarang['kondisi'][]).map((k) => (
                <option key={k} value={k}>
                  {t(kondisiLabel[k])}
                </option>
              ))}
            </Select>
            <Field
              id="ab-lokasi"
              label={t('Lokasi penyimpanan')}
              placeholder={t('Sekretariat HMSI')}
              value={fBarang.lokasi}
              onChange={(e) => setFBarang({ ...fBarang, lokasi: e.target.value })}
            />
            <Textarea
              id="ab-ket"
              label={t('Keterangan (opsional)')}
              rows={2}
              value={fBarang.keterangan}
              onChange={(e) => setFBarang({ ...fBarang, keterangan: e.target.value })}
            />
            <button type="submit" className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white">
              {editBarang ? t('Simpan perubahan') : t('Simpan asset barang')}
            </button>
          </form>
        </Modal>
      )}

      {bukaMutasi && (
        <Modal
          title={
            bukaMutasi === 'masuk'
              ? t('Catat Barang Masuk')
              : bukaMutasi === 'keluar'
                ? t('Catat Barang Keluar')
                : t('Catat Peminjaman Asset HMSI')
          }
          onClose={() => setBukaMutasi(null)}
        >
          <form onSubmit={simpanMutasi} className="flex flex-col gap-4">
            <Select
              id="mt-aset"
              label={t('Pilih asset barang')}
              value={fMutasi.asetId}
              onChange={(e) => setFMutasi({ ...fMutasi, asetId: e.target.value })}
              required
            >
              {(daftarBarang ?? []).map((b) => (
                <option key={b.id} value={b.id}>
                  {b.namaBarang} ({t('Tersedia')}: {b.jumlahTersedia})
                </option>
              ))}
            </Select>
            <Field
              id="mt-jml"
              type="number"
              min={1}
              label={t('Jumlah unit')}
              value={String(fMutasi.jumlah)}
              onChange={(e) => setFMutasi({ ...fMutasi, jumlah: Math.max(1, Number(e.target.value) || 1) })}
              required
            />
            <Field
              id="mt-tgl"
              type="date"
              label={bukaMutasi === 'pinjam' ? t('Tanggal pinjam') : t('Tanggal')}
              value={fMutasi.tanggal}
              onChange={(e) => setFMutasi({ ...fMutasi, tanggal: e.target.value })}
              required
            />
            <Field
              id="mt-pihak"
              label={
                bukaMutasi === 'masuk'
                  ? t('Sumber barang masuk (pembelian/hibah/dll)')
                  : bukaMutasi === 'keluar'
                    ? t('Penerima / alasan barang keluar')
                    : t('Nama peminjam')
              }
              value={fMutasi.pihak}
              onChange={(e) => setFMutasi({ ...fMutasi, pihak: e.target.value })}
              required={bukaMutasi === 'pinjam'}
            />
            {bukaMutasi === 'pinjam' && (
              <>
                <Field
                  id="mt-bidang"
                  label={t('Bidang / instansi peminjam (opsional)')}
                  placeholder={t('Contoh: HUMINKOM / Panitia Makrab')}
                  value={fMutasi.bidangPeminjam}
                  onChange={(e) => setFMutasi({ ...fMutasi, bidangPeminjam: e.target.value })}
                />
                <Field
                  id="mt-rencana"
                  type="date"
                  label={t('Rencana tanggal kembali (opsional)')}
                  value={fMutasi.tanggalKembaliRencana}
                  onChange={(e) => setFMutasi({ ...fMutasi, tanggalKembaliRencana: e.target.value })}
                />
              </>
            )}
            <Textarea
              id="mt-cat"
              label={t('Catatan (opsional)')}
              rows={2}
              value={fMutasi.catatan}
              onChange={(e) => setFMutasi({ ...fMutasi, catatan: e.target.value })}
            />
            <button type="submit" className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white">
              {bukaMutasi === 'masuk'
                ? t('Simpan barang masuk')
                : bukaMutasi === 'keluar'
                  ? t('Simpan barang keluar')
                  : t('Simpan peminjaman')}
            </button>
          </form>
        </Modal>
      )}

      {kembalikanItem && (
        <Modal title={`${t('Pengembalian Asset:')} ${kembalikanItem.namaBarang}`} onClose={() => setKembalikanItem(null)}>
          <form onSubmit={konfirmasiKembali} className="flex flex-col gap-4">
            <Field
              id="kb-tgl"
              type="date"
              label={t('Tanggal dikembalikan')}
              value={fKembali.tanggalKembaliAktual}
              onChange={(e) => setFKembali({ ...fKembali, tanggalKembaliAktual: e.target.value })}
              required
            />
            <Textarea
              id="kb-cat"
              label={t('Catatan kondisi saat kembali (opsional)')}
              rows={2}
              value={fKembali.catatan}
              onChange={(e) => setFKembali({ ...fKembali, catatan: e.target.value })}
            />
            <button type="submit" className="min-h-12 cursor-pointer rounded-xl bg-[#116b40] px-5 font-bold text-white">
              {t('Konfirmasi asset dikembalikan')}
            </button>
          </form>
        </Modal>
      )}
    </>
  )
}
