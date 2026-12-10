import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { UserIcon } from '../icons/UserIcon'
import { useAuth } from '../../lib/auth'
import { useBahasa } from '../../lib/bahasa'
import { jabatanLabel, normKodeBidang, peranTeks, roleLabel, type Role } from '../../lib/types'

interface MenuItem {
  to: string
  label: string
}

interface MenuGroup {
  id: string
  judul: string
  items: MenuItem[]
}

const warnaIkonPeran: Record<Role, string> = {
  super_admin: '#0E1116',
  admin: '#D7263D',
  pembina: '#14532D',
  kaprodi: '#B45309',
  pengurus: '#1E40AF',
  anggota: '#6B7280',
}

// Menu administrasi per jabatan: Ketua Umum ringkas; arsip, notulensi, dan proker masuk job desk Sekretaris Umum;
// Folder dokumentasi untuk Ketua Bidang dan Wakil Sekretaris Bidang (akun bidang tanpa jabatan atau wakil_kabid).
// Hak akses menu per job desk (matrix pengurus): jabatan Ketua Umum hanya melihat, sisanya per bidang atau jabatan.
function bangunGrupPengurus(jabatanAkun: string | undefined, kode: string): MenuGroup[] {
  // Jabatan kepala_bidang (data lama dari pendaftaran) disamakan dengan akun bidang tanpa jabatan.
  const jabatan = jabatanAkun === 'kepala_bidang' ? undefined : jabatanAkun
  const punyaBidang = Boolean(kode)
  const ketum = jabatan === 'ketum'
  const bendum = jabatan === 'bendahara'
  const sekum = jabatan === 'sekum'
  const bph = kode === 'BPH'
  const huminkom = kode === 'HUMINKOM'
  const mb = kode === 'MB'
  const pao = kode === 'PAO'
  const kwh = kode === 'KWH'
  const kabid = punyaBidang && (!jabatan || jabatan === 'wakil_kabid')
  // Pengurus bidang tanpa jabatan pimpinan (kepala bidang, wakil, anggota).
  const bidangSaja = punyaBidang && !ketum && !sekum && !bendum
  const administrasi: MenuItem[] = [
    ...(ketum ? [] : [{ to: '/dashboard/bidang', label: 'Dashboard bidang' }]),
    { to: '/dashboard/pengurus', label: 'Proposal' },
    ...(jabatan ? [{ to: '/dashboard/pemeriksaan', label: 'Pemeriksaan proposal' }] : []),
    ...(!bendum ? [{ to: '/dashboard/pengurus/proker', label: 'Program kerja' }, { to: '/dashboard/pengurus/berita-acara', label: 'Berita acara' }] : []),
    ...(jabatan === 'ketum'
      ? []
      : [
          { to: '/dashboard/arsip-berita-acara', label: 'Arsip berita acara' },
          { to: '/dashboard/arsip-dokumen', label: 'Arsip dokumen' },
          { to: '/dashboard/notulensi', label: 'Notulensi' },
        ]),
    ...(kabid ? [{ to: '/dashboard/pengurus/dokumentasi', label: 'Folder dokumentasi' }] : []),
    // Kepala bidang dan wakil sekretaris bidang: to-do dan kalender program kerja bidangnya. Sekretaris Umum juga mengakses kalender program kerja.
    ...(bidangSaja ? [{ to: '/dashboard/pengurus/todo', label: 'To-do bidang' }] : []),
    ...(bidangSaja || sekum ? [{ to: '/dashboard/kalender-proker', label: 'Kalender program kerja' }] : []),
  ]
  const kontenMedia: MenuItem[] = [
    // Berita dan Galeri: HUMINKOM mengelola, Ketua Umum hanya melihat.
    ...(huminkom || ketum ? [{ to: '/dashboard/pengurus/berita', label: 'Berita' }] : []),
    ...(!ketum ? [{ to: '/dashboard/pengurus/pengumuman', label: 'Pengumuman' }] : []),
    ...(sekum ? [{ to: '/dashboard/pengurus/agenda', label: 'Agenda' }] : []),
    ...(huminkom ? [{ to: '/dashboard/pengurus/sosmed', label: 'Konten sosmed' }] : []),
    ...(sekum ? [{ to: '/dashboard/pengurus/asset-management', label: 'Asset management' }] : []),
    ...(sekum || bendum ? [{ to: '/dashboard/pengurus/surat', label: 'Surat masuk & keluar' }] : []),
    ...(huminkom ? [{ to: '/dashboard/pengurus/aset', label: 'Pustaka aset' }] : []),
    ...(huminkom || ketum ? [{ to: '/dashboard/pengurus/galeri', label: 'Galeri' }] : []),
    ...(bph ? [{ to: '/dashboard/pengurus/aspirasi', label: 'BILAS' }] : []),
    ...(bph || (pao && (jabatanAkun === 'kepala_bidang' || jabatanAkun === 'wakil_kabid')) ? [{ to: '/dashboard/pengurus/pesan-kontak', label: 'Pesan kontak' }] : []),
    ...(mb ? [{ to: '/dashboard/pengurus/prestasi', label: 'Prestasi' }] : []),
    { to: '/dashboard/pengurus/publikasi', label: 'Publikasi' },
    ...(mb ? [{ to: '/dashboard/pengurus/bakat', label: 'Data bakat' }] : []),
  ]
  const organisasiKeuangan: MenuItem[] = [
    // Profil dan struktur hanya untuk Ketua Umum, Sekretaris Umum, dan Bendahara.
    ...(ketum || sekum || bendum
      ? [
          { to: '/dashboard/pengurus/profil', label: 'Profil HMSI' },
          { to: '/dashboard/pengurus/struktur', label: 'Struktur pengurus' },
        ]
      : []),
    ...(bph ? [{ to: '/dashboard/pengurus/pemilihan', label: 'Pemilihan Ketum' }] : []),
    ...(pao || bph ? [{ to: '/dashboard/pengurus/rekrutmen', label: 'Open Recruitment' }] : []),
    ...(pao || bph ? [{ to: '/dashboard/pengurus/pendaftar-rekrutmen', label: 'Pendaftar rekrutmen' }] : []),
    ...(huminkom ? [{ to: '/dashboard/pengurus/mitra', label: 'Sponsor dan mitra' }] : []),
    ...(huminkom ? [{ to: '/dashboard/pengurus/ajuan', label: 'Ajuan kerja sama' }] : []),
    ...(kwh || ketum ? [{ to: '/dashboard/pengurus/usaha', label: 'Kewirausahaan' }] : []),
    ...(bendum || ketum ? [{ to: '/dashboard/pengurus/dana', label: 'Penggalangan dana' }] : []),
    ...(bendum || ketum ? [{ to: '/dashboard/pengurus/keuangan', label: 'Keuangan kegiatan' }] : []),
    { to: '/dashboard/kendala', label: 'Laporan kendala' },
    ...(bidangSaja ? [] : [{ to: '/dashboard/laporan', label: 'Laporan berkala' }]),
  ]
  return [
    { id: 'adm', judul: 'Administrasi & Kegiatan', items: administrasi },
    { id: 'media', judul: 'Konten, Media & Bakat', items: kontenMedia },
    { id: 'org', judul: 'Organisasi & Keuangan', items: organisasiKeuangan },
  ].filter((g) => g.items.length > 0)
}

