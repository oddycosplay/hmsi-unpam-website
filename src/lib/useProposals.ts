import { useCallback, useEffect, useState } from 'react'
import { api } from './api'
import type { Proposal } from './proposals'

export function useProposals() {
  const [items, setItems] = useState<Proposal[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    const r = await api<Proposal[]>('/proposals')
    if (r.ok) {
      setItems(r.data)
      setError('')
    } else setError(r.data.error ?? 'Daftar proposal gagal dimuat.')
    setLoading(false)
  }, [])

  useEffect(() => {
    void reload()
  }, [reload])

  return { items, loading, error, reload }
}
