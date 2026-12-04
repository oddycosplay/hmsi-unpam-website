import { useState, type FormEvent } from 'react'
import { CheckCircle2, ExternalLink, QrCode, UserPlus } from 'lucide-react'
import { ErrorBox, Field } from '../auth/ui'
import { Modal, Select, Textarea } from '../dashboard/forms'
import { api } from '../../lib/api'
import { useBahasa } from '../../lib/bahasa'
import { useApi } from '../../lib/useApi'
import type { PendaftaranKetumPublik } from '../../lib/pemilihan'

const TEMA_ESAI = [
  'Inovasi Sistem Informasi untuk Mendukung Transformasi Digital Menuju Era Keberlanjutan',
  'Peran Sistem Informasi dalam Meningkatkan Keamanan Data dan Privasi di Era Cyber Threat',
  'Integrasi Internet of Things (IoT) dan Sistem Informasi: Solusi Cerdas untuk Tantangan Industri Masa Depan',
  'Transformasi Sistem Informasi: Optimalisasi Teknologi Cloud dan AI untuk Era Industri 5.0',
] as const

const kriteriaUmum = [
  'Bertakwa kepada Tuhan Yang Maha Esa.',
  'Terdaftar sebagai mahasiswa aktif Program Studi Sistem Informasi Universitas Pamulang.',
  'Telah duduk di semester 3 (tiga) dan tidak lebih dari semester 6 (enam).',
  'Sehat jasmani dan rohani.',
  'Tidak sedang dijatuhi sanksi organisasi.',
  'Tidak merangkap jabatan sebagai ketua di organisasi luar maupun dalam kampus.',
]

const pengalamanOrganisasi = [
  'Pernah menjadi pengurus aktif HMSI minimal 1 (satu) periode.',
  'Telah lulus mengikuti Latihan Dasar Kepemimpinan Organisasi (LDKO), dibuktikan dengan Surat Keterangan (SK) kelulusan.',
]

const kualifikasiAkademik = [
  'Memiliki wawasan keilmuan yang luas dan bukti nyata sebagai mahasiswa akademis.',
  'Memiliki Indeks Prestasi Kumulatif (IPK) minimal 3.00, dibuktikan dengan transkrip nilai resmi yang ditandatangani dan distempel oleh program studi.',
]

const dokumenPendaftaran = [
  'Formulir Pendaftaran yang diisi lengkap.',
  'Surat pernyataan kesediaan mencalonkan diri sebagai Ketua Umum, ditulis di atas materai Rp10.000.',
  'Melunasi biaya registrasi sebesar Rp300.000,-.',
  'Dukungan minimal 5 (lima) anggota aktif HMSI, dilengkapi fotokopi Kartu Tanda Mahasiswa (KTM) masing-masing pendukung.',
  'Hardcopy dan softcopy visi, misi, serta program unggulan yang akan diusung sebagai calon Ketua Umum.',
  'Hardcopy dan softcopy esai dengan pilihan tema: (a) "Inovasi Sistem Informasi untuk Mendukung Transformasi Digital Menuju Era Keberlanjutan", (b) "Peran Sistem Informasi dalam Meningkatkan Keamanan Data dan Privasi di Era Cyber Threat", (c) "Integrasi Internet of Things (IoT) dan Sistem Informasi: Solusi Cerdas untuk Tantangan Industri Masa Depan", atau (d) "Transformasi Sistem Informasi: Optimalisasi Teknologi Cloud dan AI untuk Era Industri 5.0".',
]

const ketentuanTambahan = [
  'Calon yang telah mendaftar tidak diperkenankan mengundurkan diri setelah jadwal pendaftaran ditutup.',
  'Pengunduran diri setelah nama calon diumumkan akan dikenakan sanksi yang ditetapkan oleh panitia MUBES V, yaitu denda sebesar Rp500.000,-.',
  'Semua persyaratan harus dipenuhi sesuai dengan AD-ART HMSI. Segala bentuk pelanggaran, manipulasi data, atau pengunduran diri tanpa alasan yang jelas setelah penetapan akan dikenakan sanksi oleh panitia Musyawarah Besar (MUBES).',
]

