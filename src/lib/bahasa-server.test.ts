import { describe, expect, it } from 'vitest'
import { polaServer } from './bahasa-server'

const nama = (s: string) => ({ Bendahara: 'Treasurer', Kuota: 'Quota' })[s] ?? s

describe('pesan server dengan nilai sisipan', () => {
  it('menerjemahkan pola dan nama yang disisipkan', () => {
    expect(polaServer('Proposal ini sedang menunggu pemeriksaan Bendahara.', nama)).toBe('This proposal is waiting for review by the Treasurer.')
    expect(polaServer('Satu album maksimal 100 foto.', nama)).toBe('An album can hold at most 100 photos.')
    expect(polaServer('Pendaftaran ditolak. Alasan: NIM salah', nama)).toBe('Registration rejected. Reason: NIM salah')
    expect(polaServer('Pendaftaran ditolak.', nama)).toBe('Registration rejected.')
    expect(polaServer('Kuota harus bilangan bulat.', nama)).toBe('Quota must be a whole number.')
  })
  it('menerjemahkan pesan bawaan validasi', () => {
    expect(polaServer('Terlalu besar: diharapkan string memiliki <=20 karakter', nama)).toBe('Too long: at most 20 characters.')
    expect(polaServer('Terlalu kecil: diharapkan number menjadi >=1', nama)).toBe('Too small: at least 1.')
    expect(polaServer('Input tidak valid: diharapkan string, diterima undefined', nama)).toBe('Invalid input.')
  })
  it('membiarkan teks lain', () => {
    expect(polaServer('Belum masuk.', nama)).toBeUndefined()
  })
})