const grupSuperAdmin: MenuGroup[] = [
  {
    id: 'role',
    judul: 'Role',
    items: [
      { to: '/dashboard/admin/peran', label: 'Peran akun' },
      { to: '/dashboard/admin/role', label: 'Akses fitur' },
    ],
  },
  {
    id: 'sys',
    judul: 'Akun, Sistem & Laporan',
    items: [
      { to: '/dashboard/admin', label: 'Persetujuan akun' },
      { to: '/dashboard/admin/data', label: 'Data admin' },
      { to: '/dashboard/admin/faq', label: 'FAQ' },
      { to: '/dashboard/admin/anggota', label: 'Daftarkan anggota' },
      { to: '/dashboard/pengurus/struktur', label: 'Struktur pengurus' },
      { to: '/dashboard/pengurus/berita', label: 'Berita' },
      { to: '/dashboard/pengurus/agenda', label: 'Agenda' },
      { to: '/dashboard/pengurus/galeri', label: 'Galeri' },
      { to: '/dashboard/admin/log', label: 'Log login & akses' },
      { to: '/dashboard/laporan', label: 'Laporan berkala' },
      { to: '/dashboard/kendala', label: 'Laporan kendala' },
    ],
  },
]

const semuaGrupPengurus: MenuGroup[] = [
  {
    id: 'adm',
    judul: 'Administrasi & Kegiatan',
    items: [
      { to: '/dashboard/bidang', label: 'Dashboard bidang' },
      { to: '/dashboard/pengurus', label: 'Proposal' },
      { to: '/dashboard/pemeriksaan', label: 'Pemeriksaan proposal' },
      { to: '/dashboard/pengurus/proker', label: 'Program kerja' },
      { to: '/dashboard/pengurus/berita-acara', label: 'Berita acara' },
      { to: '/dashboard/arsip-berita-acara', label: 'Arsip berita acara' },
      { to: '/dashboard/arsip-dokumen', label: 'Arsip dokumen' },
      { to: '/dashboard/notulensi', label: 'Notulensi' },
      { to: '/dashboard/pengurus/dokumentasi', label: 'Folder dokumentasi' },
      { to: '/dashboard/pengurus/todo', label: 'To-do bidang' },
      { to: '/dashboard/kalender-proker', label: 'Kalender program kerja' },
    ],
  },
  {
    id: 'media',
    judul: 'Konten, Media & Bakat',
    items: [
      { to: '/dashboard/pengurus/berita', label: 'Berita' },
      { to: '/dashboard/pengurus/pengumuman', label: 'Pengumuman' },
      { to: '/dashboard/pengurus/agenda', label: 'Agenda' },
      { to: '/dashboard/pengurus/sosmed', label: 'Konten sosmed' },
      { to: '/dashboard/pengurus/asset-management', label: 'Asset management' },
      { to: '/dashboard/pengurus/surat', label: 'Surat masuk & keluar' },
      { to: '/dashboard/pengurus/aset', label: 'Pustaka aset' },
      { to: '/dashboard/pengurus/galeri', label: 'Galeri' },
      { to: '/dashboard/pengurus/aspirasi', label: 'BILAS' },
      { to: '/dashboard/pengurus/pesan-kontak', label: 'Pesan kontak' },
      { to: '/dashboard/pengurus/prestasi', label: 'Prestasi' },
      { to: '/dashboard/pengurus/publikasi', label: 'Publikasi' },
      { to: '/dashboard/pengurus/bakat', label: 'Data bakat' },
    ],
  },
  {
    id: 'org',
    judul: 'Organisasi & Keuangan',
    items: [
      { to: '/dashboard/pengurus/profil', label: 'Profil HMSI' },
      { to: '/dashboard/pengurus/struktur', label: 'Struktur pengurus' },
      { to: '/dashboard/pengurus/pemilihan', label: 'Pemilihan Ketum' },
      { to: '/dashboard/pengurus/rekrutmen', label: 'Open Recruitment' },
      { to: '/dashboard/pengurus/pendaftar-rekrutmen', label: 'Pendaftar rekrutmen' },
      { to: '/dashboard/pengurus/mitra', label: 'Sponsor dan mitra' },
      { to: '/dashboard/pengurus/ajuan', label: 'Ajuan kerja sama' },
      { to: '/dashboard/pengurus/usaha', label: 'Kewirausahaan' },
      { to: '/dashboard/pengurus/dana', label: 'Penggalangan dana' },
      { to: '/dashboard/pengurus/keuangan', label: 'Keuangan kegiatan' },
      { to: '/dashboard/kendala', label: 'Laporan kendala' },
      { to: '/dashboard/laporan', label: 'Laporan berkala' },
    ],
  },
]

