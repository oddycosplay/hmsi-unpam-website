import { useState } from 'react'
import { rupiah, tipeLabel, type Mitra, type Usaha } from '../../lib/bisnis'
import { useApi } from '../../lib/useApi'
import { ShoppingCartIcon } from '../icons/ShoppingCartIcon'
import PreOrderModal from '../PreOrderModal'
import ProdukModal from '../ProdukModal'
import AjuanModal from '../AjuanModal'
import { Track, type Logo } from '../logo-clouds/logos'
import SectionHeading from '../SectionHeading'
import { useBahasa } from '../../lib/bahasa'

const warna = ['bg-brand-blue', 'bg-brand-red', 'bg-ink']

export function Entrepreneurship() {
  const { t } = useBahasa()
  const { data, loading, error } = useApi<Usaha[]>('/usaha')
  const [pesan, setPesan] = useState<Usaha | null>(null)
  const [detail, setDetail] = useState<Usaha | null>(null)
  return (
    <section id="kewirausahaan">
      <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-10">
        <SectionHeading eyebrow={t("KEWIRAUSAHAAN")} title={t("Produk dan usaha HMSI")} icon={<ShoppingCartIcon size={20} />} />
        {loading ? (
          <p className="text-fg-muted">{t("Memuat produk...")}</p>
        ) : error ? (
          <p role="alert" className="text-[#a3162b]">{error && t(error)}</p>
        ) : !data?.length ? (
          <p className="rounded-2xl border border-dashed border-edge p-8 text-fg-muted">{t("Belum ada produk yang ditampilkan.")}</p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((p, i) => (
              <div key={p.id} className="flex h-full flex-col overflow-hidden rounded-[20px] border border-edge bg-surface transition duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_12px_30px_-12px_rgba(15,23,42,0.35)]">
                {p.fotoUrl ? (
                  <img src={p.fotoUrl} alt={p.nama} loading="lazy" className="h-52 w-full object-cover" />
                ) : (
                  <div className={`flex h-52 items-end p-4 font-display text-2xl font-extrabold text-white ${warna[i % warna.length]}`}>{p.nama}</div>
                )}
                <div className="flex flex-1 flex-col gap-1.5 p-5">
                  <span className="text-lg font-bold">{p.nama}</span>
                  {p.harga != null && <span className="font-semibold text-brand-blue">{rupiah(p.harga)}</span>}
                  {p.stok != null && <span className="text-xs font-bold text-fg-muted">{t('Stok:')}{' '}{p.stok}</span>}
                  {p.deskripsi && <span className="text-sm text-fg-muted">{p.deskripsi}</span>}
                  {p.linkPesan && (
                    <a href={p.linkPesan} target="_blank" rel="noopener noreferrer" className="mt-2 flex min-h-11 items-center font-bold text-brand-blue">
                      {t('Pesan lewat HMSI')}
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setDetail(p)}
                    className="mt-2 flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-brand-red px-4 font-bold text-white hover:bg-ink"
                  >
                    {t('Lihat detail')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {detail && (
        <ProdukModal
          produk={detail}
          onClose={() => setDetail(null)}
          onPreOrder={() => {
            setPesan(detail)
            setDetail(null)
          }}
        />
      )}
      {pesan && <PreOrderModal produk={pesan} onClose={() => setPesan(null)} />}
    </section>
  )
}

// Mitra dibawa sebagai Logo agar bisa dipakai di Track dari blok Nexus UI (Brand Logo Animation).
type MitraLogo = Logo & { mitra: Mitra }
const EDGE = 'linear-gradient(to right, transparent, black 12%, black 88%, transparent)'

function LogoMitra({ m }: { m: Mitra }) {
  const { t } = useBahasa()
  const isi = (
    <>
      {m.logoUrl ? (
        <img src={m.logoUrl} alt={m.nama} loading="lazy" className="h-14 w-40 object-contain" />
      ) : (
        <span className="whitespace-nowrap text-lg font-bold">{m.nama}</span>
      )}
      <span className="mt-1 whitespace-nowrap text-center text-xs font-semibold text-fg-muted">{m.tipe === 'media' ? m.nama : m.bentukKerjasama || t(tipeLabel[m.tipe])}</span>
    </>
  )
  const kelas = 'flex flex-col items-center justify-center px-8 text-fg no-underline'
  return m.website ? (
    <a href={m.website} target="_blank" rel="noopener noreferrer" className={`${kelas} hover:text-brand-blue`}>
      {isi}
    </a>
  ) : (
    <div className={kelas}>{isi}</div>
  )
}

function BarisMitra({ daftar, arah, kecepatan }: { daftar: Mitra[]; arah?: boolean; kecepatan: number }) {
  const items = daftar.map((m) => ({ name: m.nama, Icon: () => null, color: '', mitra: m }) as MitraLogo)
  return (
    <Track
      items={items}
      speed={kecepatan}
      reverse={arah}
      gap={8}
      pauseOnHover
      render={(b, i) => (b ? <LogoMitra key={`${b.name}-${i}`} m={(b as MitraLogo).mitra} /> : null)}
    />
  )
}

export function Partnership() {
  const { t } = useBahasa()
  const { data, loading, error } = useApi<Mitra[]>('/mitra')
  const [ajuan, setAjuan] = useState(false)
  const daftar = data ?? []
  // Media partner dipisah menurut jenisnya; sisanya dibagi menurut kelompok internal atau eksternal.
  const hima = daftar.filter((m) => m.tipe === 'media')
  const grup: { id: string; label: string; list: Mitra[]; arah: boolean }[] = [
    { id: 'internal', label: 'INTERNAL', list: daftar.filter((m) => m.tipe !== 'media' && m.kelompok === 'internal'), arah: false },
    { id: 'eksternal', label: 'EKSTERNAL', list: daftar.filter((m) => m.tipe !== 'media' && m.kelompok === 'eksternal'), arah: true },
    { id: 'media', label: 'MEDIA PARTNER', list: daftar.filter((m) => m.tipe === 'media'), arah: false },
  ]
  return (
    <section id="partnership" className="bg-subtle">
      <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-10">
        <div className="flex max-w-2xl flex-col gap-4">
          <div className="text-[13px] font-bold tracking-[0.1em] text-brand-red">{t("SPONSOR DAN KEMITRAAN")}</div>
          <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-[40px]">{t("Bergandengan dengan mitra")}</h2>
          <p className="text-fg-muted">
            {t('Mitra yang pernah bekerja sama dengan HMSI beserta bentuk kerja samanya. Ingin mendukung kegiatan kami? Ajukan kerja sama lewat portal.')}
          </p>
          <button
            type="button"
            onClick={() => setAjuan(true)}
            className="inline-flex min-h-[52px] cursor-pointer items-center self-start rounded-xl bg-brand-red px-7 font-bold text-white hover:bg-ink"
          >
            {t('Ajukan kerja sama')}
          </button>
        </div>
        <div className="mt-14">
          {loading ? (
            <p className="text-fg-muted">{t("Memuat mitra...")}</p>
          ) : error ? (
            <p role="alert" className="text-[#a3162b]">{error && t(error)}</p>
          ) : !daftar.length ? (
            <p className="rounded-2xl border border-dashed border-slate-400 bg-surface p-8 text-fg-muted">{t("Belum ada mitra yang ditampilkan.")}</p>
          ) : (
            <div className="flex flex-col gap-8">
              {hima.length > 0 && (
                <div className="flex flex-col gap-3">
                  <span className="text-[13px] font-bold tracking-[0.1em] text-brand-red">{t("HIMA UNIVERSITAS PAMULANG")}</span>
                    <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {[...hima]
                        .sort((a, b) => a.nama.localeCompare(b.nama, 'id'))
                        .map((m) => (
                          <li key={m.id} className="flex h-full min-h-16 items-center justify-between gap-3 rounded-xl border border-edge bg-surface px-4 py-3">
                            <span className="flex min-w-0 flex-col gap-2">
                              <span className="text-sm font-semibold leading-snug text-fg">{m.nama}</span>
                              {m.logoUrl && <img src={m.logoUrl} alt="" loading="lazy" className="h-12 w-auto max-w-[120px] self-start object-contain" />}
                            </span>
                            {m.website && (
                              <a
                                href={m.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`${t('Buka Instagram')} ${m.nama}`}
                                className="inline-flex min-h-9 shrink-0 items-center rounded-lg bg-ink px-3 text-xs font-bold text-white no-underline hover:bg-brand-blue"
                              >
                                {t('Instagram')}
                              </a>
                            )}
                          </li>
                        ))}
                    </ul>
                </div>
              )}
              {grup.map((g) => {
                if (!g.list.length) return null
                return (
                  <div key={g.id} className="flex flex-col gap-3">
                    <span className="text-[13px] font-bold tracking-[0.1em] text-brand-red">{t(g.label)}</span>
                    <div className="overflow-hidden py-2" style={{ WebkitMaskImage: EDGE, maskImage: EDGE }}>
                      <BarisMitra daftar={g.list} arah={g.arah} kecepatan={30} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
      {ajuan && <AjuanModal onClose={() => setAjuan(false)} />}
    </section>
  )
}