const catatan =
  'Berdasarkan SK Steering Committee MUBES-V Nomor ISTIMEWA/KPTS/MUBES-V/HMSI/XI/2026 (ditetapkan 24 November 2026). Persyaratan ini bertujuan memastikan bahwa calon Ketua Umum memiliki integritas, kompetensi, dan dedikasi untuk memimpin HMSI secara profesional dan bertanggung jawab sesuai AD-ART HMSI dan ketentuan Universitas Pamulang.'

function DaftarSyarat() {
  const { t } = useBahasa()
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h4 className="mb-2 font-bold">{t('1. Kriteria Umum')}</h4>
        <ol className="flex list-decimal flex-col gap-1.5 pl-5">
          {kriteriaUmum.map((s) => <li key={s}>{t(s)}</li>)}
        </ol>
      </div>
      <div>
        <h4 className="mb-2 font-bold">{t('2. Pengalaman Organisasi')}</h4>
        <ol className="flex list-decimal flex-col gap-1.5 pl-5">
          {pengalamanOrganisasi.map((s) => <li key={s}>{t(s)}</li>)}
        </ol>
      </div>
      <div>
        <h4 className="mb-2 font-bold">{t('3. Kualifikasi Akademik')}</h4>
        <ol className="flex list-decimal flex-col gap-1.5 pl-5">
          {kualifikasiAkademik.map((s) => <li key={s}>{t(s)}</li>)}
        </ol>
      </div>
      <div>
        <h4 className="mb-2 font-bold">{t('4. Dokumen Pendaftaran')}</h4>
        <ol className="flex list-decimal flex-col gap-1.5 pl-5">
          {dokumenPendaftaran.map((s) => <li key={s}>{t(s)}</li>)}
        </ol>
      </div>
    </div>
  )
}

