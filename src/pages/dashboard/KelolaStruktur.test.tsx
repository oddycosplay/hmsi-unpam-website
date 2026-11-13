import { describe, expect, it } from 'vitest'
import { periodeSekarang } from '../../lib/proker'
import { bolehUbahStruktur } from './KelolaStruktur'

const ketum = { role: 'pengurus', jabatan: 'ketum' }

describe('bolehUbahStruktur', () => {
  describe('when the user is super admin', () => {
    it('allows changing a row in any period', () => {
      expect(bolehUbahStruktur({ role: 'super_admin' }, '2021-2022')).toBe(true)
    })
  })

  describe('when the user is Ketua Umum', () => {
    it('allows changing a row in the running period', () => {
      expect(bolehUbahStruktur(ketum, periodeSekarang())).toBe(true)
    })

    it('refuses changing a row from an earlier period', () => {
      expect(bolehUbahStruktur(ketum, '2021-2022')).toBe(false)
    })
  })

  describe('when the user is a pengurus without the ketum jabatan', () => {
    it('refuses changing a row in the running period', () => {
      expect(bolehUbahStruktur({ role: 'pengurus', jabatan: 'sekum' }, periodeSekarang())).toBe(false)
    })
  })

  describe('when there is no user', () => {
    it('refuses changing a row', () => {
      expect(bolehUbahStruktur(null, periodeSekarang())).toBe(false)
    })
  })
})
