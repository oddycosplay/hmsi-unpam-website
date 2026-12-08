import TombolTema from './TombolTema'
import TombolBahasa from './TombolBahasa'
import { useBahasa } from '../lib/bahasa'
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { navLinks, PERIODE_KEPENGURUSAN, type MenuNode } from '../data/content'
import type { Pengurus } from '../lib/profil'
import { useApi } from '../lib/useApi'

const caret = (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
    <path d="M6 9l6 6 6-6" />
  </svg>
)

// Isi submenu dinamis (periode struktur) diambil dari data pengurus yang sudah terbit.
function pasangPeriode(nodes: MenuNode[], periodes: string[]): MenuNode[] {
  return nodes.map((n) => {
    if (n.dinamis === 'periode') {
      return {
        ...n,
        anak: periodes.map((p) =>
          p === '2025-2026'
            ? {
                label: `Periode ${p}`,
                href: `/profil/struktur/${p}`,
                anak: [
                  { label: 'Ketua umum SYIFA', href: `/profil/struktur/${p}?bagan=syifa` },
                  { label: 'Ketua umum ANDRE', href: `/profil/struktur/${p}?bagan=andre` },
                ],
              }
            : { label: `Periode ${p}`, href: `/profil/struktur/${p}` },
        ),
      }
    }
    return n.anak ? { ...n, anak: pasangPeriode(n.anak, periodes) } : n
  })
}

function useTutupSaatLuar(buka: boolean, setBuka: (v: boolean) => void, ref: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    if (!buka) return
    const luar = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setBuka(false)
    }
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBuka(false)
    }
    document.addEventListener('mousedown', luar)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', luar)
      document.removeEventListener('keydown', esc)
    }
  }, [buka, setBuka, ref])
}

