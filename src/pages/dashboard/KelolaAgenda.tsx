import { useState, type FormEvent } from 'react'
import { eAdminUser } from '../../lib/types'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { Modal, RowActions, Select, Textarea } from '../../components/dashboard/forms'
import { api, uploadGambar } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { agendaMeta, jenisLabel, pendaftaranLabel, type Agenda, type Jenis, type Pendaftar, type Pendaftaran, type StatusTerbit } from '../../lib/konten'
import { fmtTanggal } from '../../lib/proposals'
import { useApi } from '../../lib/useApi'

const kosong = {
  nama: '',
  jenis: 'seminar' as Jenis,
  tanggal: '',
  jam: '',
  lokasi: '',
  deskripsi: '',
  pendaftaran: 'direncanakan' as Pendaftaran,
  linkDaftar: '',
  kuota: '',
  biaya: '',
  infoBayar: '',
  labelBakat: '',
}

function AgendaForm({ agenda, onClose, onSaved }: { agenda: Agenda | null; onClose: () => void; onSaved: (pesan?: string) => void }) {
  const [f, setF] = useState(
    agenda
      ? {
          nama: agenda.nama,
          jenis: agenda.jenis,
          tanggal: agenda.tanggal,
          jam: agenda.jam ?? '',
          lokasi: agenda.lokasi,
          deskripsi: agenda.deskripsi,
          pendaftaran: agenda.pendaftaran,
          linkDaftar: agenda.linkDaftar ?? '',
          kuota: agenda.kuota ? String(agenda.kuota) : '',
          biaya: agenda.biaya != null ? String(agenda.biaya) : '',
          infoBayar: agenda.infoBayar ?? '',
          labelBakat: agenda.labelBakat ?? '',
        }
      : kosong,
  )
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [poster, setPoster] = useState<File | null>(null)

  async function simpan(target: StatusTerbit, e?: FormEvent) {
    e?.preventDefault()
    setBusy(true)
    setError('')
    const body = {
      ...f,
      jam: f.jam || null,
      linkDaftar: f.linkDaftar || null,
      kuota: f.kuota ? Number(f.kuota) : null,
      biaya: f.biaya === '' ? null : Number(f.biaya),
      infoBayar: f.infoBayar || null,
      labelBakat: f.labelBakat.trim() || null,
      status: target,
    }
    const r = await api<Agenda>(agenda ? `/kelola/agenda/${agenda.id}` : '/kelola/agenda', { method: agenda ? 'PATCH' : 'POST', body })
    if (!r.ok) {
      setBusy(false)
      return setError(r.data.error ?? 'Agenda gagal disimpan.')
    }
    // Agenda sudah tersimpan; bila poster gagal, pesannya dibawa ke daftar agar tidak membuat agenda ganda saat diulang.
    let pesan: string | undefined
    if (poster) {
      const up = await uploadGambar(`/kelola/agenda/${r.data.id}/poster`, poster, 'POST')
      if (!up.ok) pesan = `Agenda tersimpan, tetapi poster gagal diunggah: ${up.error}`
    }
    setBusy(false)
    onSaved(pesan)
  }

  const terbit = agenda?.status === 'terbit'
  return (
    <Modal title={agenda ? 'Ubah agenda' : 'Agenda baru'} onClose={onClose}>
      <form onSubmit={(e) => simpan('terbit', e)} className="flex flex-col gap-4">
        {error && <ErrorBox>{error}</ErrorBox>}
        <Field autoFocus id="a-nama" label="Nama kegiatan" value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} required />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select id="a-jenis" label="Jenis" value={f.jenis} onChange={(e) => setF({ ...f, jenis: e.target.value as Jenis })}>
            {(Object.keys(jenisLabel) as Jenis[]).map((k) => (
              <option key={k} value={k}>
                {jenisLabel[k]}
              </option>
            ))}
          </Select>
          <Field
            id="a-bakat"
            label="Label bakat / minat (opsional)"
            placeholder="Contoh: UI/UX, Futsal, Web Dev"
            value={f.labelBakat}
            onChange={(e) => setF({ ...f, labelBakat: e.target.value })}
            hint="Peserta kegiatan ini otomatis tercatat di menu Data bakat."
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="a-tgl" type="date" label="Tanggal" value={f.tanggal} onChange={(e) => setF({ ...f, tanggal: e.target.value })} required />
          <Field id="a-jam" type="time" label="Jam mulai (opsional)" value={f.jam} onChange={(e) => setF({ ...f, jam: e.target.value })} hint="Waktu Indonesia Barat." />
        </div>
        <Field id="a-lok" label="Lokasi (opsional)" value={f.lokasi} onChange={(e) => setF({ ...f, lokasi: e.target.value })} />
        <Textarea id="a-desk" label="Deskripsi (opsional)" rows={3} value={f.deskripsi} onChange={(e) => setF({ ...f, deskripsi: e.target.value })} />
        <Select id="a-daftar" label="Status pendaftaran" value={f.pendaftaran} onChange={(e) => setF({ ...f, pendaftaran: e.target.value as Pendaftaran })}>
          {(Object.keys(pendaftaranLabel) as Pendaftaran[]).map((k) => (
            <option key={k} value={k}>
              {pendaftaranLabel[k]}
            </option>
          ))}
        </Select>
        <Field
          id="a-link"
          type="url"
          label="Tautan pendaftaran (opsional)"
          placeholder="https://"
          value={f.linkDaftar}
          onChange={(e) => setF({ ...f, linkDaftar: e.target.value })}
          hint="Kosongkan untuk memakai pendaftaran di portal. Bila diisi, tombol Daftar membuka tautan ini (misalnya Google Forms)."
        />
        <Field
          id="a-kuota"
          type="number"
          min={1}
          label="Kuota peserta (opsional)"
          value={f.kuota}
          onChange={(e) => setF({ ...f, kuota: e.target.value })}
          hint="Hanya berlaku untuk pendaftaran di portal. Kosongkan bila tanpa batas."
        />
        <Field
          id="a-biaya"
          type="number"
          min={0}
          step={1}
          label="Biaya pendaftaran dalam rupiah (opsional)"
          value={f.biaya}
          onChange={(e) => setF({ ...f, biaya: e.target.value })}
          hint="Kosongkan atau isi 0 bila gratis. Portal hanya menampilkan biaya; pembayaran dicocokkan Bendahara secara manual."
        />
        {Number(f.biaya) > 0 && (
          <Textarea
            id="a-bayar"
            label="Info pembayaran"
            rows={3}
            maxLength={300}
            value={f.infoBayar}
            onChange={(e) => setF({ ...f, infoBayar: e.target.value })}
            hint="Contoh: BCA 1234567890 a.n. Bendahara HMSI. Kirim bukti transfer ke WhatsApp 08xx dengan nama dan NIM."
            required
          />
        )}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="a-poster" className="text-[13px] font-bold">
            Poster kegiatan (opsional)
          </label>
          <input id="a-poster" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={(e) => setPoster(e.target.files?.[0] ?? null)} className="text-sm" />
          <span className="text-xs text-muted">
            {agenda?.posterUrl && !poster ? 'Poster saat ini sudah ada. Pilih berkas baru untuk menggantinya. ' : ''}
            PNG, JPEG, WebP, atau SVG, maksimal 1 MB. Poster tampil sebagai header kartu agenda dan di popup detail.
          </span>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className="min-h-12 flex-1 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">
            {terbit ? 'Simpan perubahan' : 'Terbitkan'}
          </button>
          <button type="button" disabled={busy} onClick={() => simpan('draf')} className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-white px-5 font-bold text-ink disabled:opacity-60">
            {terbit ? 'Tarik ke draf' : 'Simpan draf'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function PendaftarModal({ agenda, onClose, onChanged }: { agenda: Agenda; onClose: () => void; onChanged: () => void }) {
  const { user } = useAuth()
  const { data, loading, error, reload } = useApi<Pendaftar[]>(`/kelola/agenda/${agenda.id}/pendaftar`)
  const [hapus, setHapus] = useState<string | null>(null)
  const [err, setErr] = useState('')
  const bolehUbahLunas = user?.jabatan === 'bendahara' || eAdminUser(user?.role)

  async function tandaiHadir(p: Pendaftar) {
    setErr('')
    const r = await api(`/kelola/agenda/${agenda.id}/pendaftar/${p.id}`, { method: 'PATCH', body: { hadir: !p.hadir } })
    if (!r.ok) return setErr(r.data.error ?? 'Kehadiran gagal disimpan.')
    reload()
  }

  async function tandaiLunas(p: Pendaftar) {
    setErr('')
    const r = await api(`/kelola/agenda/${agenda.id}/pendaftar/${p.id}`, { method: 'PATCH', body: { lunas: !p.lunas } })
    if (!r.ok) return setErr(r.data.error ?? 'Status lunas gagal disimpan.')
    reload()
  }

  async function hapusPeserta(id: string) {
    const r = await api(`/kelola/agenda/${agenda.id}/pendaftar/${id}`, { method: 'DELETE' })
    setHapus(null)
    if (!r.ok) return setErr(r.data.error ?? 'Peserta gagal dihapus.')
    reload()
    onChanged()
  }

  return (
    <Modal title={`Pendaftar ${agenda.nama}`} onClose={onClose}>
      {(error || err) && <ErrorBox>{error || err}</ErrorBox>}
      {loading ? (
        <p className="text-muted">Memuat...</p>
      ) : !data?.length ? (
        <p className="text-muted">Belum ada yang mendaftar.</p>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-semibold">
              {data.length} pendaftar{agenda.kuota ? ` dari kuota ${agenda.kuota}` : ''} · {data.filter((p) => p.hadir).length} hadir
              {agenda.biaya ? ` · ${data.filter((p) => p.lunas).length} lunas` : ''}
            </span>
            <a href={`/api/kelola/agenda/${agenda.id}/pendaftar.csv`} className="flex min-h-11 items-center rounded-xl border-2 border-ink px-4 text-sm font-bold text-ink no-underline">
              Unduh CSV
            </a>
          </div>
          {!!agenda.biaya && !bolehUbahLunas && (
            <p className="text-xs text-muted">Catatan: Pencatatan status pelunasan peserta hanya dapat dicentang oleh Bendahara.</p>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs text-muted">
                  <th className="py-2 pr-3">Nama</th>
                  <th className="py-2 pr-3">NIM</th>
                  <th className="py-2 pr-3">Email</th>
                  {!!agenda.biaya && <th className="py-2 pr-3">Lunas</th>}
                  <th className="py-2 pr-3">Hadir</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody>
                {data.map((p) => (
                  <tr key={p.id} className="border-b border-[#f1f2f5] last:border-0">
                    <td className="py-2 pr-3 font-semibold">{p.nama}</td>
                    <td className="py-2 pr-3">{p.nim}</td>
                    <td className="py-2 pr-3">{p.email}</td>
                    {!!agenda.biaya && (
                      <td className="py-2 pr-3">
                        <input
                          type="checkbox"
                          checked={p.lunas}
                          disabled={!bolehUbahLunas}
                          onChange={() => tandaiLunas(p)}
                          aria-label={`Tandai ${p.nama} sudah membayar`}
                          className="h-6 w-6 cursor-pointer accent-[#1e40af] disabled:cursor-not-allowed disabled:opacity-50"
                        />
                      </td>
                    )}
                    <td className="py-2 pr-3">
                      <input
                        type="checkbox"
                        checked={p.hadir}
                        onChange={() => tandaiHadir(p)}
                        aria-label={`Tandai ${p.nama} hadir`}
                        className="h-6 w-6 cursor-pointer accent-[#1e40af]"
                      />
                    </td>
                    <td className="py-2 text-right">
                      {hapus === p.id ? (
                        <span className="flex justify-end gap-2">
                          <button type="button" onClick={() => hapusPeserta(p.id)} className="min-h-11 cursor-pointer rounded-lg bg-[#a3162b] px-3 font-bold text-white">
                            Ya, hapus
                          </button>
                          <button type="button" onClick={() => setHapus(null)} className="min-h-11 cursor-pointer rounded-lg border border-line bg-white px-3 font-bold">
                            Batal
                          </button>
                        </span>
                      ) : (
                        <button type="button" onClick={() => setHapus(p.id)} className="min-h-11 cursor-pointer rounded-lg border border-line bg-white px-3 font-bold text-[#a3162b]">
                          Hapus
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Modal>
  )
}

export default function KelolaAgenda() {
  const { data, loading, error, reload } = useApi<Agenda[]>('/kelola/agenda')
  const [form, setForm] = useState<{ agenda: Agenda | null } | null>(null)
  const [hapus, setHapus] = useState<string | null>(null)
  const [peserta, setPeserta] = useState<Agenda | null>(null)
  const [msg, setMsg] = useState('')

  async function hapusAgenda(id: string) {
    const r = await api(`/kelola/agenda/${id}`, { method: 'DELETE' })
    setHapus(null)
    setMsg(r.ok ? 'Agenda dihapus.' : (r.data.error ?? 'Agenda gagal dihapus.'))
    if (r.ok) reload()
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title="Kelola Agenda" text="Jadwalkan kegiatan. Hanya agenda berstatus Terbit dan bertanggal hari ini atau setelahnya yang tampil di landing." />
        <button type="button" onClick={() => setForm({ agenda: null })} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">
          Agenda baru
        </button>
      </div>
      {msg && (
        <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">
          {msg}
        </p>
      )}
      <Card>
        {loading ? (
          <p className="text-muted">Memuat...</p>
        ) : error ? (
          <ErrorBox>{error}</ErrorBox>
        ) : !data?.length ? (
          <p className="py-4 text-muted">Belum ada agenda. Klik “Agenda baru” untuk menambah yang pertama.</p>
        ) : (
          data.map((a) => (
            <div key={a.id} className="flex flex-wrap items-center gap-3 border-b border-[#f1f2f5] py-3.5 text-sm last:border-0">
              <span className="flex min-w-48 flex-[2] flex-col">
                <span className="font-bold">
                  {a.nama}
                  {a.labelBakat && <span className="ml-2 rounded-full bg-[#e8eefb] px-2.5 py-0.5 text-xs font-semibold text-[#1e3a8a]">Bakat: {a.labelBakat}</span>}
                </span>
                <span className="text-xs text-muted">
                  {fmtTanggal(a.tanggal)} · {agendaMeta(a)} · {pendaftaranLabel[a.pendaftaran]}
                </span>
              </span>
              <span className="flex flex-1 flex-col items-start gap-1.5">
                <Chip tone={a.status === 'terbit' ? 'green' : 'gray'}>{a.status === 'terbit' ? 'Terbit' : 'Draf'}</Chip>
                {!a.linkDaftar && (
                  <button type="button" onClick={() => setPeserta(a)} className="min-h-11 cursor-pointer bg-transparent text-left text-sm font-bold text-brand-blue">
                    Pendaftar ({a.terdaftar}
                    {a.kuota ? `/${a.kuota}` : ''})
                  </button>
                )}
              </span>
              {hapus === a.id ? (
                <span className="flex flex-1 items-center gap-2">
                  <button type="button" onClick={() => hapusAgenda(a.id)} className="min-h-11 cursor-pointer rounded-lg bg-[#a3162b] px-4 text-sm font-bold text-white">
                    Ya, hapus
                  </button>
                  <button type="button" onClick={() => setHapus(null)} className="min-h-11 cursor-pointer rounded-lg border border-line bg-white px-4 text-sm font-bold">
                    Batal
                  </button>
                </span>
              ) : (
                <RowActions onEdit={() => setForm({ agenda: a })} onDelete={() => setHapus(a.id)} />
              )}
            </div>
          ))
        )}
      </Card>
      {peserta && <PendaftarModal agenda={peserta} onClose={() => setPeserta(null)} onChanged={reload} />}
      {form && (
        <AgendaForm
          agenda={form.agenda}
          onClose={() => setForm(null)}
          onSaved={(pesan) => {
            setForm(null)
            setMsg(pesan ?? 'Agenda disimpan.')
            reload()
          }}
        />
      )}
    </>
  )
}
