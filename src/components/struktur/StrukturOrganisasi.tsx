import { BIDANG_BAKU } from '../../lib/types'
import type { Pengurus } from '../../lib/profil'
import { useBahasa } from '../../lib/bahasa'

// Susunan struktur: Ketua Umum → Sekretaris Umum → Bendahara Umum → tiap bidang.
// Jabatan dikenali dari teks yang diisi pengurus, karena kolom jabatan berupa teks bebas.
const peran = (jabatan: string) => {
  const j = jabatan.trim().toLowerCase()
  if (/^(ketua umum|ketum)$/.test(j)) return 'ketum'
  if (/^(sekretaris umum|sekum|sekretaris)$/.test(j)) return 'sekum'
  if (/^(bendahara umum|bendum|bendahara)$/.test(j)) return 'bendum'
  if (/^(ketua bidang|kepala bidang|kabid)/.test(j)) return 'kabid'
  if (/^wakil sekretaris bidang/.test(j)) return 'wakil'
  return 'anggota'
}

const namaBidang = (kode: string, mentah: string) => {
  const baku = BIDANG_BAKU.find((b) => b.kode === kode)
  return baku ? baku.nama : mentah
}

const inisial = (nama: string) =>
  nama
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((k) => k[0]?.toUpperCase() ?? '')
    .join('')

// Foto pengurus; bila belum ada, tampil lingkaran berisi inisial.
function Avatar({ nama, fotoUrl, ukuran }: { nama?: string; fotoUrl?: string; ukuran: 'besar' | 'kecil' }) {
  const kelas = ukuran === 'besar' ? 'h-24 w-24 text-2xl' : 'h-11 w-11 text-sm'
  if (!nama) return null
  if (fotoUrl) return <img src={fotoUrl} alt={nama} loading="lazy" className={`${kelas} shrink-0 rounded-full border border-edge object-cover`} />
  return (
    <span aria-hidden="true" className={`${kelas} flex shrink-0 items-center justify-center rounded-full bg-brand-blue font-display font-extrabold text-white`}>
      {inisial(nama)}
    </span>
  )
}

// Satu bagan hanya memuat satu ketua umum: yang disebut `awal`, atau yang pertama bila tidak disebut.
function KotakKetum({ daftar, awal }: { daftar: Pengurus[]; awal?: string }) {
  const { t } = useBahasa()
  const terpilih = daftar.find((k) => k.nama === awal) ?? daftar[0]
  return <KotakJabatan label={t('Ketua umum')} nama={terpilih?.nama} fotoUrl={terpilih?.fotoUrl} />
}

function KotakJabatan({ label, nama, fotoUrl }: { label: string; nama?: string; fotoUrl?: string }) {
  const { t } = useBahasa()
  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-1 rounded-2xl border border-edge bg-surface px-5 py-4 text-center">
      {nama ? <Avatar nama={nama} fotoUrl={fotoUrl} ukuran="besar" /> : null}
      <span className="mt-2 text-[11px] font-bold uppercase tracking-[0.1em] text-fg-muted">{label}</span>
      <span className="font-display text-lg font-extrabold leading-tight">{nama ?? t('Belum diisi')}</span>
    </div>
  )
}

const Garis = () => <div className="h-8 w-px bg-line" aria-hidden="true" />