function ModalDaftarCalonKetum({ onClose }: { onClose: () => void }) {
  const { t } = useBahasa()
  const [f, setF] = useState({
    nama: '',
    nim: '',
    email: '',
    angkatan: '',
    semester: '5',
    ipk: '',
    pengalamanHmsi: '',
    visi: '',
    misi: '',
    programUnggulan: '',
    temaEsai: TEMA_ESAI[0] as string,
    linkGdrive: '',
    setujuSk: false,
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [suksesId, setSuksesId] = useState('')

  async function kirim(e: FormEvent) {
    e.preventDefault()
    if (!f.setujuSk) {
      return setError(t('Centang pernyataan kesediaan dan persetujuan ketentuan SK MUBES V terlebih dahulu.'))
    }
    setBusy(true)
    setError('')
    const r = await api<{ ok: boolean; id: string }>('/pemilihan/daftar', {
      method: 'POST',
      body: {
        nama: f.nama,
        nim: f.nim,
        email: f.email,
        angkatan: f.angkatan,
        semester: Number(f.semester),
        ipk: Number(f.ipk),
        pengalamanHmsi: f.pengalamanHmsi,
        visi: f.visi,
        misi: f.misi,
        programUnggulan: f.programUnggulan,
        temaEsai: f.temaEsai,
        linkGdrive: f.linkGdrive,
        setujuSk: f.setujuSk,
      },
    })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Pendaftaran gagal dikirim. Periksa kembali isian formulir.'))
    setSuksesId(r.data.id)
  }

  return (
    <Modal title={t('Formulir Pendaftaran Calon Ketua Umum (MUBES V)')} onClose={onClose}>
      {suksesId ? (
        <div className="flex flex-col items-center gap-4 py-4 text-center">
          <CheckCircle2 className="h-12 w-12 text-[#14653a]" aria-hidden="true" />
          <h3 className="font-display text-2xl font-extrabold text-fg">{t('Pendaftaran Berhasil Dikirim')}</h3>
          <p className="max-w-md text-sm leading-relaxed text-fg-muted">
            {t('Data pendaftaran bakal calon Ketua Umum kamu sudah masuk ke sistem dan akan diverifikasi oleh Panitia MUBES V / Bidang PAO sesuai jadwal.')}
          </p>
          <p className="rounded-xl bg-subtle px-4 py-2 font-mono text-xs text-fg">
            {t('Kode Pendaftaran')}: <strong>{suksesId}</strong>
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-2 min-h-11 cursor-pointer rounded-xl bg-brand-blue px-6 text-sm font-bold text-white"
          >
            {t('Tutup')}
          </button>
        </div>
      ) : (
        <form onSubmit={kirim} className="flex flex-col gap-4 text-fg">
          <p className="rounded-xl bg-subtle p-3 text-xs leading-relaxed text-fg-muted">
            {t('Isi seluruh data sesuai persyaratan SK Nomor ISTIMEWA/KPTS/MUBES-V/HMSI/XI/2026. Data akan langsung tercatat di sistem untuk verifikasi berkas oleh Panitia MUBES V / PAO.')}
          </p>
          {error && <ErrorBox>{t(error)}</ErrorBox>}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field autoFocus id="dk-nama" label={t('Nama lengkap')} value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} required />
            <Field id="dk-nim" label={t('NIM')} placeholder="231011700001" value={f.nim} onChange={(e) => setF({ ...f, nim: e.target.value })} required />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="dk-email" type="email" label={t('Email aktif')} placeholder="nama@email.com" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required />
            <Field id="dk-angkatan" label={t('Angkatan')} placeholder="2024" value={f.angkatan} onChange={(e) => setF({ ...f, angkatan: e.target.value })} required />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Select id="dk-semester" label={t('Semester saat ini (Syarat: 3–6)')} value={f.semester} onChange={(e) => setF({ ...f, semester: e.target.value })}>
              <option value="3">Semester 3</option>
              <option value="4">Semester 4</option>
              <option value="5">Semester 5</option>
              <option value="6">Semester 6</option>
            </Select>
            <Field
              id="dk-ipk"
              type="number"
              min={3.0}
              max={4.0}
              step={0.01}
              label={t('IPK (Minimal 3.00)')}
              placeholder="3.50"
              value={f.ipk}
              onChange={(e) => setF({ ...f, ipk: e.target.value })}
              required
            />
          </div>

          <Field
            id="dk-pengalaman"
            label={t('Pengalaman pengurus aktif HMSI (Min. 1 periode) & status LDKO')}
            placeholder={t('Contoh: Pengurus Bidang PAO 2025/2026 — Lulus LDKO (SK terlampir)')}
            value={f.pengalamanHmsi}
            onChange={(e) => setF({ ...f, pengalamanHmsi: e.target.value })}
            required
          />

          <Textarea
            id="dk-visi"
            label={t('Visi calon Ketua Umum')}
            rows={3}
            minLength={10}
            maxLength={1000}
            value={f.visi}
            onChange={(e) => setF({ ...f, visi: e.target.value })}
            required
          />

          <Textarea
            id="dk-misi"
            label={t('Misi calon Ketua Umum')}
            rows={4}
            minLength={10}
            maxLength={2000}
            value={f.misi}
            onChange={(e) => setF({ ...f, misi: e.target.value })}
            hint={t('Tuliskan satu poin misi per baris.')}
            required
          />

          <Textarea
            id="dk-proker"
            label={t('Program unggulan yang diusung')}
            rows={3}
            maxLength={2000}
            value={f.programUnggulan}
            onChange={(e) => setF({ ...f, programUnggulan: e.target.value })}
            required
          />

          <Select id="dk-esai" label={t('Pilihan tema esai (SK MUBES V)')} value={f.temaEsai} onChange={(e) => setF({ ...f, temaEsai: e.target.value })}>
            {TEMA_ESAI.map((tema) => (
              <option key={tema} value={tema}>
                {tema}
              </option>
            ))}
          </Select>

          <Field
            id="dk-gdrive"
            type="url"
            label={t('Tautan folder Google Drive berkas persyaratan')}
            placeholder="https://drive.google.com/drive/folders/..."
            value={f.linkGdrive}
            onChange={(e) => setF({ ...f, linkGdrive: e.target.value })}
            hint={t('Isi folder: Surat Pernyataan bermaterai Rp10.000, bukti registrasi Rp300.000, dukungan min. 5 anggota aktif + fotokopi KTM, SK Kelulusan LDKO, transkrip nilai resmi, serta softcopy visi-misi & esai. Set akses ke "Siapa saja yang memiliki link".')}
            required
          />

          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-edge bg-subtle p-3.5 text-xs leading-relaxed">
            <input
              type="checkbox"
              checked={f.setujuSk}
              onChange={(e) => setF({ ...f, setujuSk: e.target.checked })}
              className="mt-0.5 h-4 w-4 shrink-0"
              required
            />
            <span>
              {t('Saya menyatakan data yang diisi benar, memenuhi seluruh kriteria SK MUBES V (sehat jasmani & rohani, tidak sedang dijatuhi sanksi organisasi, tidak merangkap jabatan ketua organisasi lain), serta memahami ketentuan tidak boleh mengundurkan diri setelah pendaftaran ditutup dan sanksi denda Rp500.000 setelah penetapan calon.')}
            </span>
          </label>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="submit"
              disabled={busy}
              className="min-h-12 flex-1 cursor-pointer rounded-xl bg-brand-red px-6 font-bold text-white hover:bg-brand-blue disabled:opacity-60"
            >
              {busy ? t('Mengirim pendaftaran...') : t('Kirim Pendaftaran Calon Ketua Umum')}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={onClose}
              className="min-h-12 cursor-pointer rounded-xl border border-edge bg-surface px-5 font-bold text-fg disabled:opacity-60"
            >
              {t('Batal')}
            </button>
          </div>
        </form>
      )}
    </Modal>
  )
}

function KotakPendaftaran({ terang }: { terang: boolean }) {
  const { t } = useBahasa()
  const { data } = useApi<PendaftaranKetumPublik>('/pemilihan/pendaftaran')
  const [bukaForm, setBukaForm] = useState(false)
  const linkDaftar = data?.linkDaftar?.trim() ?? ''
  const barcodeUrl = data?.barcodeUrl?.trim() ?? ''

  return (
    <section
      aria-labelledby="daftar-calon-ketum"
      className={
        terang
          ? 'mt-8 flex flex-col items-start justify-between gap-6 rounded-[20px] border-2 border-brand-blue bg-surface p-7 md:flex-row md:items-center'
          : 'mt-8 flex flex-col items-start justify-between gap-6 rounded-2xl border border-brand-blue/60 bg-slate-900/70 p-6 md:flex-row md:items-center'
      }
    >
      <div className="flex max-w-xl flex-col gap-3">
        <p className={`text-xs font-extrabold tracking-[0.1em] uppercase ${terang ? 'text-brand-red' : 'text-[#ff8a98]'}`}>
          {t('PENDAFTARAN CALON KETUA UMUM')}
        </p>
        <h3 id="daftar-calon-ketum" className={`font-display text-2xl font-extrabold ${terang ? 'text-fg' : 'text-white'}`}>
          {t('Daftar sekarang calon Ketua Umum')}
        </h3>
        <p className={`text-sm leading-relaxed ${terang ? 'text-fg-muted' : 'text-slate-300'}`}>
          {t('Pastikan seluruh persyaratan pada SK MUBES V telah disiapkan. Kamu dapat langsung mengisi formulir pendaftaran di portal ini atau memindai barcode Google Form jika tersedia.')}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setBukaForm(true)}
            className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-xl bg-brand-red px-6 text-sm font-bold text-white hover:bg-brand-blue"
          >
            <UserPlus size={16} aria-hidden="true" />
            <span>{t('Daftar Sekarang Calon Ketua Umum')}</span>
          </button>
          {linkDaftar && (
            <a
              href={linkDaftar}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-brand-blue px-5 text-sm font-bold text-white no-underline hover:bg-ink"
            >
              <span>{t('Buka Google Form')}</span>
              <ExternalLink size={16} aria-hidden="true" />
            </a>
          )}
          <a
            href="/dokumen/SK-Persyaratan-Calon-Ketum-MUBES-V-2026.pdf"
            download="SK-Persyaratan-Calon-Ketum-MUBES-V-2026.pdf"
            className={
              terang
                ? 'inline-flex min-h-12 items-center rounded-xl border border-edge bg-surface px-5 text-sm font-bold text-brand-blue no-underline hover:border-brand-blue dark:text-blue-400'
                : 'inline-flex min-h-12 items-center rounded-xl border border-slate-500 bg-transparent px-5 text-sm font-bold text-white no-underline hover:border-white'
            }
          >
            {t('Unduh SK Persyaratan (PDF)')}
          </a>
        </div>
      </div>

      <div
        className={
          terang
            ? 'flex shrink-0 flex-col items-center gap-2 rounded-2xl border border-edge bg-subtle p-4 text-center'
            : 'flex shrink-0 flex-col items-center gap-2 rounded-2xl border border-slate-700 bg-slate-950/60 p-4 text-center'
        }
      >
        {barcodeUrl ? (
          <img
            src={barcodeUrl}
            alt={t('Barcode pendaftaran calon Ketua Umum via Google Form')}
            className="h-40 w-40 rounded-xl bg-white object-contain p-2"
            loading="lazy"
          />
        ) : (
          <div
            className={`flex h-40 w-40 flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-3 text-xs ${
              terang ? 'border-edge bg-surface text-fg-muted' : 'border-slate-600 bg-slate-900 text-slate-400'
            }`}
          >
            <QrCode size={36} aria-hidden="true" />
            <span>{t('Barcode GForm belum diunggah pengurus')}</span>
          </div>
        )}
        <span className={`max-w-[168px] text-xs font-semibold ${terang ? 'text-fg-muted' : 'text-slate-300'}`}>
          {t('Scan barcode untuk daftar via Google Form')}
        </span>
      </div>

      {bukaForm && <ModalDaftarCalonKetum onClose={() => setBukaForm(false)} />}
    </section>
  )
}

