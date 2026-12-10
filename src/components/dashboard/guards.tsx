import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../lib/auth'
import type { Role } from '../../lib/types'
import { useBahasa } from '../../lib/bahasa'

export function RequireAuth() {
  const { t } = useBahasa()
  const { user, loading } = useAuth()
  if (loading) return <p className="p-10 text-fg-muted">{t('Memuat...')}</p>
  if (!user || user.status !== 'approved' || !user.role) return <Navigate to="/masuk" replace />
  return <Outlet />
}

export function RequireRole({ role, strict = false }: { role: Role | Role[]; strict?: boolean }) {
  const { user } = useAuth()
  const boleh = Array.isArray(role) ? role : [role]
  // Super admin ikut semua halaman yang diizinkan untuk admin dan pengurus kecuali bila strict=true.
  const cocok = !!user?.role && (boleh.includes(user.role) || (!strict && user.role === 'super_admin' && (boleh.includes('admin') || boleh.includes('pengurus'))))
  if (!cocok) return <Navigate to="/dashboard" replace />
  return <Outlet />
}

export function DashboardHome() {
  const { user } = useAuth()
  const tujuan =
    user?.role === 'super_admin'
      ? 'admin'
      : user?.role === 'anggota'
        ? 'anggota/publikasi'
        : user?.role === 'pengurus'
          ? 'bidang'
          : (user?.role ?? '')
  return <Navigate to={`/dashboard/${tujuan}`} replace />
}
