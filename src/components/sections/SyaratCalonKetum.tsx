import { useBahasa } from '../../lib/bahasa'
const syaratUtama = [
  'Terdaftar sebagai mahasiswa aktif program studi Sistem Informasi Universitas Pamulang.',
  'Berasal dari warga negara Indonesia.',
  'Pernah berkontribusi di HMSI sebagai pengurus minimal 1 (satu) periode kepengurusan.',
]

const syaratPendaftaran = [
  'Memiliki IPK 3.0, dibuktikan dengan transkrip nilai, tanda tangan dan stempel Prodi.',
  'Mengisi formulir pendaftaran.',
  'Membuat surat pernyataan tertulis siap mencalonkan diri sebagai Ketua Umum, di atas materai Rp10.000.',
  'Mendapat dukungan dari 5 anggota aktif HMSI, dibuktikan dengan melampirkan fotokopi KTM tiap anggota pendukung.',
  'Telah mengikuti LDKO dan dinyatakan LULUS, dibuktikan dengan SK kelulusan.',
  'Sehat jasmani dan rohani, foto KTM paslon 2 lembar, dan tidak merangkap jabatan ketua baik di organisasi internal maupun eksternal kampus.',
  'Mengumpulkan lampiran berupa hardcopy dan softcopy Visi & Misi serta program unggulan bakal calon Ketua Umum.',
  'Melunasi biaya registrasi sebesar Rp300.000.',
  'Mengumpulkan hardcopy dan softcopy essai dengan judul "Pengaruh Implementasi Sistem Informasi Sebagai Pelopor Teknologi di Industri Era 5.0".',
]

const catatan =
  'Calon yang sudah mendaftar tidak dapat mengundurkan diri setelah jadwal pendaftaran ditutup dan nama-nama paslon ditetapkan. Jika paslon tetap mengundurkan diri, akan dikenakan sanksi denda oleh panitia MUBES II sebesar Rp300.000.'

function DaftarSyarat() {
  const { t } = useBahasa()
  return (
    <>
      {syaratUtama.map((s) => (
        <li key={s}>{t(s)}</li>
      ))}
      <li>
        {t('Mengisi formulir dan memenuhi syarat pendaftaran berupa:')}
        <ol className="mt-2 flex list-[lower-alpha] flex-col gap-2 pl-5">
          {syaratPendaftaran.map((s) => (
            <li key={s}>{t(s)}</li>
          ))}
        </ol>
      </li>
    </>
  )
}

// terang: halaman Persyaratan sendiri (latar putih); bawaan: di dalam bagian Pemilihan yang berlatar gelap.
export default function SyaratCalonKetum({ terang = false }: { terang?: boolean }) {
  const { t } = useBahasa()
  if (terang) {
    return (
      <div className="grid gap-8 md:grid-cols-2">
        <section aria-labelledby="syarat-calon-ketum-umum" className="rounded-[20px] border border-edge p-7">
          <h2 id="syarat-calon-ketum-umum" className="mb-4 font-display text-[28px] font-extrabold">{t('Persyaratan calon Ketua Umum')}</h2>
          <ol className="flex list-decimal flex-col gap-2.5 pl-5 text-base"><DaftarSyarat /></ol>
        </section>
        <aside className="self-start rounded-[20px] bg-ink p-7 text-slate-200">
          <p className="mb-3 text-xs font-extrabold tracking-[0.1em] text-[#ff8a98]">{t('CATATAN')}</p>
          <p className="leading-relaxed">{t(catatan)}</p>
        </aside>
      </div>
    )
  }
  return (
    <div className="mt-12 grid gap-8 rounded-2xl border border-slate-600 p-6 md:grid-cols-2 md:p-8">
      <section aria-labelledby="syarat-calon-ketum-umum">
        <h3 id="syarat-calon-ketum-umum" className="mb-4 font-display text-xl font-extrabold text-white">{t('Persyaratan calon Ketua Umum')}</h3>
        <ol className="flex list-decimal flex-col gap-2 pl-5 text-[15px] text-slate-200"><DaftarSyarat /></ol>
      </section>
      <p className="self-end rounded-xl bg-surface/5 p-4 text-sm leading-relaxed text-slate-300">{t(catatan)}</p>
    </div>
  )
}
