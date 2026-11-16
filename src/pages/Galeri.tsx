import { useState } from 'react'
import { Link } from 'react-router-dom'
import SectionHeading from '../components/SectionHeading'
import { ImageIcon } from '../components/icons/ImageIcon'
import VideoHmsi, { CHANNEL_YOUTUBE } from '../components/VideoHmsi'
import { jenisAlbumLabel, type Album, type JenisAlbum } from '../lib/komunitas'
import { fmtTanggal } from '../lib/proposals'
import { useApi } from '../lib/useApi'
import { useBahasa } from '../lib/bahasa'

const warna = ['bg-brand-blue', 'bg-brand-red', 'bg-ink']

type Sumber = 'foto' | 'youtube' | 'tiktok' | 'instagram'

const sumberTab: { id: Sumber; label: string }[] = [
  { id: 'foto', label: 'Foto kegiatan' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'tiktok', label: 'TikTok' },
  { id: 'instagram', label: 'Instagram' },
]

const profilSosmed = {
  tiktok: { judul: 'TikTok HMSI UNPAM', akun: '@hmsi_unpam', url: 'https://www.tiktok.com/@hmsi_unpam' },
  instagram: { judul: 'Instagram HMSI UNPAM', akun: '@hmsi_unpam', url: 'https://www.instagram.com/hmsi_unpam' },
}

export default function Galeri() {
  const { t, pilih } = useBahasa()
    const { data, loading, error } = useApi<Album[]>('/galeri')
  const [jenis, setJenis] = useState<JenisAlbum | ''>('')
  const [sumber, setSumber] = useState<Sumber>('foto')
  const [cari, setCari] = useState('')
  const [tahun, setTahun] = useState('')
  const tahunTersedia = [...new Set((data ?? []).map((a) => a.tanggal?.slice(0, 4)).filter((t): t is string => Boolean(t)))].sort().reverse()
  const kataCari = cari.trim().toLowerCase()
  const daftar = (data ?? []).filter(
    (a) =>
      (!jenis || a.jenis === jenis) &&
      (!tahun || a.tanggal?.slice(0, 4) === tahun) &&
      (!kataCari || a.nama.toLowerCase().includes(kataCari)),
  )

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-10">
      <SectionHeading
        icon={<ImageIcon size={20} />}
        eyebrow={t("GALERI")}
        title={t("Gallery Kami")}
        description={t("Dokumentasi berbagai kegiatan dan aktivitas HMSI UNPAM dalam mengembangkan potensi mahasiswa Sistem Informasi.")}
      />

      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label={t("Sumber galeri")}>
        {sumberTab.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={sumber === tab.id}
            onClick={() => setSumber(tab.id)}
            className={`min-h-11 cursor-pointer rounded-full border px-4 text-sm font-semibold ${sumber === tab.id ? 'border-ink bg-ink text-white' : 'border-edge bg-surface text-fg'}`}
          >
            {t(tab.label)}
          </button>
        ))}
      </div>

      {sumber === 'youtube' && (
        <div>
          <VideoHmsi />
          <p className="mt-6 text-[15px] text-[#4A5160]">
            Video diambil langsung dari channel YouTube{' '}
            <a href={CHANNEL_YOUTUBE} target="_blank" rel="noopener noreferrer" className="font-bold text-brand-blue">{t("HMSI UNPAM")}</a>.
          </p>
        </div>
      )}

      {(sumber === 'tiktok' || sumber === 'instagram') && (
        <div className="flex flex-col gap-4">
          <a
            href={profilSosmed[sumber].url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex max-w-xl flex-col gap-2 rounded-2xl border border-edge bg-surface p-6 text-fg no-underline hover:border-brand-blue"
          >
            <span className="text-[13px] font-bold tracking-wider text-brand-red">{sumber === 'tiktok' ? 'TIKTOK' : 'INSTAGRAM'}</span>
            <span className="font-display text-2xl font-extrabold">{profilSosmed[sumber].judul}</span>
            <span className="text-[15px] text-[#4A5160]">Akun {profilSosmed[sumber].akun}. Buka profil untuk melihat konten terbaru HMSI UNPAM.</span>
            <span className="mt-2 font-bold text-brand-blue">{t("Buka profil →")}</span>
          </a>
        </div>
      )}

      {sumber === 'foto' && (
        <>
          <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_200px]">
            <label className="flex flex-col gap-1.5 text-sm font-bold">
              Cari album
              <input
                type="search"
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder={t("Nama kegiatan atau album")}
                className="min-h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] font-normal"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-bold">
              Tahun
              <select
                value={tahun}
                onChange={(e) => setTahun(e.target.value)}
                className="min-h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3 text-[15px] font-normal"
              >
                <option value="">{t("Semua tahun")}</option>
                {tahunTersedia.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label={t("Saring jenis kegiatan")}>
            {([['', 'Semua'], ...Object.entries(jenisAlbumLabel)] as [JenisAlbum | '', string][]).map(([k, lbl]) => (
              <button
                key={k || 'semua'}
                type="button"
                aria-pressed={jenis === k}
                onClick={() => setJenis(k)}
                className={`min-h-11 cursor-pointer rounded-full border px-4 text-sm font-semibold ${jenis === k ? 'border-brand-blue bg-brand-blue text-white' : 'border-edge bg-surface text-fg'}`}
              >
                {t(lbl)}
              </button>
            ))}
          </div>
          {loading ? (
            <p className="text-fg-muted">{t("Memuat galeri...")}</p>
          ) : error ? (
            <p role="alert" className="text-[#a3162b]">{error}</p>
          ) : !daftar.length ? (
            <p className="rounded-2xl border border-dashed border-edge p-8 text-fg-muted">{jenis || tahun || kataCari ? 'Tidak ada album yang cocok dengan saringan ini.' : 'Belum ada album yang dipublikasikan.'}</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {daftar.map((a, i) => (
                <Link key={a.id} to={`/galeri/${a.id}`} className="flex flex-col overflow-hidden rounded-2xl border border-edge bg-surface text-fg no-underline hover:border-brand-blue">
                  {a.sampulUrl ? (
                    <img src={a.sampulUrl} alt="" loading="lazy" className="h-40 w-full object-cover" />
                  ) : (
                    <div className={`flex h-40 items-center justify-center text-sm text-white ${warna[i % warna.length]}`}>{t("Belum ada foto")}</div>
                  )}
                  <div className="flex flex-col gap-1 p-4">
                    <span className="font-bold leading-snug">{pilih(a.nama, a.namaEn)}</span>
                    <span className="text-[13px] text-fg-muted">
                      {t(jenisAlbumLabel[a.jenis])}
                      {a.tanggal ? ` · ${fmtTanggal(a.tanggal)}` : ''} · {a.jumlah} foto
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