const menusNonPengurus: Record<Exclude<Role, 'pengurus' | 'super_admin'>, MenuItem[]> = {
  anggota: [
    { to: '/dashboard/anggota/publikasi', label: 'Publikasi saya' },
    { to: '/dashboard/kendala', label: 'Laporan kendala' },
  ],
  admin: [
    { to: '/dashboard/admin', label: 'Persetujuan akun' },
    { to: '/dashboard/admin/faq', label: 'FAQ' },
    { to: '/dashboard/admin/anggota', label: 'Daftarkan anggota' },
    { to: '/dashboard/pengurus/pendaftar-rekrutmen', label: 'Pendaftar rekrutmen' },
    { to: '/dashboard/laporan', label: 'Laporan berkala' },
    { to: '/dashboard/kendala', label: 'Laporan kendala' },
  ],
  pembina: [
    { to: '/dashboard/pembina', label: 'Antrean pemeriksaan' },
    { to: '/dashboard/laporan', label: 'Laporan berkala' },
    { to: '/dashboard/kendala', label: 'Laporan kendala' },
    { to: '/dashboard/rencana-proker', label: 'Rencana proker' },
    { to: '/dashboard/arsip-berita-acara', label: 'Arsip berita acara' },
    { to: '/dashboard/arsip-dokumen', label: 'Arsip dokumen' },
    { to: '/dashboard/notulensi', label: 'Notulensi' },
  ],
  kaprodi: [
    { to: '/dashboard/kaprodi', label: 'Pemantauan & Validasi' },
    { to: '/dashboard/laporan', label: 'Laporan berkala' },
    { to: '/dashboard/kendala', label: 'Laporan kendala' },
    { to: '/dashboard/rencana-proker', label: 'Rencana proker' },
    { to: '/dashboard/kalender-proker', label: 'Kalender program kerja' },
    { to: '/dashboard/arsip-berita-acara', label: 'Arsip berita acara' },
    { to: '/dashboard/arsip-dokumen', label: 'Arsip dokumen' },
    { to: '/dashboard/notulensi', label: 'Notulensi' },
  ],
}

