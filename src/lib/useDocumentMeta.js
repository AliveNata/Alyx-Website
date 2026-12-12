import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

function setMeta(selector, value) {
  const el = document.querySelector(selector)
  if (el) el.setAttribute('content', value)
}

// Keeps <title>, the description and the Open Graph / Twitter text in step with
// the route. The server-injected tags only cover the first load; the browser tab,
// and crawlers that run JS, read these after client-side navigation. A falsy
// meta leaves the head untouched, so a post that is still loading keeps the
// previous title, as the design asks.
export function useDocumentMeta(meta) {
  const { pathname } = useLocation()
  const title = meta?.title
  const description = meta?.description
  const ogDescription = meta?.ogDescription ?? description
  const noindex = !!meta?.noindex
  useEffect(() => {
    if (!title) return
    document.title = title
    setMeta('meta[property="og:title"]', title)
    setMeta('meta[name="twitter:title"]', title)
    if (description != null) setMeta('meta[name="description"]', description)
    if (ogDescription != null) {
      setMeta('meta[property="og:description"]', ogDescription)
      setMeta('meta[name="twitter:description"]', ogDescription)
    }
    // A first load on a missing post gets canonical /blog and noindex from the
    // server. Without this, moving on to a real page would keep both.
    const url = window.location.origin + (pathname === '/' ? '/' : pathname.replace(/\/+$/, ''))
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', url)
    setMeta('meta[property="og:url"]', url)
    let robots = document.querySelector('meta[name="robots"]')
    if (noindex && !robots) {
      robots = document.createElement('meta')
      robots.setAttribute('name', 'robots')
      document.head.appendChild(robots)
    }
    if (noindex) robots.setAttribute('content', 'noindex')
    else robots?.remove()
  }, [title, description, ogDescription, noindex, pathname])
}
