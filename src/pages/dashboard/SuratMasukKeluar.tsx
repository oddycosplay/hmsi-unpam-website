import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../lib/api'
import { useApi } from '../../lib/useApi'
import { useAuth } from '../../lib/auth'
import { eAdminUser } from '../../lib/types'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { Modal, Select, Textarea } from '../../components/dashboard/forms'

type JenisSurat = 'Surat Masuk' | 'Surat Keluar' | 'Surat Internal' | 'Laporan' | 'Lain-lain'

interface SuratItem {
  id: number
  title: string
  slug: string
  perihal: string
  nomorSurat: string
  type: JenisSurat
  pihak: string
  file: string
  createdAt: string
  updatedAt: string
}

interface SuratResponse {
  items: SuratItem[]
  ringkasan: {
    total: number
    suratMasuk: number
    suratKeluar: number
    suratInternal: number
    lainnya: number
  }
}

const JENIS_OPSI: JenisSurat[] = ['Surat Masuk', 'Surat Keluar', 'Surat Internal', 'Laporan', 'Lain-lain']

const jenisTone: Record<JenisSurat, 'blue' | 'green' | 'gray'> = {
  'Surat Masuk': 'blue',
  'Surat Keluar': 'green',
  'Surat Internal': 'gray',
  Laporan: 'gray',
  'Lain-lain': 'gray',
}

const PER_HALAMAN = 30

