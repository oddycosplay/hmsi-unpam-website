import { useBahasa } from '../../lib/bahasa'
import { useEffect, useState } from 'react'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { api } from '../../lib/api'
import { BIDANG_BAKU, jabatanLabel, normKodeBidang, roleLabel, URUTAN_PERAN, type Jabatan, type KodeBidang, type Profile, type Role } from '../../lib/types'

// Khusus super admin: melihat semua akun yang disetujui dan mengatur perannya serta jabatannya.
export default function PeranAkun() {
  const { t } = useBahasa()
  const [rows, setRows] = useState<Profile[]>([])
  const [draf, setDraf] = useState<Record<string, Role>>({})
  // Jabatan yang sedang dipilih; string kosong berarti tanpa jabatan.
  const [drafJabatan, setDrafJabatan] = useState<Record<string, Jabatan | ''>>({})
  // Divisi yang sedang dipilih; string kosong berarti tanpa divisi.
  const [drafBidang, setDrafBidang] = useState<Record<string, KodeBidang | ''>>({})
  const [msg, setMsg] = useState('')
  const [memuat, setMemuat] = useState(true)
  const [sandi, setSandi] = useState<Record<string, string>>({})
  const [konfirmasiHapus, setKonfirmasiHapus] = useState<string | null>(null)

  // Hapus akun. Akun yang sudah punya riwayat hanya dinonaktifkan oleh server; pesannya mengikuti hasil itu.
  async function hapusAkun(p: Profile) {
    const r = await api<{ hasil: 'dihapus' | 'dinonaktifkan'; nama: string }>(`/admin/akun/${p.id}`, { method: 'DELETE' })
    setKonfirmasiHapus(null)
    if (!r.ok) return setMsg(r.data.error ?? t('Akun tidak dapat dihapus.'))
    setMsg(r.data.hasil === 'dihapus' ? `Akun ${p.nama} dihapus.` : `Akun ${p.nama} punya riwayat, jadi hanya dinonaktifkan dan tidak bisa masuk.`)
    await muat()
  }

  // Kata sandi lama tidak bisa dilihat (hanya disimpan sebagai hash). Di sini hanya bisa diganti.
  async function gantiKataSandi(p: Profile) {
    const password = sandi[p.id] ?? ''
    if (password.length < 8) {
      setMsg(`Kata sandi ${p.nama} minimal 8 karakter.`)
      return
    }
    const res = await api<{ ok: boolean }>(`/admin/akun/${p.id}/kata-sandi`, { method: 'PATCH', body: { password } })
    setMsg(res.ok ? `Kata sandi ${p.nama} sudah diganti.` : (res.data.error ?? t('Kata sandi tidak dapat diganti.')))
    if (res.ok) setSandi((s) => ({ ...s, [p.id]: '' }))
  }

  async function muat() {
    const res = await api<Profile[]>('/admin/akun')
    if (!res.ok) {
      setMsg(res.data.error ?? t('Daftar akun tidak dapat dimuat.'))
    } else {
      setRows(res.data as unknown as Profile[])
    }
    setMemuat(false)
  }

  useEffect(() => {
    void muat()
  }, [])

  // Peran dikirim lebih dulu, lalu jabatan. Peran yang berubah ke non-pengurus otomatis menghapus jabatan.
  async function simpan(p: Profile) {
    const role = draf[p.id]
    const jab = drafJabatan[p.id]
    const pesan: string[] = []
    let gagal = ''
    if (role && role !== p.role) {
      const res = await api<Profile>(`/admin/akun/${p.id}/peran`, { method: 'PATCH', body: { role } })
      if (res.ok) pesan.push(`Peran ${p.nama} diubah menjadi ${roleLabel[role]}.`)
      else gagal = res.data.error ?? 'Peran tidak dapat diubah.'
    }
    if (!gagal && jab !== undefined && (jab || null) !== (p.jabatan ?? null)) {
      const res = await api<Profile>(`/admin/akun/${p.id}/jabatan`, { method: 'PATCH', body: { jabatan: jab || null } })
      if (res.ok) pesan.push(jab ? `Jabatan ${p.nama} diubah menjadi ${jabatanLabel[jab]}.` : `Jabatan ${p.nama} dikosongkan.`)
      else gagal = res.data.error ?? 'Jabatan tidak dapat diubah.'
    }
    const bid = drafBidang[p.id]
    if (!gagal && bid !== undefined && bid !== normKodeBidang(p.bidang)) {
      const res = await api<Profile>(`/admin/akun/${p.id}/bidang`, { method: 'PATCH', body: { bidang: bid } })
      if (res.ok) pesan.push(bid ? `Divisi ${p.nama} diubah menjadi ${bid}.` : `Divisi ${p.nama} dikosongkan.`)
      else gagal = res.data.error ?? 'Divisi tidak dapat diubah.'
    }
    setMsg(gagal || pesan.join(' ') || t('Tidak ada perubahan.'))
    setDraf((d) => {
      const { [p.id]: _, ...sisa } = d
      return sisa
    })
    setDrafJabatan((d) => {
      const { [p.id]: _, ...sisa } = d
      return sisa
    })
    setDrafBidang((d) => {
      const { [p.id]: _, ...sisa } = d
      return sisa
    })
    await muat()
  }

  return (
    <>
      <PageTitle title={t("Peran Akun")} text={t("Super admin mengatur peran setiap akun. Urutannya: super admin, admin, pembina, kaprodi, lalu pengurus.")} />
      {msg && (
        <div role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">
          {msg && t(msg)}
        </div>
      )}
      <Card>
        {memuat ? (
          <p className="text-fg-muted">{t("Memuat...")}</p>
        ) : rows.length === 0 ? (
          <p className="py-8 text-center text-fg-muted">{t("Belum ada akun yang disetujui.")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1180px] border-separate border-spacing-x-4 text-sm whitespace-nowrap">
              <thead>
                <tr className="border-b border-edge text-left text-xs tracking-wide text-fg-muted">
                  <th className="py-2.5">{t("AKUN")}</th>
                  <th>{t("PERAN SAAT INI")}</th>
                  <th>{t("DIVISI")}</th>
                  <th>{t("JABATAN")}</th>
                  <th>{t("STATUS ANGGOTA")}</th>
                  <th>{t("PERAN BARU")}</th>
                  <th>{t("KATA SANDI")}</th>
                  <th />
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.id} className="border-b border-[#f1f2f5]">
                    <td className="py-3.5">
                      <b>{p.nama}</b>
                      <div className="text-[13px] text-fg-muted">{p.email}</div>
                    </td>
                    <td>
                      <Chip tone="gray">{p.role ? t(roleLabel[p.role]) : '-'}</Chip>
                    </td>
                    <td>
                      <label htmlFor={`bidang-${p.id}`} className="sr-only">
                        {t('Divisi untuk')}{' '}{p.nama}
                      </label>
                      <select
                        id={`bidang-${p.id}`}
                        value={drafBidang[p.id] ?? normKodeBidang(p.bidang)}
                        onChange={(e) => setDrafBidang((d) => ({ ...d, [p.id]: e.target.value as KodeBidang | '' }))}
                        className="h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3"
                      >
                        <option value="">{t("Tanpa divisi")}</option>
                        {BIDANG_BAKU.map((b) => (
                          <option key={b.kode} value={b.kode}>
                            {b.singkat}
                          </option>
                        ))}
                      </select>
                      {p.departemen && <div className="mt-1 text-xs text-fg-muted">{p.departemen}</div>}
                    </td>
                    <td>
                      <label htmlFor={`jabatan-${p.id}`} className="sr-only">
                        {t('Jabatan untuk')}{' '}{p.nama}
                      </label>
                      <select
                        id={`jabatan-${p.id}`}
                        value={drafJabatan[p.id] ?? p.jabatan ?? ''}
                        onChange={(e) => setDrafJabatan((d) => ({ ...d, [p.id]: e.target.value as Jabatan | '' }))}
                        className="h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3"
                      >
                        <option value="">{t("Tanpa jabatan")}</option>
                        {(Object.keys(jabatanLabel) as Jabatan[]).map((j) => (
                          <option key={j} value={j}>
                            {t(jabatanLabel[j])}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <label htmlFor={`status-anggota-${p.id}`} className="sr-only">
                        {t('Status keanggotaan untuk')}{' '}{p.nama}
                      </label>
                      <select
                        id={`status-anggota-${p.id}`}
                        value={p.statusAnggota ?? 'aktif'}
                        onChange={async (e) => {
                          const r = await api(`/admin/akun/${p.id}/status-anggota`, { method: 'PATCH', body: { statusAnggota: e.target.value } })
                          setMsg(r.ok ? `Status keanggotaan ${p.nama} diubah.` : (r.data.error ?? t('Status gagal diubah.')))
                          await muat()
                        }}
                        className="h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3"
                      >
                        <option value="aktif">{t("Aktif")}</option>
                        <option value="nonaktif">{t("Nonaktif")}</option>
                        <option value="demisioner">{t("Demisioner")}</option>
                      </select>
                    </td>
                    <td>
                      <label htmlFor={`peran-${p.id}`} className="sr-only">
                        {t('Peran baru untuk')}{' '}{p.nama}
                      </label>
                      <select
                        id={`peran-${p.id}`}
                        value={draf[p.id] ?? p.role ?? ''}
                        onChange={(e) => setDraf((d) => ({ ...d, [p.id]: e.target.value as Role }))}
                        className="h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3"
                      >
                        {URUTAN_PERAN.map((r) => (
                          <option key={r} value={r}>
                            {t(roleLabel[r])}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <div className="flex flex-nowrap items-center gap-3">
                        <label htmlFor={`sandi-${p.id}`} className="sr-only">
                          {t('Kata sandi baru untuk')}{' '}{p.nama}
                        </label>
                        <input
                          id={`sandi-${p.id}`}
                          type="password"
                          autoComplete="new-password"
                          minLength={8}
                          value={sandi[p.id] ?? ''}
                          onChange={(e) => setSandi((s) => ({ ...s, [p.id]: e.target.value }))}
                          placeholder={t("Kata sandi baru")}
                          className="h-11 w-36 rounded-[10px] border border-[#9aa1b0] bg-surface px-3"
                        />
                        <button
                          type="button"
                          onClick={() => gantiKataSandi(p)}
                          className="min-h-11 cursor-pointer whitespace-nowrap rounded-xl border-2 border-ink bg-surface px-4 font-bold text-fg"
                        >
                          {t('Ganti kata sandi')}
                        </button>
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => simpan(p)}
                        disabled={
                          (!draf[p.id] || draf[p.id] === p.role) &&
                          (drafJabatan[p.id] === undefined || (drafJabatan[p.id] || null) === (p.jabatan ?? null)) &&
                          (drafBidang[p.id] === undefined || drafBidang[p.id] === normKodeBidang(p.bidang))
                        }
                        className="min-h-11 cursor-pointer rounded-xl bg-brand-blue px-4 font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {t('Simpan')}
                      </button>
                    </td>
                    <td>
                      {p.role === 'super_admin' ? null : konfirmasiHapus === p.id ? (
                        <span className="flex items-center gap-2">
                          <button type="button" onClick={() => hapusAkun(p)} className="min-h-11 cursor-pointer rounded-lg bg-[#a3162b] px-3 text-sm font-bold text-white">{t("Ya, hapus")}</button>
                          <button type="button" onClick={() => setKonfirmasiHapus(null)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-3 text-sm font-bold">{t("Batal")}</button>
                        </span>
                      ) : (
                        <button type="button" onClick={() => setKonfirmasiHapus(p.id)} className="min-h-11 cursor-pointer rounded-lg border border-[#a3162b] bg-surface px-3 text-sm font-bold text-[#a3162b]">{t("Hapus")}</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  )
}
