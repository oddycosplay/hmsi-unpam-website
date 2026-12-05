import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import type { Profile } from '../../lib/types'
import DashboardLayout from './DashboardLayout'

const authMock = vi.hoisted(() => ({ user: null as Partial<Profile> | null }))

vi.mock('../../lib/auth', () => ({
  useAuth: () => ({ user: authMock.user, signOut: vi.fn() }),
}))

function pengurus(overrides: Partial<Profile>): Partial<Profile> {
  return { id: 'u1', nama: 'Nama Uji', role: 'pengurus', bidang: 'BPH', ...overrides }
}

function renderLayout() {
  return render(
    <MemoryRouter initialEntries={['/dashboard/pengurus']}>
      <Routes>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route path="pengurus" element={<p>isi halaman</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('DashboardLayout', () => {
  describe('when the pengurus holds the ketum jabatan', () => {
    it('shows Ketua Umum in the panel header', () => {
      authMock.user = pengurus({ jabatan: 'ketum', nama: 'Ketua Umum Uji' })

      renderLayout()

      expect(screen.getByText('Panel Ketua Umum')).toBeInTheDocument()
    })

    it('shows the account name in the account card', () => {
      authMock.user = pengurus({ jabatan: 'ketum', nama: 'Ketua Umum Uji' })

      renderLayout()

      expect(screen.getByText('Ketua Umum Uji')).toBeInTheDocument()
    })

    it('shows the pemeriksaan proposal menu', () => {
      authMock.user = pengurus({ jabatan: 'ketum' })

      renderLayout()

      expect(screen.getByRole('link', { name: 'Pemeriksaan proposal' })).toBeInTheDocument()
    })
  })

  describe('when the pengurus holds no jabatan', () => {
    it('hides the pemeriksaan proposal menu', () => {
      authMock.user = pengurus({ jabatan: undefined, bidang: 'PA' })

      renderLayout()

      expect(screen.queryByRole('link', { name: 'Pemeriksaan proposal' })).not.toBeInTheDocument()
    })

    it('shows the generic pengurus panel label', () => {
      authMock.user = pengurus({ jabatan: undefined, bidang: 'PA' })

      renderLayout()

      expect(screen.getByText('Panel pengurus')).toBeInTheDocument()
    })
  })
})

describe('DashboardLayout menu per jabatan', () => {
  it('shows the program kerja menu for the ketum as monitoring', () => {
    authMock.user = pengurus({ jabatan: 'ketum' })
    renderLayout()
    expect(screen.getByRole('link', { name: 'Program kerja' })).toBeInTheDocument()
  })

  it('hides the arsip and notulensi menus for the ketum', () => {
    authMock.user = pengurus({ jabatan: 'ketum' })
    renderLayout()
    expect(screen.queryByRole('link', { name: 'Arsip dokumen' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Notulensi' })).not.toBeInTheDocument()
  })

  it('shows the arsip and notulensi menus for the sekum', () => {
    authMock.user = pengurus({ jabatan: 'sekum' })
    renderLayout()
    expect(screen.getByRole('link', { name: 'Arsip dokumen' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Notulensi' })).toBeInTheDocument()
  })

  it('shows the folder dokumentasi menu for a kepala bidang', () => {
    authMock.user = pengurus({ jabatan: undefined, bidang: 'HUMINKOM' })
    renderLayout()
    expect(screen.getByRole('link', { name: 'Folder dokumentasi' })).toBeInTheDocument()
  })

  it('treats the kepala_bidang jabatan like a kepala bidang without jabatan', () => {
    authMock.user = pengurus({ jabatan: 'kepala_bidang', bidang: 'MB' })
    renderLayout()
    expect(screen.getByRole('link', { name: 'Folder dokumentasi' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Pemeriksaan proposal' })).not.toBeInTheDocument()
  })

  it('shows the folder dokumentasi menu for a wakil sekretaris bidang', () => {
    authMock.user = pengurus({ jabatan: 'wakil_kabid', bidang: 'PA' })
    renderLayout()
    expect(screen.getByRole('link', { name: 'Folder dokumentasi' })).toBeInTheDocument()
  })

  it('hides the folder dokumentasi menu for the ketum', () => {
    authMock.user = pengurus({ jabatan: 'ketum' })
    renderLayout()
    expect(screen.queryByRole('link', { name: 'Folder dokumentasi' })).not.toBeInTheDocument()
  })
})

describe('DashboardLayout dashboard bidang', () => {
  it('hides the dashboard bidang menu for the ketum', () => {
    authMock.user = pengurus({ jabatan: 'ketum' })
    renderLayout()
    expect(screen.queryByRole('link', { name: 'Dashboard bidang' })).not.toBeInTheDocument()
  })
})

describe('DashboardLayout super_admin menu bersih dengan Role', () => {
  it('displays Role group (Peran akun & Akses fitur) and clean super_admin menus without pengurus groups', () => {
    authMock.user = { id: 'sa1', nama: 'Super Admin Uji', role: 'super_admin', bidang: 'HUMINKOM' }
    renderLayout()

    expect(screen.getByText('Panel super admin')).toBeInTheDocument()
    expect(screen.getByText('Role')).toBeInTheDocument()
    expect(screen.getByText('Akun, Sistem & Laporan')).toBeInTheDocument()

    expect(screen.queryByText('Administrasi & Kegiatan')).not.toBeInTheDocument()
    expect(screen.queryByText('Konten, Media & Bakat')).not.toBeInTheDocument()
    expect(screen.queryByText('Organisasi & Keuangan')).not.toBeInTheDocument()

    const peranLink = screen.getByRole('link', { name: 'Peran akun' })
    const aksesLink = screen.getByRole('link', { name: 'Akses fitur' })
    expect(peranLink).toHaveAttribute('href', '/dashboard/admin/peran')
    expect(aksesLink).toHaveAttribute('href', '/dashboard/admin/role')

    for (const label of [
      'Peran akun',
      'Akses fitur',
      'Persetujuan akun',
      'Data admin',
      'FAQ',
      'Daftarkan anggota',
      'Struktur pengurus',
      'Berita',
      'Agenda',
      'Galeri',
      'Log login & akses',
      'Laporan berkala',
      'Laporan kendala',
    ]) {
      expect(screen.getByRole('link', { name: label })).toBeInTheDocument()
    }
    expect(screen.queryByRole('link', { name: 'Pesan kontak' })).not.toBeInTheDocument()
  })
})

describe('DashboardLayout dynamic aksesFitur filtering', () => {
  it('filters admin sidebar items based on user.aksesFitur', () => {
    authMock.user = {
      id: 'adm1',
      nama: 'Admin Uji',
      role: 'admin',
      aksesFitur: ['/dashboard/admin', '/dashboard/laporan'],
    }
    renderLayout()

    expect(screen.getByRole('link', { name: 'Persetujuan akun' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Laporan berkala' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'FAQ' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Daftarkan anggota' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Laporan kendala' })).not.toBeInTheDocument()
  })

  it('filters pengurus sidebar groups and items based on user.aksesFitur', () => {
    authMock.user = pengurus({
      jabatan: undefined,
      bidang: 'PA',
      aksesFitur: ['/dashboard/pengurus', '/dashboard/pengurus/berita'],
    })
    renderLayout()

    expect(screen.getByRole('link', { name: 'Proposal' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Berita' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Program kerja' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Laporan kendala' })).not.toBeInTheDocument()
    expect(screen.queryByText('Organisasi & Keuangan')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Pengaturan' })).toHaveAttribute('href', '/dashboard/pengaturan')
  })

  it('shows Pengaturan menu for all roles including admin, pembina, kaprodi, anggota, and super_admin', () => {
    for (const role of ['super_admin', 'admin', 'pembina', 'kaprodi', 'pengurus', 'anggota'] as const) {
      authMock.user = { id: `u-${role}`, nama: `Uji ${role}`, role }
      const { unmount } = renderLayout()
      expect(screen.getByRole('link', { name: 'Pengaturan' })).toHaveAttribute('href', '/dashboard/pengaturan')
      unmount()
    }
  })
})