function KartuBidang({ kode, nama, anggota }: { kode: string; nama: string; anggota: Pengurus[] }) {
  const { t } = useBahasa()
  const kabid = anggota.find((a) => peran(a.jabatan) === 'kabid')
  const wakil = anggota.find((a) => peran(a.jabatan) === 'wakil')
  const lainnya = anggota.filter((a) => a !== kabid && a !== wakil)
  return (
    <section className="flex h-full flex-col gap-4" aria-label={`Bidang ${nama}`}>
      <header className="flex min-h-14 items-center gap-3">
        <span className="shrink-0 rounded-lg bg-ink px-2.5 py-1 text-xs font-bold tracking-wider text-white">{kode}</span>
        <h3 className="font-display text-base font-extrabold leading-snug">{nama}</h3>
      </header>
      {/* Tumpukan: dua lapis di belakang kartu kepala bidang, memberi kesan kartu bertumpuk */}
      <div className="relative pb-3 pr-3">
        <div className="absolute inset-x-3 bottom-0 top-3 rounded-2xl border border-edge bg-subtle" aria-hidden="true" />
        <div className="absolute inset-x-1.5 bottom-1.5 top-1.5 rounded-2xl border border-edge bg-surface" aria-hidden="true" />
        <div className="relative flex flex-col gap-4 rounded-2xl border border-edge bg-surface p-5">
          <div className="flex items-center gap-3">
            <Avatar nama={kabid?.nama} fotoUrl={kabid?.fotoUrl} ukuran="kecil" />
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-fg-muted">{t('Kepala bidang')}</span>
              <span className="font-bold leading-snug">{kabid?.nama ?? t('Belum diisi')}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Avatar nama={wakil?.nama} fotoUrl={wakil?.fotoUrl} ukuran="kecil" />
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-fg-muted">{t('Wakil sekretaris bidang')}</span>
              <span className="font-semibold leading-snug">{wakil?.nama ?? t('Belum diisi')}</span>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-auto flex flex-col gap-2">
        <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-fg-muted">{t('Anggota bidang')}</span>
        {lainnya.length ? (
          <ul className="flex flex-col gap-1.5 text-[15px]">
            {lainnya.map((a) => (
              <li key={a.id} className="flex items-center gap-3 rounded-xl border border-edge px-3 py-2">
                <Avatar nama={a.nama} fotoUrl={a.fotoUrl} ukuran="kecil" />
                <div className="flex min-w-0 flex-col">
                  <span className="font-semibold leading-snug">{a.nama}</span>
                  {(a.jabatan || a.departemen) && (
                    <span className="text-xs text-fg-muted">
                      {[a.jabatan, a.departemen].filter(Boolean).join(' · ')}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[14px] text-fg-muted">{t('Belum ada anggota.')}</p>
        )}
      </div>
    </section>
  )
}

export function StrukturOrganisasi({ items, ketumAwal }: { items: Pengurus[]; ketumAwal?: string }) {
  const { t } = useBahasa()
  const pusat = (kode: 'ketum' | 'sekum' | 'bendum') => items.find((i) => peran(i.jabatan) === kode)
  const daftarKetum = items.filter((i) => peran(i.jabatan) === 'ketum')
  const sekum = pusat('sekum')
  const bendum = pusat('bendum')
  const sisa = items.filter((i) => !['ketum', 'sekum', 'bendum'].includes(peran(i.jabatan)))

  // Kelompok bidang mengikuti urutan BIDANG_BAKU; bidang lain tetap ditampilkan di belakang.
  const kelompok = new Map<string, { nama: string; anggota: Pengurus[] }>()
  for (const p of sisa) {
    // Nama bidang mengikuti periodenya: dipakai apa adanya, kecuali kode baku (PA, PAO, dst.) yang diberi nama lengkap.
    const kode = (p.bidang || 'Lainnya').trim()
    const g = kelompok.get(kode) ?? { nama: namaBidang(kode, p.bidang || 'Lainnya'), anggota: [] }
    g.anggota.push(p)
    kelompok.set(kode, g)
  }
  const urutan = [...kelompok.keys()].sort((a, b) => {
    const ia = BIDANG_BAKU.findIndex((x) => x.kode === a)
    const ib = BIDANG_BAKU.findIndex((x) => x.kode === b)
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b)
  })

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col items-center">
        <KotakKetum daftar={daftarKetum} awal={ketumAwal} />
        <Garis />
        <KotakJabatan label={t('Sekretaris umum')} nama={sekum?.nama} fotoUrl={sekum?.fotoUrl} />
        <Garis />
        <KotakJabatan label={t('Bendahara umum')} nama={bendum?.nama} fotoUrl={bendum?.fotoUrl} />
      </div>

      {urutan.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {urutan.map((kode) => {
            const g = kelompok.get(kode)!
            return <KartuBidang key={kode} kode={kode} nama={g.nama} anggota={g.anggota} />
          })}
        </div>
      )}
    </div>
  )
}