export default function SuratMasukKeluar() {
  const { user } = useAuth()
  const bolehEdit = Boolean(user && (eAdminUser(user.role) || (user.role === 'pengurus' && user.jabatan === 'sekum')))

  const [filterJenis, setFilterJenis] = useState<'Semua' | JenisSurat>('Semua')
  const [cari, setCari] = useState('')
  const [halaman, setHalaman] = useState(1)

  const { data, loading, error, reload } = useApi<SuratResponse>('/kelola/surat')

  const [bukaModal, setBukaModal] = useState(false)
  const [editItem, setEditItem] = useState<SuratItem | null>(null)
  const [hapusId, setHapusId] = useState<number | null>(null)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  const [form, setForm] = useState({
    type: 'Surat Keluar' as JenisSurat,
    nomorSurat: '',
    perihal: '',
    pihak: '',
    file: '',
  })

  const filtered = useMemo(() => {
    const items = data?.items ?? []
    const q = cari.trim().toLowerCase()
    return items.filter((item) => {
      if (filterJenis !== 'Semua' && item.type !== filterJenis) return false
      if (!q) return true
      return (
        item.nomorSurat.toLowerCase().includes(q) ||
        item.perihal.toLowerCase().includes(q) ||
        item.pihak.toLowerCase().includes(q)
      )
    })
  }, [data, filterJenis, cari])

  const totalHalaman = Math.max(1, Math.ceil(filtered.length / PER_HALAMAN))
  const halamanAktif = Math.min(halaman, totalHalaman)
  const tampil = useMemo(() => {
    const start = (halamanAktif - 1) * PER_HALAMAN
    return filtered.slice(start, start + PER_HALAMAN)
  }, [filtered, halamanAktif])

  function bukaTambah(defaultJenis: JenisSurat = 'Surat Keluar') {
    setEditItem(null)
    setForm({ type: defaultJenis, nomorSurat: '', perihal: '', pihak: '', file: '' })
    setErr('')
    setBukaModal(true)
  }

  function bukaUbah(item: SuratItem) {
    setEditItem(item)
    setForm({
      type: item.type,
      nomorSurat: item.nomorSurat,
      perihal: item.perihal,
      pihak: item.pihak,
      file: item.file,
    })
    setErr('')
    setBukaModal(true)
  }

  async function simpan(e: FormEvent) {
    e.preventDefault()
    setErr('')
    setMsg('')
    try {
      if (editItem) {
        await api(`/kelola/surat/${editItem.id}`, { method: 'PATCH', body: form })
        setMsg('Data surat berhasil diperbarui.')
      } else {
        await api('/kelola/surat', { method: 'POST', body: form })
        setMsg('Surat baru berhasil dicatat ke buku arsip.')
      }
      setBukaModal(false)
      reload()
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : 'Gagal menyimpan data surat.')
    }
  }

  async function konfirmasiHapus() {
    if (hapusId === null) return
    setErr('')
    setMsg('')
    try {
      await api(`/kelola/surat/${hapusId}`, { method: 'DELETE' })
      setHapusId(null)
      setMsg('Data surat berhasil dihapus.')
      reload()
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : 'Gagal menghapus data surat.')
    }
  }

  const ringkasan = data?.ringkasan ?? { total: 0, suratMasuk: 0, suratKeluar: 0, suratInternal: 0, lainnya: 0 }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle
          title="Management Surat Masuk & Surat Keluar"
          text="Pencatatan nomor surat, perihal, pengirim/penerima, serta arsip LPJ Sekretaris Umum HMSI."
        />
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/dashboard/pengurus/arsip-dokumen"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Lihat Aturan Penomoran
          </Link>
          {bolehEdit && (
            <button
              type="button"
              onClick={() => bukaTambah(filterJenis === 'Surat Masuk' ? 'Surat Masuk' : 'Surat Keluar')}
              className="rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
            >
              + Catat Surat
            </button>
          )}
        </div>
      </div>

      {msg && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900/40 dark:bg-emerald-950/30 dark:text-emerald-200">{msg}</div>}
      {error && <ErrorBox>{error}</ErrorBox>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Arsip Surat</div>
          <div className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">{ringkasan.total}</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Surat Masuk</div>
          <div className="mt-1 text-2xl font-bold text-blue-700 dark:text-blue-400">{ringkasan.suratMasuk}</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Surat Keluar</div>
          <div className="mt-1 text-2xl font-bold text-emerald-700 dark:text-emerald-400">{ringkasan.suratKeluar}</div>
        </Card>
        <Card className="p-4">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Internal & Lainnya</div>
          <div className="mt-1 text-2xl font-bold text-slate-800 dark:text-slate-200">
            {ringkasan.suratInternal + ringkasan.lainnya}
          </div>
        </Card>
      </div>

      <Card className="p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(['Semua', ...JENIS_OPSI] as const).map((jenis) => {
              const aktif = filterJenis === jenis
              return (
                <button
                  key={jenis}
                  type="button"
                  onClick={() => {
                    setFilterJenis(jenis)
                    setHalaman(1)
                  }}
                  className={`rounded-xl px-3.5 py-1.5 text-sm font-medium transition ${
                    aktif
                      ? 'bg-blue-700 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {jenis}
                </button>
              )
            })}
          </div>
          <input
            type="search"
            value={cari}
            onChange={(e) => {
              setCari(e.target.value)
              setHalaman(1)
            }}
            placeholder="Cari no. surat, perihal, atau pengirim/penerima..."
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-blue-600 sm:w-80 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-800">
            <thead>
              <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                <th className="px-3 py-2.5">Jenis</th>
                <th className="px-3 py-2.5">Nomor Surat</th>
                <th className="px-3 py-2.5">Perihal / Surat</th>
                <th className="px-3 py-2.5">Pengirim / Penerima</th>
                <th className="px-3 py-2.5">Sumber / Berkas</th>
                {bolehEdit && <th className="px-3 py-2.5 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {loading && (
                <tr>
                  <td colSpan={bolehEdit ? 6 : 5} className="px-3 py-8 text-center text-slate-500">
                    Memuat data surat...
                  </td>
                </tr>
              )}
              {!loading && tampil.length === 0 && (
                <tr>
                  <td colSpan={bolehEdit ? 6 : 5} className="px-3 py-8 text-center text-slate-500">
                    Belum ada data surat yang sesuai filter.
                  </td>
                </tr>
              )}
              {!loading &&
                tampil.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="whitespace-nowrap px-3 py-2.5">
                      <Chip tone={jenisTone[item.type]}>{item.type}</Chip>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-xs text-slate-800 dark:text-slate-200">
                      {item.nomorSurat || '-'}
                    </td>
                    <td className="px-3 py-2.5 font-medium text-slate-900 dark:text-white">
                      {item.perihal || item.title}
                    </td>
                    <td className="px-3 py-2.5 text-slate-700 dark:text-slate-300">
                      {item.pihak || '-'}
                    </td>
                    <td className="px-3 py-2.5 text-xs text-slate-500 dark:text-slate-400">
                      {item.file && (item.file.startsWith('http://') || item.file.startsWith('https://')) ? (
                        <a
                          href={item.file}
                          target="_blank"
                          rel="noreferrer"
                          className="font-medium text-blue-700 hover:underline dark:text-blue-400"
                        >
                          Buka berkas
                        </a>
                      ) : (
                        item.file || '-'
                      )}
                    </td>
                    {bolehEdit && (
                      <td className="whitespace-nowrap px-3 py-2.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => bukaUbah(item)}
                            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setHapusId(item.id)}
                            className="rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-900/40 dark:text-rose-300 dark:hover:bg-rose-950/40"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <div>
            Menampilkan {filtered.length === 0 ? 0 : (halamanAktif - 1) * PER_HALAMAN + 1}–
            {Math.min(halamanAktif * PER_HALAMAN, filtered.length)} dari {filtered.length} surat
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={halamanAktif <= 1}
              onClick={() => setHalaman((h) => Math.max(1, h - 1))}
              className="rounded-lg border border-slate-200 px-3 py-1 disabled:opacity-40 dark:border-slate-700"
            >
              Sebelumnya
            </button>
            <span>
              Halaman {halamanAktif} / {totalHalaman}
            </span>
            <button
              type="button"
              disabled={halamanAktif >= totalHalaman}
              onClick={() => setHalaman((h) => Math.min(totalHalaman, h + 1))}
              className="rounded-lg border border-slate-200 px-3 py-1 disabled:opacity-40 dark:border-slate-700"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </Card>

      {bukaModal && (
        <Modal
          title={editItem ? 'Edit Data Surat' : 'Catat Surat Baru'}
          onClose={() => setBukaModal(false)}
        >
          <form onSubmit={simpan} className="space-y-4">
            {err && <ErrorBox>{err}</ErrorBox>}
            <Select
              id="surat-type"
              label="Jenis Surat"
              value={form.type}
              onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as JenisSurat }))}
            >
              {JENIS_OPSI.map((j) => (
                <option key={j} value={j}>{j}</option>
              ))}
            </Select>
            <Field
              label="Nomor Surat"
              value={form.nomorSurat}
              onChange={(e) => setForm((f) => ({ ...f, nomorSurat: e.target.value }))}
              placeholder="Contoh: 001/SU/SEK-A/RAKER/HMSI/II/2026"
              required
            />
            <Textarea
              id="surat-perihal"
              label="Perihal / Nama Surat"
              value={form.perihal}
              onChange={(e) => setForm((f) => ({ ...f, perihal: e.target.value }))}
              placeholder="Contoh: Surat Undangan Rapat Kerja / Surat Keputusan"
              required
            />
            <Field
              label={form.type === 'Surat Masuk' ? 'Pengirim' : 'Penerima / Tujuan'}
              value={form.pihak}
              onChange={(e) => setForm((f) => ({ ...f, pihak: e.target.value }))}
              placeholder="Contoh: LKA UNPAM / Keluarga Besar HMSI"
            />
            <Field
              label="Keterangan atau Tautan Berkas (Opsional)"
              value={form.file}
              onChange={(e) => setForm((f) => ({ ...f, file: e.target.value }))}
              placeholder="Contoh: Arsip Sekretariat atau https://drive.google.com/..."
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setBukaModal(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Simpan
              </button>
            </div>
          </form>
        </Modal>
      )}

      {hapusId !== null && (
        <Modal title="Hapus Data Surat?" onClose={() => setHapusId(null)}>
          <div className="space-y-4">
            {err && <ErrorBox>{err}</ErrorBox>}
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Data surat yang dihapus tidak dapat dikembalikan. Pastikan data ini memang ingin dihapus dari arsip.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setHapusId(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={konfirmasiHapus}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Hapus
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