// Satu node menu di bilah desktop. Level 0 membuka panel ke bawah, level berikutnya membuka ke samping.
function MenuDesktop({ node, level }: { node: MenuNode; level: number }) {
  const { t } = useBahasa()
  const [buka, setBuka] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const { pathname } = useLocation()
  const punyaAnak = !!node.anak?.length
  const aktif = !!node.href && (pathname === node.href || pathname.startsWith(`${node.href}/`))
  useEffect(() => setBuka(false), [pathname])
  useTutupSaatLuar(buka, setBuka, ref)
  const id = `menu-${level}-${node.label.toLowerCase().replace(/\s+/g, '-')}`

  const gaya = level === 0 ? `whitespace-nowrap py-2.5 text-[13px] font-semibold no-underline hover:text-brand-red ${aktif ? 'text-brand-blue dark:text-blue-400' : 'text-fg'}` :'flex min-h-11 w-full items-center rounded-lg px-3 text-sm font-semibold text-fg no-underline hover:bg-subtle'

  if (!punyaAnak) {
    if (node.terkunci) {
      return (
        <span aria-disabled="true" className={`${gaya} cursor-not-allowed text-fg-muted`}>
          {t(node.label)} <span className="text-[11px] font-bold uppercase tracking-wide text-brand-red">{t('Segera hadir')}</span>
        </span>
      )
    }
    if (!node.href) return null
    return level === 0 ? (
      <NavLink to={node.href} className={gaya}>
        {t(node.label)}
      </NavLink>
    ) : (
      <Link
        to={node.href}
        className={
          node.deskripsi
            ? 'flex flex-col gap-0.5 rounded-lg px-3 py-2.5 text-sm font-semibold text-fg no-underline hover:bg-subtle'
            : gaya
        }
      >
        <span>{t(node.label)}</span>
        {node.deskripsi && <span className="text-xs font-normal leading-snug text-fg-muted">{t(node.deskripsi)}</span>}
      </Link>
    )
  }

  const posisiPanel = level === 0 ? 'left-0 top-full mt-1' : 'left-full top-0 ml-1'
  const panelInfo = !!node.judulPanel
  return (
    <div ref={ref} className={level === 0 ? 'relative flex items-center' : 'relative'}>
      {level === 0 && node.href ? (
        <NavLink to={node.href} className={gaya}>
          {t(node.label)}
        </NavLink>
      ) : null}
      <button
        type="button"
        aria-expanded={buka}
        aria-controls={id}
        aria-label={level === 0 && node.href ? `Submenu ${t(node.label)}` : undefined}
        onClick={() => setBuka((v) => !v)}
        className={
          level === 0 && node.href
            ? 'ml-0.5 flex h-11 w-6 cursor-pointer items-center justify-center border-0 bg-transparent text-fg'
            : level === 0
              ? 'flex min-h-11 cursor-pointer items-center gap-1 whitespace-nowrap border-0 bg-transparent py-2.5 text-[13px] font-semibold text-fg hover:text-brand-red'
              : 'flex min-h-11 w-full cursor-pointer items-center justify-between rounded-lg border-0 bg-transparent px-3 text-left text-sm font-semibold text-fg hover:bg-subtle'
        }
      >
        {level === 0 && node.href ? (
          caret
        ) : level === 0 ? (
          <>
            <span>{t(node.label)}</span>
            {caret}
          </>
        ) : (
          <>
            <span>{t(node.label)}</span>
            <span aria-hidden="true">›</span>
          </>
        )}
      </button>
      {buka && (
        <div
          id={id}
          className={`absolute ${posisiPanel} z-50 flex ${panelInfo ? 'w-80 p-3' : 'min-w-56 p-2'} flex-col rounded-xl border border-edge bg-surface shadow-lg`}
        >
          {panelInfo && (
            <div className="mb-1.5 border-b border-edge px-3 pb-2.5 pt-1">
              <p className="text-[11px] font-extrabold tracking-widest text-brand-red">{t(node.judulPanel!)}</p>
              {node.pengantar && <p className="mt-1 text-xs leading-relaxed text-fg-muted">{t(node.pengantar)}</p>}
            </div>
          )}
          {node.anak!.map((a) => (
            <MenuDesktop key={`${a.label}-${a.href ?? ''}`} node={a} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  )
}

// Versi seluler: semua tingkat ditampilkan bertingkat (menjorok) di dalam panel.
function MenuMobil({ nodes, level, onPilih }: { nodes: MenuNode[]; level: number; onPilih: () => void }) {
  const { t } = useBahasa()
  return (
    <>
      {nodes.map((n) => {
        const indent = { paddingLeft: `${level * 16}px` }
        return (
          <div key={`${n.label}-${n.href ?? ''}`}>
            {n.terkunci ? (
              <div style={indent} aria-disabled="true" className="flex min-h-11 items-center gap-2 text-sm font-semibold text-fg-muted">
                {t(n.label)} <span className="text-[11px] font-bold uppercase tracking-wide text-brand-red">{t('Segera hadir')}</span>
              </div>
            ) : n.href ? (
              <NavLink
                to={n.href}
                onClick={onPilih}
                style={indent}
                className={({ isActive }) =>
                  `flex min-h-11 flex-col justify-center py-1.5 text-sm font-semibold no-underline ${isActive ? 'text-brand-blue' : level > 0 ? 'text-fg-muted' : 'text-fg'}`
                }
              >
                <span>{t(n.label)}</span>
                {n.deskripsi && <span className="text-xs font-normal text-fg-muted">{t(n.deskripsi)}</span>}
              </NavLink>
            ) : (
              <div style={indent} className="py-2">
                <div className="flex items-center gap-2 text-sm font-bold text-fg-muted">
                  <span>{t(n.label)}</span>
                  {n.judulPanel && <span className="text-[10px] font-extrabold tracking-widest text-brand-red">{t(n.judulPanel)}</span>}
                </div>
                {n.pengantar && <p className="mt-0.5 text-xs text-fg-muted">{t(n.pengantar)}</p>}
              </div>
            )}
            {n.anak?.length ? <MenuMobil nodes={n.anak} level={level + 1} onPilih={onPilih} /> : null}
          </div>
        )
      })}
    </>
  )
}

export default function Navbar() {
  const { t } = useBahasa()
  const [open, setOpen] = useState(false)
  const struktur = useApi<Pengurus[]>('/struktur')
  const periodes = useMemo(() => {
    const unik = [...new Set([...PERIODE_KEPENGURUSAN, ...(struktur.data ?? []).map((p) => p.periode ?? '')])].filter(Boolean)
    return unik.sort((a, b) => b.localeCompare(a))
  }, [struktur.data])
  const menu = useMemo(() => pasangPeriode(navLinks, periodes), [periodes])

  return (
    <header className="sticky top-0 z-40 border-b border-edge bg-surface">
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center gap-x-2.5 gap-y-3 px-4 py-3 md:px-6 xl:flex-nowrap">
        <Link to="/" className="flex flex-none items-center gap-2 text-fg no-underline">
          <img src="/hmsi-logo.png" alt={t('Logo HMSI')} width="44" height="44" className="h-10 w-10 flex-none object-contain" />
          <span className="flex flex-col leading-tight">
            <span className="font-bold">HMSI</span>
            {/* Disembunyikan di 1280-1359px: menu lengkap tidak muat bersama tulisan ini. */}
            <span className="whitespace-nowrap text-[11px] text-fg-muted xl:max-[1359px]:hidden">{t('Universitas Pamulang')}</span>
          </span>
        </Link>

        <nav className="hidden min-w-0 flex-1 items-center justify-center gap-3.5 xl:flex" aria-label={t('Navigasi utama')}>
          {menu.map((n) => (
            <MenuDesktop key={t(n.label)} node={n} level={0} />
          ))}
        </nav>

        <div className="ml-auto flex flex-none items-center gap-1.5 sm:gap-2 xl:ml-0">
          <TombolBahasa />
          <TombolTema />
          <Link to="/cari" aria-label={t('Cari berita dan kegiatan')} className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-edge bg-surface text-fg">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
          </Link>
          <Link
            to="/masuk"
            className="hidden min-h-11 items-center whitespace-nowrap rounded-[10px] bg-ink px-3 text-[13px] font-semibold text-white no-underline hover:bg-brand-blue sm:inline-flex"
          >
            {t('Masuk Pengurus')}
          </Link>
          <button
            type="button"
            aria-label={open ? t('Tutup menu') : t('Buka menu')}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-edge bg-surface xl:hidden"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav className="max-h-[70vh] overflow-y-auto border-t border-edge bg-surface px-5 pb-4 xl:hidden" aria-label={t('Navigasi seluler')}>
          <MenuMobil nodes={menu} level={0} onPilih={() => setOpen(false)} />
          <Link
            to="/masuk"
            onClick={() => setOpen(false)}
            className="mt-2 flex min-h-11 items-center justify-center rounded-[10px] bg-ink text-sm font-semibold text-white no-underline"
          >
            {t('Masuk Pengurus')}
          </Link>
        </nav>
      )}
    </header>
  )
}
