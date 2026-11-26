import { useAuth } from '../../lib/auth'
import { BIDANG_BAKU, normKodeBidang } from '../../lib/types'
import { PageTitle } from '../../components/dashboard/bits'
import TodoBidang from '../../components/dashboard/TodoBidang'
import { useBahasa } from '../../lib/bahasa'

// Halaman to-do untuk bidang akun pengurus yang sedang masuk.
export default function TodoBidangPage() {
  const { t } = useBahasa()
  const { user } = useAuth()
  const kode = normKodeBidang(user?.bidang)
  const info = BIDANG_BAKU.find((b) => b.kode === kode)
  if (!kode || !info) return <p className="text-fg-muted">{t('Akun ini belum punya bidang.')}</p>
  return (
    <>
      <PageTitle title={t('To-do bidang')} text={t('Daftar tugas bidang Anda.')} />
      <TodoBidang kode={kode} namaBidang={t(info.nama)} />
    </>
  )
}
