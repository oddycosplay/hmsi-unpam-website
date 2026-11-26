import { useEffect } from 'react'

export const NAMA_SITUS = 'HMSI Portal UNPAM'
export const DESKRIPSI_BAWAAN =
  'Portal resmi Himpunan Mahasiswa Sistem Informasi Universitas Pamulang: berita, agenda, profil pengurus, dan kegiatan HMSI.'

export interface PageMetaOptions {
  title?: string
  description?: string
  image?: string
  canonicalPath?: string
  noindex?: boolean
  jsonLd?: Record<string, unknown> | null
}

function setMeta(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(selector) as HTMLMetaElement | null
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function setCanonical(href: string) {
  let el = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

export function applyPageMeta(opts: PageMetaOptions) {
  const fullTitle = opts.title ? `${opts.title} | ${NAMA_SITUS}` : NAMA_SITUS
  const desc = (opts.description?.trim() || DESKRIPSI_BAWAAN).slice(0, 160)
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  const img = opts.image
    ? opts.image.startsWith('http')
      ? opts.image
      : `${origin}${opts.image}`
    : `${origin}/og-hmsi.png`

  document.title = fullTitle
  setMeta('meta[name="description"]', 'name', 'description', desc)
  setMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle)
  setMeta('meta[property="og:description"]', 'property', 'og:description', desc)
  setMeta('meta[property="og:image"]', 'property', 'og:image', img)
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle)
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', desc)
  setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', img)

  const path = opts.canonicalPath ?? (typeof window !== 'undefined' ? window.location.pathname : '/')
  if (origin) {
    const url = `${origin}${path}`
    setCanonical(url)
    setMeta('meta[property="og:url"]', 'property', 'og:url', url)
  }

  const robotsEl = document.querySelector('meta[name="robots"]')
  if (opts.noindex) {
    setMeta('meta[name="robots"]', 'name', 'robots', 'noindex, follow')
  } else if (robotsEl) {
    robotsEl.remove()
  }
}

export function usePageMeta(opts: PageMetaOptions | null) {
  const key = opts ? JSON.stringify(opts) : ''
  useEffect(() => {
    if (!opts) return
    applyPageMeta(opts)

    let ldScript: HTMLScriptElement | null = null
    if (opts.jsonLd) {
      document.querySelectorAll('script[data-seo-ld="1"]').forEach((n) => n.remove())
      ldScript = document.createElement('script')
      ldScript.type = 'application/ld+json'
      ldScript.setAttribute('data-seo-ld', '1')
      ldScript.textContent = JSON.stringify(opts.jsonLd)
      document.head.appendChild(ldScript)
    }

    return () => {
      if (ldScript?.parentNode) ldScript.parentNode.removeChild(ldScript)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
}