const semuaLabelMenu: Record<string, string> = Object.fromEntries([
  ...grupSuperAdmin.flatMap((g) => g.items.map((m) => [m.to, m.label] as const)),
  ...semuaGrupPengurus.flatMap((g) => g.items.map((m) => [m.to, m.label] as const)),
  ...Object.values(menusNonPengurus).flatMap((items) => items.map((m) => [m.to, m.label] as const)),
])

function saringGrupPengurus(aksesFitur: string[]): MenuGroup[] {
  const allowed = new Set(aksesFitur)
  return semuaGrupPengurus
    .map((g) => ({ ...g, items: g.items.filter((m) => allowed.has(m.to)) }))
    .filter((g) => g.items.length > 0)
}

function saringMenuBiasa(role: Exclude<Role, 'pengurus' | 'super_admin'>, aksesFitur?: string[]): MenuItem[] {
  const bawaan = menusNonPengurus[role]
  if (!Array.isArray(aksesFitur)) return bawaan
  const allowed = new Set(aksesFitur)
  const hasil = bawaan.filter((m) => allowed.has(m.to))
  const sudahAda = new Set(hasil.map((m) => m.to))
  for (const key of aksesFitur) {
    if (!sudahAda.has(key) && semuaLabelMenu[key]) {
      hasil.push({ to: key, label: semuaLabelMenu[key] })
      sudahAda.add(key)
    }
  }
  return hasil
}

