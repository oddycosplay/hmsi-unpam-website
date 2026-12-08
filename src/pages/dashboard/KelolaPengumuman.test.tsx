// Isian gambar di formulir pengumuman: berkas diunggah setelah pengumuman tersimpan, berkas terlalu besar ditahan.
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import KelolaPengumuman from './KelolaPengumuman'

const jawab = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } })

function pasang(daftar: unknown[] = []) {
  const panggilan = vi.fn(async (url: string, init?: RequestInit) => {
    if (!init?.method || init.method === 'GET') return jawab(daftar)
    return jawab({ id: 'p1' }, url.endsWith('/gambar') ? 201 : 200)
  })
  vi.stubGlobal('fetch', panggilan)
  render(<KelolaPengumuman />)
  return () => panggilan.mock.calls.filter(([, init]) => init?.method && init.method !== 'GET')
}

async function isiFormulir(file: File) {
  const user = userEvent.setup()
  await user.click(await screen.findByRole('button', { name: 'Pengumuman baru' }))
  await user.type(screen.getByLabelText('Judul'), 'Judul uji')
  await user.type(screen.getByLabelText('Isi pengumuman'), 'Isi pengumuman uji coba.')
  await user.upload(screen.getByLabelText('Gambar (opsional)'), file)
  await user.click(screen.getByRole('button', { name: 'Tampilkan di situs' }))
}

afterEach(() => vi.unstubAllGlobals())

describe('gambar pengumuman', () => {
  it('menyimpan pengumuman lalu mengunggah gambarnya', async () => {
    const kirim = pasang()
    await isiFormulir(new File(['x'], 'poster.png', { type: 'image/png' }))
    await waitFor(() => expect(kirim().map(([url]) => url)).toEqual(['/api/kelola/pengumuman', '/api/kelola/pengumuman/p1/gambar']))
    expect(await screen.findByText('Pengumuman disimpan.')).toBeInTheDocument()
  })

  it('menahan gambar di atas 1 MB sebelum apa pun tersimpan', async () => {
    const kirim = pasang()
    await isiFormulir(new File([new Uint8Array(1024 * 1024 + 1)], 'besar.png', { type: 'image/png' }))
    expect(await screen.findByText('Gambar terlalu besar. Maksimal 1 MB.')).toBeInTheDocument()
    expect(kirim()).toHaveLength(0)
  })

  it('mengirim gambarUrl kosong saat gambar lama dibuang', async () => {
    const kirim = pasang([{ id: 'p1', judul: 'Lama', isi: 'Isi pengumuman lama.', penting: false, status: 'terbit', gambarUrl: '/api/gambar/lama.webp' }])
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: /Ubah|Edit/ }))
    await user.click(screen.getByLabelText('Hapus gambar saat disimpan'))
    await user.click(screen.getByRole('button', { name: 'Simpan perubahan' }))
    await waitFor(() => expect(kirim()).toHaveLength(1))
    expect(JSON.parse(kirim()[0][1]?.body as string)).toMatchObject({ gambarUrl: null })
  })
})
