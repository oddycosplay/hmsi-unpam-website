import { Modal } from './dashboard/forms'
import { rupiah, type Usaha } from '../lib/bisnis'
import { useBahasa } from '../lib/bahasa'

// Detail satu produk Kewirausahaan: foto, harga, stok, deskripsi, dan dua cara memesan.
export default function ProdukModal({ produk, onClose, onPreOrder }: { produk: Usaha; onClose: () => void; onPreOrder: () => void }) {
  const { t } = useBahasa()
  const habis = produk.stok === 0
  return (
    <Modal title={produk.nama} onClose={onClose}>
      <div className="flex flex-col gap-5">
        {produk.fotoUrl ? (
          <img src={produk.fotoUrl} alt={produk.nama} className="max-h-96 w-full rounded-2xl border border-edge object-cover" />
        ) : (
          <div className="flex h-40 items-end rounded-2xl bg-brand-blue p-4 font-display text-2xl font-extrabold text-white">{produk.nama}</div>
        )}
        <div className="flex flex-wrap items-center gap-3">
          {produk.harga != null && <span className="font-display text-2xl font-extrabold text-brand-blue">{rupiah(produk.harga)}</span>}
          {produk.stok != null && (
            <span className="rounded-full border border-cyan-500 px-3 py-0.5 text-xs font-bold text-cyan-700">{t('Stok:')}{' '}{produk.stok}</span>
          )}
        </div>
        {produk.deskripsi && <p className="whitespace-pre-line text-[15px] leading-relaxed text-fg">{produk.deskripsi}</p>}
        <div className="flex flex-col gap-3 sm:flex-row">
          {produk.linkPesan && (
            <a
              href={produk.linkPesan}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 flex-1 items-center justify-center rounded-xl bg-brand-blue px-5 font-bold text-white no-underline hover:bg-ink"
            >
              {t('Pesan lewat Google Form')}
            </a>
          )}
          <button
            type="button"
            disabled={habis}
            onClick={onPreOrder}
            className="min-h-12 flex-1 cursor-pointer rounded-xl border-2 border-ink bg-surface px-5 font-bold text-fg hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {habis ? t('Stok habis') : t('Pra-pesan lewat situs web')}
          </button>
        </div>
      </div>
    </Modal>
  )
}