export default function DashboardLayout() {
  const { t } = useBahasa()
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [terbuka, setTerbuka] = useState<Record<string, boolean>>({ role: true, sys: true, adm: true, media: true, org: true })

  if (!user?.role) return null

  const grupMenu =
    user.role === 'super_admin'
      ? grupSuperAdmin
      : user.role === 'pengurus'
        ? Array.isArray(user.aksesFitur)
          ? saringGrupPengurus(user.aksesFitur)
          : bangunGrupPengurus(user.jabatan, normKodeBidang(user.bidang))
        : null
  const itemsBiasa =
    user.role !== 'pengurus' && user.role !== 'super_admin'
      ? saringMenuBiasa(user.role, user.aksesFitur)
      : []

  const toggleGrup = (id: string) => setTerbuka((s) => ({ ...s, [id]: !s[id] }))

  return (
    <div className="flex min-h-screen flex-col bg-subtle md:flex-row">
      <aside className="flex min-w-0 flex-col gap-6 bg-ink p-4 text-[#c9ceda] md:min-h-screen md:w-64 md:p-6 print:hidden">
        <div className="flex items-center gap-2.5 text-white">
          <img src="/hmsi-logo.png" alt={t('Logo HMSI')} width="40" height="40" className="h-10 w-10 flex-none object-contain" />
          <div className="flex min-w-0 flex-col leading-tight">
            <span className="font-bold">HMSI</span>
            <span className="text-xs text-[#c9ceda]">{t('Panel')}{' '}{user.role === 'pengurus' && user.jabatan ? t(jabatanLabel[user.jabatan]) : t(roleLabel[user.role]).toLowerCase()}</span>
          </div>
        </div>

        <nav className="flex gap-1 overflow-x-auto pb-1 md:flex-col md:overflow-visible md:pb-0" aria-label={t('Menu dashboard')}>
          {grupMenu ? (
            grupMenu.map((g) => {
              const aktif = terbuka[g.id] ?? true
              return (
                <div key={g.id} className="flex flex-col gap-1 md:mb-2">
                  <button
                    type="button"
                    aria-expanded={aktif}
                    onClick={() => toggleGrup(g.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        toggleGrup(g.id)
                      }
                    }}
                    className="hidden cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[11px] font-bold tracking-wider text-[#9aa3b5] uppercase hover:bg-surface/5 hover:text-white md:flex"
                  >
                    <span>{t(g.judul)}</span>
                    <span aria-hidden="true">{aktif ? '▾' : '▸'}</span>
                  </button>
                  {aktif &&
                    g.items.map((m) => (
                      <NavLink
                        key={m.to}
                        to={m.to}
                        end
                        className={({ isActive }) =>
                          `flex min-h-10 shrink-0 items-center gap-3 whitespace-nowrap rounded-[10px] px-3 text-sm font-semibold no-underline ${isActive ? 'bg-brand-blue text-white' : 'text-[#c9ceda] hover:bg-surface/10'}`
                        }
                      >
                        <span className="h-2 w-2 rounded-full bg-current opacity-70" />
                        {t(m.label)}
                      </NavLink>
                    ))}
                </div>
              )
            })
          ) : (
            itemsBiasa.map((m) => (
              <NavLink
                key={m.to}
                to={m.to}
                end
                className={({ isActive }) =>
                  `flex min-h-11 shrink-0 items-center gap-3 whitespace-nowrap rounded-[10px] px-3 text-sm font-semibold no-underline ${isActive ? 'bg-brand-blue text-white' : 'text-[#c9ceda] hover:bg-surface/10'}`
                }
              >
                <span className="h-2 w-2 rounded-full bg-current opacity-70" />
                {t(m.label)}
              </NavLink>
            ))
          )}
        </nav>

        <div className="mt-auto flex flex-col gap-2 pt-2">
          <NavLink
            to="/dashboard/pengaturan"
            end
            className={({ isActive }) =>
              `flex min-h-10 shrink-0 items-center gap-3 whitespace-nowrap rounded-[10px] px-3 text-sm font-semibold no-underline ${isActive ? 'bg-brand-blue text-white' : 'text-[#c9ceda] hover:bg-surface/10'}`
            }
          >
            <span className="h-2 w-2 rounded-full bg-current opacity-70" />
            {t('Pengaturan')}
          </NavLink>
          <button
            type="button"
            aria-label={t('Keluar dari akun')}
            onClick={async () => {
              await signOut()
              navigate('/masuk', { replace: true })
            }}
            className="min-h-10 cursor-pointer rounded-lg border border-[#3a4152] bg-transparent font-semibold text-white hover:bg-surface/10"
          >
            {t('Keluar')}
          </button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-6 md:p-10 print:p-0">
        <div className="mb-6 flex justify-end print:hidden">
          <div className="flex items-center gap-3 rounded-xl border border-edge bg-surface px-3.5 py-2 text-[13px]">
            {user.fotoUrl ? (
              <img src={user.fotoUrl} alt={user.nama} className="h-9 w-9 shrink-0 rounded-full object-cover" />
            ) : (
              <div
                role="img"
                aria-label={t('Ikon pengguna')}
                style={{ backgroundColor: user.avatar || warnaIkonPeran[user.role] }}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white"
              >
                <UserIcon size={20} strokeWidth={2} />
              </div>
            )}
            <div className="flex min-w-0 flex-col">
              <span className="truncate font-bold text-fg">{user.nama}</span>
              <span className="text-xs leading-snug text-fg-muted">
                {peranTeks(user).split(' · ').map(t).join(' · ')}
                {user.bidang && user.bidang !== '-' ? ` · ${t(user.bidang)}` : ''}
                {user.departemen ? ` (${user.departemen})` : ''}
              </span>
            </div>
          </div>
        </div>
        <Outlet />
      </main>
    </div>
  )
}
