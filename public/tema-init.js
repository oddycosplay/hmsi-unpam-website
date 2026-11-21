try {
  var t = localStorage.getItem('tema')
  if (t === 'gelap' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.classList.add('dark')
  }
} catch (_e) {
  // Abaikan bila penyimpanan lokal tidak tersedia.
}
