import { useState, type ReactNode } from 'react'
import { Field } from '../auth/ui'
import { useBahasa } from '../../lib/bahasa'
import { jenisKegiatanBidang, tanggalPalingAwal, type RincianKegiatan } from '../../lib/proposals'
import { useApi } from '../../lib/useApi'
import { Select } from './forms'

const BARU = '__baru__'

// Isian jenis, jadwal, lokasi, dan ketua pelaksana. Dipakai formulir pengajuan dan halaman ubah proposal.
export default function IsianKegiatan({
  idAwal,
  nilai,
  onChange,
  bidang,
  jenisLama,
  samping,
}: {
  idAwal: string
  nilai: RincianKegiatan
  onChange: (ubah: Partial<RincianKegiatan>) => void
  bidang?: string
  jenisLama?: string
  samping?: ReactNode
}) {
  const { t } = useBahasa()
  const [tambah, setTambah] = useState(false)
  const terpakai = useApi<string[]>('/proposals/jenis-kegiatan')
  const pilihan = [...new Set([...jenisKegiatanBidang(bidang), ...(terpakai.data ?? []), ...(nilai.jenisKegiatan && !tambah ? [nilai.jenisKegiatan] : [])])]

  return (
    <>
      <div className={samping ? 'grid items-start gap-4 sm:grid-cols-2' : 'flex flex-col'}>
        <div className="flex flex-col gap-2">
          <Select
            id={`${idAwal}-jenis`}
            label={t('Jenis kegiatan')}
            value={tambah ? BARU : nilai.jenisKegiatan}
            required={!jenisLama}
            onChange={(e) => {
              const baru = e.target.value === BARU
              setTambah(baru)
              onChange({ jenisKegiatan: baru ? '' : e.target.value })
            }}
          >
            <option value="">{jenisLama ?? t('Pilih jenis kegiatan')}</option>
            {pilihan.map((j) => (
              <option key={j} value={j}>
                {j}
              </option>
            ))}
            <option value={BARU}>{t('+ Tambah jenis kegiatan')}</option>
          </Select>
          {tambah && (
            <Field autoFocus id={`${idAwal}-jenis-baru`} label={t('Nama jenis kegiatan baru')} maxLength={80} value={nilai.jenisKegiatan} onChange={(e) => onChange({ jenisKegiatan: e.target.value })} required />
          )}
        </div>
        {samping}
      </div>
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <Field
          id={`${idAwal}-tanggal`}
          type="date"
          label={t('Tanggal mulai')}
          min={tanggalPalingAwal()}
          value={nilai.tanggalPelaksanaan}
          onChange={(e) => onChange({ tanggalPelaksanaan: e.target.value })}
          hint={`Paling awal ${tanggalPalingAwal()}.`}
          required
        />
        <Field
          id={`${idAwal}-selesai`}
          type="date"
          label={t('Tanggal selesai (opsional)')}
          min={nilai.tanggalPelaksanaan || tanggalPalingAwal()}
          value={nilai.tanggalSelesai}
          onChange={(e) => onChange({ tanggalSelesai: e.target.value })}
          hint="Kosongkan bila hanya satu hari."
        />
        <Field id={`${idAwal}-jam-mulai`} type="time" label={t('Jam mulai (opsional)')} value={nilai.jamMulai} onChange={(e) => onChange({ jamMulai: e.target.value })} />
        <Field id={`${idAwal}-jam-selesai`} type="time" label={t('Jam selesai (opsional)')} value={nilai.jamSelesai} onChange={(e) => onChange({ jamSelesai: e.target.value })} />
      </div>
      <Field id={`${idAwal}-lokasi`} label={t('Lokasi kegiatan')} maxLength={150} value={nilai.lokasi} onChange={(e) => onChange({ lokasi: e.target.value })} required={!jenisLama} />
      <Field id={`${idAwal}-ketua`} label={t('Ketua pelaksana acara')} maxLength={100} value={nilai.ketuaPelaksana} onChange={(e) => onChange({ ketuaPelaksana: e.target.value })} required={!jenisLama} />
    </>
  )
}
