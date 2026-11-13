export async function api<T>(path: string, init?: { method?: string; body?: unknown }): Promise<{ ok: boolean; status: number; data: T & { error?: string } }> {
  try {
    const res = await fetch(`/api${path}`, {
      method: init?.method ?? (init?.body ? 'POST' : 'GET'),
      headers: init?.body ? { 'Content-Type': 'application/json' } : undefined,
      body: init?.body ? JSON.stringify(init.body) : undefined,
      credentials: 'same-origin',
    })
    const data = (await res.json().catch(() => ({}))) as T & { error?: string }
    return { ok: res.ok, status: res.status, data }
  } catch {
    return { ok: false, status: 0, data: { error: 'Server tidak bisa dihubungi. Pastikan server sudah berjalan.' } as T & { error?: string } }
  }
}

// Unggah berkas mentah (PDF atau DOCX) ke satu proposal.
export async function uploadBerkas(proposalId: string, file: File): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`/api/proposals/${proposalId}/berkas`, {
      method: 'PUT',
      headers: { 'X-Nama-Berkas': encodeURIComponent(file.name) },
      body: file,
      credentials: 'same-origin',
    })
    if (res.ok) return { ok: true }
    const data = (await res.json().catch(() => ({}))) as { error?: string }
    return { ok: false, error: data.error ?? 'Berkas gagal diunggah.' }
  } catch {
    return { ok: false, error: 'Server tidak bisa dihubungi. Pastikan server sudah berjalan.' }
  }
}

// Unggah gambar (logo mitra, foto produk) sebagai isi mentah.
export async function uploadGambar(path: string, file: File, method: 'PUT' | 'POST' = 'PUT'): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`/api${path}`, { method, body: file, credentials: 'same-origin' })
    if (res.ok) return { ok: true }
    const data = (await res.json().catch(() => ({}))) as { error?: string }
    return { ok: false, error: data.error ?? 'Gambar gagal diunggah.' }
  } catch {
    return { ok: false, error: 'Server tidak bisa dihubungi. Pastikan server sudah berjalan.' }
  }
}

// Unggah berkas mentah (PDF atau DOCX) ke alamat PUT mana pun yang menerima isi mentah.
export async function uploadFile(path: string, file: File): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`/api${path}`, { method: 'PUT', headers: { 'X-Nama-Berkas': encodeURIComponent(file.name) }, body: file, credentials: 'same-origin' })
    if (res.ok) return { ok: true }
    const data = (await res.json().catch(() => ({}))) as { error?: string }
    return { ok: false, error: data.error ?? 'Berkas gagal diunggah.' }
  } catch {
    return { ok: false, error: 'Server tidak bisa dihubungi. Pastikan server sudah berjalan.' }
  }
}
