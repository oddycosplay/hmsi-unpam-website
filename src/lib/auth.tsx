import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api } from './api'
import type { AccountStatus, Jabatan, Profile, Role, SignUpInput } from './types'

type Result = { error?: string }

interface AuthValue {
  loading: boolean
  user: Profile | null
  signIn: (email: string, password: string) => Promise<Result>
  signUp: (input: SignUpInput) => Promise<Result & { verifyEmail?: boolean }>
  signOut: () => Promise<void>
  updatePengaturan: (input: { nama?: string; username?: string; nim?: string; avatar?: string; passwordLama?: string; passwordBaru?: string }) => Promise<Result>
  uploadFotoProfil: (file: File) => Promise<Result>
  hapusFotoProfil: () => Promise<Result>
  requestReset: (email: string) => Promise<Result & { devLink?: string }>
  resetPassword: (token: string, password: string) => Promise<Result>
  listProfiles: (status: AccountStatus) => Promise<Profile[]>
  decide: (id: string, approve: boolean, role?: Role, alasan?: string, jabatan?: Jabatan | null, bidang?: string, departemen?: string, nim?: string) => Promise<Result>
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    void api<Profile>('/auth/me').then((r) => {
      if (!active) return
      setUser(r.ok && r.data ? r.data : null)
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [])

  const signIn = useCallback<AuthValue['signIn']>(async (email, password) => {
    const r = await api<Profile>('/auth/login', { body: { email, password } })
    if (!r.ok) return { error: r.data.error ?? 'Gagal masuk.' }
    setUser(r.data)
    return {}
  }, [])

  const value = useMemo<AuthValue>(
    () => ({
      loading,
      user,
      signIn,

      async signUp(input) {
        const r = await api<{ verifyEmail?: boolean }>('/auth/register', { body: input })
        return r.ok ? { verifyEmail: r.data.verifyEmail } : { error: r.data.error ?? 'Pendaftaran gagal.' }
      },

      async signOut() {
        await api('/auth/logout', { method: 'POST', body: {} })
        setUser(null)
      },

      async updatePengaturan(input) {
        const r = await api<Profile>('/auth/pengaturan', { method: 'PATCH', body: input })
        if (!r.ok) return { error: r.data.error ?? 'Pengaturan akun gagal disimpan.' }
        setUser(r.data)
        return {}
      },

      async uploadFotoProfil(file) {
        const resp = await fetch('/api/auth/pengaturan/foto', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': file.type || 'application/octet-stream' },
          body: file,
        })
        const data = (await resp.json().catch(() => ({}))) as Profile & { error?: string }
        if (!resp.ok) return { error: data.error ?? 'Foto profil gagal diunggah.' }
        setUser(data)
        return {}
      },

      async hapusFotoProfil() {
        const r = await api<Profile>('/auth/pengaturan/foto', { method: 'DELETE' })
        if (!r.ok) return { error: r.data.error ?? 'Foto profil gagal dihapus.' }
        setUser(r.data)
        return {}
      },

      async requestReset(email) {
        const r = await api<{ devLink?: string }>('/auth/forgot', { body: { email } })
        return r.ok ? { devLink: r.data.devLink } : { error: r.data.error ?? 'Permintaan gagal.' }
      },

      async resetPassword(token, password) {
        const r = await api('/auth/reset', { body: { token, password } })
        return r.ok ? {} : { error: r.data.error ?? 'Gagal mengubah kata sandi.' }
      },

      async listProfiles(status) {
        const r = await api<Profile[]>(`/admin/profiles?status=${status}`)
        return r.ok && Array.isArray(r.data) ? r.data : []
      },

      async decide(id, approve, role, alasan, jabatan, bidang, departemen, nim) {
        const r = await api<Profile>(`/admin/profiles/${id}/decide`, {
          body: approve
            ? {
                approve: true,
                role,
                jabatan: role === 'pengurus' ? (jabatan ?? null) : null,
                ...(bidang !== undefined ? { bidang } : {}),
                ...(departemen !== undefined ? { departemen } : {}),
                ...(nim !== undefined ? { nim } : {}),
              }
            : { approve: false, alasan },
        })
        return r.ok ? {} : { error: r.data.error ?? 'Keputusan gagal disimpan.' }
      },
    }),
    [loading, user, signIn],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return ctx
}