// terang: halaman Persyaratan sendiri (latar putih); bawaan: di dalam bagian Pemilihan yang berlatar gelap.
export default function SyaratCalonKetum({ terang = false }: { terang?: boolean }) {
  const { t } = useBahasa()
  if (terang) {
    return (
      <>
        <div className="grid gap-8 md:grid-cols-2">
          <section aria-labelledby="syarat-calon-ketum-umum" className="rounded-[20px] border border-edge p-7">
            <p className="mb-1 text-xs font-extrabold tracking-[0.08em] text-brand-red">
              SK NO: ISTIMEWA/KPTS/MUBES-V/HMSI/XI/2026
            </p>
            <h2 id="syarat-calon-ketum-umum" className="mb-5 font-display text-[28px] font-extrabold">{t('Persyaratan calon Ketua Umum')}</h2>
            <div className="text-[15px] leading-relaxed"><DaftarSyarat /></div>
          </section>
          <aside className="flex flex-col gap-5 self-start rounded-[20px] bg-ink p-7 text-slate-200">
            <div>
              <p className="mb-3 text-xs font-extrabold tracking-[0.1em] text-[#ff8a98]">{t('KETENTUAN TAMBAHAN & KEBIJAKAN KHUSUS')}</p>
              <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm leading-relaxed">
                {ketentuanTambahan.map((k) => <li key={k}>{t(k)}</li>)}
              </ol>
            </div>
            <p className="border-t border-slate-700 pt-4 text-sm leading-relaxed text-slate-300">{t(catatan)}</p>
          </aside>
        </div>
        <KotakPendaftaran terang />
      </>
    )
  }
  return (
    <>
      <div className="mt-12 grid gap-8 rounded-2xl border border-slate-600 p-6 md:grid-cols-2 md:p-8">
        <section aria-labelledby="syarat-calon-ketum-umum">
          <p className="mb-1 text-xs font-extrabold tracking-[0.08em] text-[#ff8a98]">
            SK NO: ISTIMEWA/KPTS/MUBES-V/HMSI/XI/2026
          </p>
          <h3 id="syarat-calon-ketum-umum" className="mb-4 font-display text-xl font-extrabold text-white">{t('Persyaratan calon Ketua Umum')}</h3>
          <div className="text-[15px] leading-relaxed text-slate-200"><DaftarSyarat /></div>
        </section>
        <div className="flex flex-col justify-between gap-5 rounded-xl bg-surface/5 p-5 text-sm leading-relaxed text-slate-300">
          <div>
            <p className="mb-2 text-xs font-extrabold tracking-[0.1em] text-[#ff8a98]">{t('KETENTUAN TAMBAHAN & KEBIJAKAN KHUSUS')}</p>
            <ol className="flex list-decimal flex-col gap-2 pl-5">
              {ketentuanTambahan.map((k) => <li key={k}>{t(k)}</li>)}
            </ol>
          </div>
          <p className="border-t border-slate-700 pt-4">{t(catatan)}</p>
        </div>
      </div>
      <KotakPendaftaran terang={false} />
    </>
  )
}
