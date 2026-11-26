import { useEffect, useMemo, useState } from 'react'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { api } from '../../lib/api'
import { useBahasa } from '../../lib/bahasa'

interface TargetRoleItem {
  key: string
  label: string
  grup: string
  deskripsi: string
}

interface FiturItem {
  key: string
  label: string
  kategori: string
  route: string
  deskripsi: string
}

interface AksesFiturResponse {
  targets: TargetRoleItem[]
  fitur: FiturItem[]
  defaults: Record<string, string[]>
  matrix: Record<string, Record<string, boolean>>
}

interface UpdateAksesResponse {
  ok: boolean
  targetKey: string
  akses: Record<string, boolean>
}

const URUTAN_KATEGORI = [
  'Manajemen Akun & Sistem',
  'Administrasi & Proposal',
  'Konten & Media',
  'Organisasi & Keuangan',
]

export default function AksesFitur() {
  const { t } = useBahasa()
  const [targets, setTargets] = useState<TargetRoleItem[]>([])
  const [fitur, setFitur] = useState<FiturItem[]>([])
  const [defaults, setDefaults] = useState<Record<string, string[]>>({})
  const [matrix, setMatrix] = useState<Record<string, Record<string, boolean>>>({})
  const [draf, setDraf] = useState<Record<string, Record<string, boolean>>>({})
  const [selectedTarget, setSelectedTarget] = useState<string>('')
  const [memuat, setMemuat] = useState(true)
  const [menyimpan, setMenyimpan] = useState(false)
  const [mereset, setMereset] = useState(false)
  const [msg, setMsg] = useState<{ tipe: 'info' | 'error'; teks: string } | null>(null)

  async function muat() {
    setMemuat(true)
    const res = await api<AksesFiturResponse>('/admin/akses-fitur')
    if (!res.ok) {
      setMsg({ tipe: 'error', teks: res.data.error ?? t('Daftar akses fitur tidak dapat dimuat.') })
      setMemuat(false)
      return
    }
    const { targets: tList, fitur: fList, defaults: defs, matrix: mat } = res.data
    setTargets(tList)
    setFitur(fList)
    setDefaults(defs)
    setMatrix(mat)
    setDraf(structuredClone(mat))
    setSelectedTarget((prev) => (prev && tList.some((x) => x.key === prev) ? prev : (tList[0]?.key ?? '')))
    setMemuat(false)
  }

  useEffect(() => {
    void muat()
  }, [])

  const fiturPerKategori = useMemo(() => {
    const map = new Map<string, FiturItem[]>()
    for (const k of URUTAN_KATEGORI) map.set(k, [])
    for (const item of fitur) {
      const list = map.get(item.kategori) ?? []
      list.push(item)
      map.set(item.kategori, list)
    }
    return Array.from(map.entries()).filter(([, items]) => items.length > 0)
  }, [fitur])

  const targetAktif = useMemo(
    () => targets.find((x) => x.key === selectedTarget) ?? null,
    [targets, selectedTarget],
  )

  const aksesSaatIni = draf[selectedTarget] ?? {}
  const aksesTersimpan = matrix[selectedTarget] ?? {}
  const defaultSet = useMemo(() => new Set(defaults[selectedTarget] ?? []), [defaults, selectedTarget])

  const adaPerubahan = useMemo(() => {
    if (!selectedTarget) return false
    return fitur.some((f) => Boolean(aksesSaatIni[f.key]) !== Boolean(aksesTersimpan[f.key]))
  }, [fitur, aksesSaatIni, aksesTersimpan, selectedTarget])

  const jumlahAktifTarget = (targetKey: string) => {
    const m = draf[targetKey] ?? matrix[targetKey] ?? {}
    return fitur.reduce((acc, f) => acc + (m[f.key] ? 1 : 0), 0)
  }

  const jumlahDiubahDariBawaan = useMemo(() => {
    if (!selectedTarget) return 0
    return fitur.reduce((acc, f) => acc + (Boolean(aksesSaatIni[f.key]) !== defaultSet.has(f.key) ? 1 : 0), 0)
  }, [fitur, aksesSaatIni, defaultSet, selectedTarget])

  function toggleFitur(fiturKey: string) {
    if (!selectedTarget) return
    setMsg(null)
    setDraf((prev) => ({
      ...prev,
      [selectedTarget]: {
        ...(prev[selectedTarget] ?? {}),
        [fiturKey]: !prev[selectedTarget]?.[fiturKey],
      },
    }))
  }

  function setKategori(items: FiturItem[], aktif: boolean) {
    if (!selectedTarget) return
    setMsg(null)
    setDraf((prev) => {
      const next = { ...(prev[selectedTarget] ?? {}) }
      for (const item of items) next[item.key] = aktif
      return { ...prev, [selectedTarget]: next }
    })
  }

  async function simpan() {
    if (!selectedTarget || menyimpan) return
    setMenyimpan(true)
    setMsg(null)
    const res = await api<UpdateAksesResponse>(`/admin/akses-fitur/${encodeURIComponent(selectedTarget)}`, {
      method: 'PUT',
      body: { akses: aksesSaatIni },
    })
    setMenyimpan(false)
    if (!res.ok) {
      setMsg({ tipe: 'error', teks: res.data.error ?? 'Perubahan gagal disimpan.' })
      return
    }
    setMatrix((prev) => ({ ...prev, [selectedTarget]: { ...res.data.akses } }))
    setDraf((prev) => ({ ...prev, [selectedTarget]: { ...res.data.akses } }))
    setMsg({ tipe: 'info', teks: t('Perubahan akses fitur berhasil disimpan.') })
  }

  async function resetBawaan() {
    if (!selectedTarget || mereset) return
    setMereset(true)
    setMsg(null)
    const res = await api<UpdateAksesResponse>(`/admin/akses-fitur/${encodeURIComponent(selectedTarget)}/reset`, {
      method: 'POST',
      body: {},
    })
    setMereset(false)
    if (!res.ok) {
      setMsg({ tipe: 'error', teks: res.data.error ?? 'Gagal mengembalikan bawaan diagram.' })
      return
    }
    setMatrix((prev) => ({ ...prev, [selectedTarget]: { ...res.data.akses } }))
    setDraf((prev) => ({ ...prev, [selectedTarget]: { ...res.data.akses } }))
    setMsg({ tipe: 'info', teks: t('Akses fitur dikembalikan ke bawaan diagram.') })
  }

  return (
    <>
      <PageTitle
        title={t('Akses Fitur')}
        text={t('Atur hak akses menu dan fitur untuk setiap peran, jabatan, dan bidang sesuai matriks akses sistem.')}
      />

      {msg && (
        <div
          role="status"
          className={`mb-4 rounded-xl px-4 py-3 text-sm font-semibold ${
            msg.tipe === 'error' ? 'bg-[#fdecef] text-[#a3162b]' : 'bg-[#e8eefb] text-[#1e3a8a]'
          }`}
        >
          {msg.teks && t(msg.teks)}
        </div>
      )}

      {memuat ? (
        <Card>
          <p className="text-fg-muted">{t('Memuat...')}</p>
        </Card>
      ) : (
        <div className="flex flex-col gap-6">
          <Card>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold tracking-wide text-fg-muted uppercase">{t('Pilih peran / bidang')}</h2>
              <span className="text-xs text-fg-muted">
                {targets.length}{' '}{t('peran ·')}{' '}{fitur.length}{' '}{t('fitur')}
              </span>
            </div>
            <div role="tablist" aria-label={t('Pilih peran / bidang')} className="flex flex-wrap gap-2">
              {targets.map((item) => {
                const terpilih = item.key === selectedTarget
                const aktifCount = jumlahAktifTarget(item.key)
                const adaDraft = fitur.some((f) => Boolean(draf[item.key]?.[f.key]) !== Boolean(matrix[item.key]?.[f.key]))
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="tab"
                    aria-selected={terpilih}
                    onClick={() => {
                      setSelectedTarget(item.key)
                      setMsg(null)
                    }}
                    className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition ${
                      terpilih
                        ? 'border-brand-blue bg-brand-blue text-white'
                        : 'border-edge bg-surface text-fg hover:border-brand-blue/50 hover:bg-subtle'
                    }`}
                  >
                    <span>{t(item.label)}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                        terpilih ? 'bg-white/20 text-white' : 'bg-[#f1f2f5] text-[#3a4152]'
                      }`}
                    >
                      {aktifCount}/{fitur.length}
                    </span>
                    {adaDraft && (
                      <span
                        title={t('Belum disimpan')}
                        className={`h-2 w-2 rounded-full ${terpilih ? 'bg-amber-300' : 'bg-amber-500'}`}
                      />
                    )}
                  </button>
                )
              })}
            </div>
          </Card>

          {targetAktif && (
            <Card>
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-xl font-extrabold text-fg">{t(targetAktif.label)}</h2>
                    <Chip tone="blue">
                      {jumlahAktifTarget(targetAktif.key)}/{fitur.length} {t('fitur aktif')}
                    </Chip>
                    {jumlahDiubahDariBawaan > 0 && (
                      <Chip tone="gray">
                        {jumlahDiubahDariBawaan} {t('Diubah dari bawaan')}
                      </Chip>
                    )}
                    {adaPerubahan && <Chip tone="red">{t('Belum disimpan')}</Chip>}
                  </div>
                  <p className="mt-1 text-sm text-fg-muted">{t(targetAktif.deskripsi)}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={resetBawaan}
                    disabled={mereset || menyimpan}
                    className="min-h-11 cursor-pointer rounded-xl border border-edge bg-surface px-4 text-sm font-bold text-fg hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {mereset ? t('Mereset...') : t('Reset bawaan diagram')}
                  </button>
                  <button
                    type="button"
                    onClick={simpan}
                    disabled={!adaPerubahan || menyimpan || mereset}
                    className="min-h-11 cursor-pointer rounded-xl bg-brand-blue px-5 text-sm font-bold text-white hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {menyimpan ? t('Menyimpan...') : t('Simpan perubahan')}
                  </button>
                </div>
              </div>
            </Card>
          )}

          {targetAktif &&
            fiturPerKategori.map(([kategori, items]) => {
              const aktifKategori = items.filter((f) => Boolean(aksesSaatIni[f.key])).length
              return (
                <Card key={kategori}>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-edge pb-3">
                    <div className="flex items-center gap-2.5">
                      <h3 className="font-display text-lg font-extrabold text-fg">{t(kategori)}</h3>
                      <Chip tone="gray">
                        {aktifKategori}/{items.length}
                      </Chip>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setKategori(items, true)}
                        className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-3 text-xs font-bold text-fg hover:bg-subtle"
                      >
                        {t('Pilih semua')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setKategori(items, false)}
                        className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-3 text-xs font-bold text-fg hover:bg-subtle"
                      >
                        {t('Kosongkan')}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {items.map((item) => {
                      const checked = Boolean(aksesSaatIni[item.key])
                      const isDefault = defaultSet.has(item.key)
                      const berbedaBawaan = checked !== isDefault
                      return (
                        <button
                          key={item.key}
                          type="button"
                          role="checkbox"
                          aria-checked={checked}
                          aria-label={`${t(item.label)} (${item.route})`}
                          onClick={() => toggleFitur(item.key)}
                          className={`flex min-h-[56px] w-full cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                            checked
                              ? 'border-brand-blue/60 bg-[#f4f7fe]'
                              : 'border-edge bg-surface hover:border-[#9aa1b0] hover:bg-subtle/60'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition ${
                              checked ? 'border-brand-blue bg-brand-blue text-white' : 'border-[#9aa1b0] bg-white'
                            }`}
                          >
                            {checked && (
                              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M3.5 8.5L6.5 11.5L12.5 4.5" />
                              </svg>
                            )}
                          </span>

                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-fg">{t(item.label)}</span>
                              <code className="rounded bg-[#f1f2f5] px-1.5 py-0.5 text-[11px] font-medium text-[#3a4152]">
                                {item.route}
                              </code>
                              {berbedaBawaan && <Chip tone="blue">{t('Diubah dari bawaan')}</Chip>}
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-fg-muted">{t(item.deskripsi)}</p>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </Card>
              )
            })}
        </div>
      )}
    </>
  )
}
