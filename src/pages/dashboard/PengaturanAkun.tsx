import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { Card, PageTitle } from '../../components/dashboard/bits'
import { UserIcon } from '../../components/icons/UserIcon'
import { useAuth } from '../../lib/auth'
import { useBahasa } from '../../lib/bahasa'
import { peranTeks } from '../../lib/types'

const PILIHAN_AVATAR = [
  { hex: '#D7263D', label: 'Merah HMSI' },
  { hex: '#1E40AF', label: 'Biru' },
  { hex: '#14532D', label: 'Hijau' },
  { hex: '#B45309', label: 'Emas' },
  { hex: '#7C3AED', label: 'Ungu' },
  { hex: '#0E1116', label: 'Gelap' },
]

export default function PengaturanAkun() {
  const { t } = useBahasa()
  const { user, updatePengaturan, uploadFotoProfil, hapusFotoProfil } = useAuth()

  const [nama, setNama] = useState('')
  const [username, setUsername] = useState('')
  const [nim, setNim] = useState('')
  const [menyimpanProfil, setMenyimpanProfil] = useState(false)
  const [pesanProfil, setPesanProfil] = useState<{ tipe: 'ok' | 'err'; teks: string } | null>(null)
  const [menyimpanMedia, setMenyimpanMedia] = useState(false)
  const [pesanMedia, setPesanMedia] = useState<{ tipe: 'ok' | 'err'; teks: string } | null>(null)

  const [passwordLama, setPasswordLama] = useState('')
  const [passwordBaru, setPasswordBaru] = useState('')
  const [konfirmasiPassword, setKonfirmasiPassword] = useState('')
  const [menyimpanSandi, setMenyimpanSandi] = useState(false)
  const [pesanSandi, setPesanSandi] = useState<{ tipe: 'ok' | 'err'; teks: string } | null>(null)

  useEffect(() => {
    if (!user) return
    setNama(user.nama ?? '')
    setUsername(user.username ?? '')
    setNim(user.nim ?? '')
  }, [user])

  if (!user) return null

  async function simpanProfil(e: FormEvent) {
    e.preventDefault()
    setPesanProfil(null)
    setMenyimpanProfil(true)
    const res = await updatePengaturan({
      nama: nama.trim(),
      ...(username.trim() ? { username: username.trim().toLowerCase() } : {}),
      nim: nim.trim(),
    })
    setMenyimpanProfil(false)
    if (res.error) setPesanProfil({ tipe: 'err', teks: res.error })
    else setPesanProfil({ tipe: 'ok', teks: t('Pengaturan profil akun berhasil disimpan.') })
  }

  async function simpanKataSandi(e: FormEvent) {
    e.preventDefault()
    setPesanSandi(null)
    if (passwordBaru.length < 8) {
      setPesanSandi({ tipe: 'err', teks: t('Kata sandi baru minimal 8 karakter.') })
      return
    }
    if (passwordBaru !== konfirmasiPassword) {
      setPesanSandi({ tipe: 'err', teks: t('Konfirmasi kata sandi baru tidak cocok.') })
      return
    }
    setMenyimpanSandi(true)
    const res = await updatePengaturan({ passwordLama, passwordBaru })
    setMenyimpanSandi(false)
    if (res.error) {
      setPesanSandi({ tipe: 'err', teks: res.error })
      return
    }
    setPasswordLama('')
    setPasswordBaru('')
    setKonfirmasiPassword('')
    setPesanSandi({ tipe: 'ok', teks: t('Kata sandi berhasil diperbarui.') })
  }

  async function unggahFoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setPesanMedia(null)
    setMenyimpanMedia(true)
    const res = await uploadFotoProfil(file)
    setMenyimpanMedia(false)
    if (res.error) setPesanMedia({ tipe: 'err', teks: res.error })
    else setPesanMedia({ tipe: 'ok', teks: t('Foto profil berhasil diperbarui.') })
  }

  async function hapusFoto() {
    setPesanMedia(null)
    setMenyimpanMedia(true)
    const res = await hapusFotoProfil()
    setMenyimpanMedia(false)
    if (res.error) setPesanMedia({ tipe: 'err', teks: res.error })
    else setPesanMedia({ tipe: 'ok', teks: t('Foto profil dihapus, kembali menggunakan avatar.') })
  }

  async function pilihAvatar(hex: string) {
    setPesanMedia(null)
    setMenyimpanMedia(true)
    const res = await updatePengaturan({ avatar: hex })
    setMenyimpanMedia(false)
    if (res.error) setPesanMedia({ tipe: 'err', teks: res.error })
    else setPesanMedia({ tipe: 'ok', teks: t('Warna avatar berhasil diperbarui.') })
  }

  return (
    <div className="flex flex-col gap-6">
      <PageTitle
        title={t('Pengaturan Akun')}
        text={t('Kelola foto profil, avatar, informasi pribadi, dan kata sandi akun Anda.')}
      />

      <Card>
        <h2 className="mb-3 font-display text-lg font-bold text-fg">{t('Foto Profil & Avatar')}</h2>
        {pesanMedia && (
          <div
            role="status"
            className={`mb-4 rounded-xl px-4 py-3 text-sm font-semibold ${
              pesanMedia.tipe === 'ok' ? 'bg-[#e8eefb] text-[#1e3a8a]' : 'bg-[#fde8ea] text-[#9f1239]'
            }`}
          >
            {pesanMedia.teks}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-6">
          {user.fotoUrl ? (
            <img src={user.fotoUrl} alt={user.nama} className="h-20 w-20 shrink-0 rounded-full border border-edge object-cover" />
          ) : (
            <div
              role="img"
              aria-label={t('Pratinjau avatar')}
              style={{ backgroundColor: user.avatar || '#1E40AF' }}
              className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full text-white"
            >
              <UserIcon size={36} strokeWidth={2} />
            </div>
          )}
          <div className="flex flex-1 flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex min-h-10 cursor-pointer items-center rounded-xl bg-brand-blue px-4 text-sm font-bold text-white">
                {menyimpanMedia ? t('Memproses...') : t('Ganti foto profil')}
                <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="hidden" disabled={menyimpanMedia} onChange={unggahFoto} />
              </label>
              {user.fotoUrl && (
                <button
                  type="button"
                  disabled={menyimpanMedia}
                  onClick={hapusFoto}
                  className="min-h-10 cursor-pointer rounded-xl border border-edge bg-surface px-4 text-sm font-bold text-fg hover:bg-subtle disabled:opacity-60"
                >
                  {t('Hapus foto')}
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-fg-muted">{t('Warna avatar (saat tanpa foto):')}</span>
              {PILIHAN_AVATAR.map((item) => {
                const aktif = (user.avatar || '').toLowerCase() === item.hex.toLowerCase()
                return (
                  <button
                    key={item.hex}
                    type="button"
                    disabled={menyimpanMedia}
                    aria-label={item.label}
                    title={item.label}
                    onClick={() => void pilihAvatar(item.hex)}
                    style={{ backgroundColor: item.hex }}
                    className={`h-7 w-7 cursor-pointer rounded-full border-2 ${aktif ? 'border-fg ring-2 ring-brand-blue ring-offset-2' : 'border-white'}`}
                  />
                )
              })}
            </div>
            <span className="text-xs text-fg-muted">{t('Format PNG, JPEG, WebP, GIF, atau SVG. Maksimal 10 MB (otomatis dikompres ke WebP).')}</span>
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="mb-3 font-display text-lg font-bold text-fg">{t('Informasi Peran & Keanggotaan')}</h2>
        <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-edge bg-subtle px-4 py-3">
            <span className="block text-xs font-semibold text-fg-muted">{t('Email')}</span>
            <span className="font-bold text-fg">{user.email}</span>
          </div>
          <div className="rounded-xl border border-edge bg-subtle px-4 py-3">
            <span className="block text-xs font-semibold text-fg-muted">{t('Peran & Jabatan')}</span>
            <span className="font-bold text-fg">{peranTeks(user).split(' · ').map(t).join(' · ')}</span>
          </div>
          <div className="rounded-xl border border-edge bg-subtle px-4 py-3">
            <span className="block text-xs font-semibold text-fg-muted">{t('Bidang / Departemen')}</span>
            <span className="font-bold text-fg">
              {user.bidang && user.bidang !== '-' ? t(user.bidang) : '-'}
              {user.departemen ? ` (${user.departemen})` : ''}
            </span>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 font-display text-lg font-bold text-fg">{t('Profil Akun')}</h2>
          {pesanProfil && (
            <div
              role="status"
              className={`mb-4 rounded-xl px-4 py-3 text-sm font-semibold ${
                pesanProfil.tipe === 'ok' ? 'bg-[#e8eefb] text-[#1e3a8a]' : 'bg-[#fde8ea] text-[#9f1239]'
              }`}
            >
              {pesanProfil.teks}
            </div>
          )}
          <form onSubmit={simpanProfil} className="flex flex-col gap-4 text-sm">
            <label className="flex flex-col gap-1.5 font-semibold text-fg">
              {t('Nama lengkap')}
              <input
                type="text"
                required
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                className="min-h-11 rounded-xl border border-edge bg-surface px-3.5 text-fg focus:border-brand-blue focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5 font-semibold text-fg">
              {t('Username')}
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="contoh: andre_hmsi"
                className="min-h-11 rounded-xl border border-edge bg-surface px-3.5 text-fg focus:border-brand-blue focus:outline-none"
              />
              <span className="text-xs font-normal text-fg-muted">{t('3–20 karakter: huruf kecil, angka, atau garis bawah.')}</span>
            </label>
            <label className="flex flex-col gap-1.5 font-semibold text-fg">
              {t('NIM')}
              <input
                type="text"
                required
                value={nim}
                onChange={(e) => setNim(e.target.value)}
                className="min-h-11 rounded-xl border border-edge bg-surface px-3.5 text-fg focus:border-brand-blue focus:outline-none"
              />
            </label>
            <button
              type="submit"
              disabled={menyimpanProfil}
              className="mt-1 min-h-11 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60"
            >
              {menyimpanProfil ? t('Menyimpan...') : t('Simpan profil')}
            </button>
          </form>
        </Card>

        <Card>
          <h2 className="mb-4 font-display text-lg font-bold text-fg">{t('Ubah Kata Sandi')}</h2>
          {pesanSandi && (
            <div
              role="status"
              className={`mb-4 rounded-xl px-4 py-3 text-sm font-semibold ${
                pesanSandi.tipe === 'ok' ? 'bg-[#e8eefb] text-[#1e3a8a]' : 'bg-[#fde8ea] text-[#9f1239]'
              }`}
            >
              {pesanSandi.teks}
            </div>
          )}
          <form onSubmit={simpanKataSandi} className="flex flex-col gap-4 text-sm">
            <label className="flex flex-col gap-1.5 font-semibold text-fg">
              {t('Kata sandi saat ini')}
              <input
                type="password"
                required
                value={passwordLama}
                onChange={(e) => setPasswordLama(e.target.value)}
                className="min-h-11 rounded-xl border border-edge bg-surface px-3.5 text-fg focus:border-brand-blue focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5 font-semibold text-fg">
              {t('Kata sandi baru')}
              <input
                type="password"
                required
                minLength={8}
                value={passwordBaru}
                onChange={(e) => setPasswordBaru(e.target.value)}
                className="min-h-11 rounded-xl border border-edge bg-surface px-3.5 text-fg focus:border-brand-blue focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5 font-semibold text-fg">
              {t('Konfirmasi kata sandi baru')}
              <input
                type="password"
                required
                minLength={8}
                value={konfirmasiPassword}
                onChange={(e) => setKonfirmasiPassword(e.target.value)}
                className="min-h-11 rounded-xl border border-edge bg-surface px-3.5 text-fg focus:border-brand-blue focus:outline-none"
              />
            </label>
            <button
              type="submit"
              disabled={menyimpanSandi}
              className="mt-1 min-h-11 cursor-pointer rounded-xl border-2 border-ink bg-surface px-5 font-bold text-fg hover:bg-subtle disabled:opacity-60"
            >
              {menyimpanSandi ? t('Memperbarui...') : t('Perbarui kata sandi')}
            </button>
          </form>
        </Card>
      </div>
    </div>
  )
}
