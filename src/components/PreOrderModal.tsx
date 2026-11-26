import { useState, type FormEvent } from 'react'
import { ErrorBox, Field } from './auth/ui'
import { Modal, Textarea } from './dashboard/forms'
import { api } from '../lib/api'
import { useBahasa } from '../lib/bahasa'

// Formulir pre-order satu produk Kewirausahaan (tanpa akun). Pembayaran dilakukan terpisah.
export default function PreOrderModal({ produk, onClose }: { produk: { id: string; nama: string }; onClose: () => void }) {
  const { t, pilih } = useBahasa()
  const [f, setF] = useState({ namaPemesan: '', kontak: '', jumlah: '1', ukuran: '', catatan: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sukses, setSukses] = useState(false)

  async function kirim(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const r = await api(`/usaha/${produk.id}/pesanan`, { body: { ...f, jumlah: Number(f.jumlah) } })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Pesanan gagal dikirim. Coba lagi.'))
    setSukses(true)
  }

  return (
    <Modal title={sukses ? t('Pesanan tercatat') : `${t('Pra-pesan')}: ${produk.nama}`} onClose={onClose}>
      {sukses ? (
        <>
          <p>{t('Terima kasih. Pesanan kamu sudah tercatat. Pengurus HMSI akan menghubungi kamu lewat kontak yang kamu isi untuk konfirmasi dan pembayaran.')}</p>
          <button type="button" onClick={onClose} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">
            {t('Tutup')}
          </button>
        </>
      ) : (
        <form onSubmit={kirim} className="flex flex-col gap-4">
          {error && <ErrorBox>{error && t(error)}</ErrorBox>}
          <Field autoFocus id="po-nama" label={t('Nama pemesan')} autoComplete="name" value={f.namaPemesan} onChange={(e) => setF({ ...f, namaPemesan: e.target.value })} required />
          <Field id="po-kontak" label={t('WhatsApp atau email')} autoComplete="tel" value={f.kontak} onChange={(e) => setF({ ...f, kontak: e.target.value })} required hint="Dipakai untuk konfirmasi pesanan." />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="po-jumlah" type="number" min={1} max={50} label={pilih('Jumlah', 'Quantity')} value={f.jumlah} onChange={(e) => setF({ ...f, jumlah: e.target.value })} required />
            <Field id="po-ukuran" label={t('Ukuran (opsional)')} placeholder={t('Contoh: L')} value={f.ukuran} onChange={(e) => setF({ ...f, ukuran: e.target.value })} />
          </div>
          <Textarea id="po-catatan" label={t('Catatan (opsional)')} rows={3} value={f.catatan} onChange={(e) => setF({ ...f, catatan: e.target.value })} />
          <button type="submit" disabled={busy} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white disabled:opacity-60">
            {busy ? t('Mengirim...') : t('Kirim pre-order')}
          </button>
        </form>
      )}
    </Modal>
  )
}
