import { useEffect, useState } from 'react'
import { api } from './api'

// Mengambil data GET dari API. `reload` mengambil ulang tanpa menghapus data yang sudah tampil.
export function useApi<T>(path: string) {
  const [state, setState] = useState<{ data: T | null; loading: boolean; error: string }>({ data: null, loading: true, error: '' })
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let active = true
    void api<T>(path).then((r) => {
      if (!active) return
      setState(r.ok ? { data: r.data, loading: false, error: '' } : { data: null, loading: false, error: r.data.error ?? 'Data gagal dimuat.' })
    })
    return () => {
      active = false
    }
  }, [path, tick])

  return { ...state, reload: () => setTick((t) => t + 1) }
}
