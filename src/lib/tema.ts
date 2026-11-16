// Tema terang/gelap. Pilihan disimpan di browser; kalau belum dipilih, mengikuti pengaturan perangkat.
export type Tema = 'terang' | 'gelap'
const KUNCI = 'tema'

export function temaAktif(): Tema {
  return document.documentElement.classList.contains('dark') ? 'gelap' : 'terang'
}

export function pasangTema(t: Tema) {
  document.documentElement.classList.toggle('dark', t === 'gelap')
  try {
    localStorage.setItem(KUNCI, t)
  } catch {
    /* penyimpanan tidak tersedia (mode privat); tema tetap berlaku untuk halaman ini */
  }
}
