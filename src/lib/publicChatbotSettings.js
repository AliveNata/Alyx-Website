import { useEffect, useState } from 'react'
import { API_BASE } from './apiBase'

// One request per page load shared by the footer and the contact section. A
// failed request resolves to {} so every reader simply hides what it needs.
let pending = null

export function fetchPublicChatbotSettings() {
  if (!pending) {
    pending = fetch(`${API_BASE}/api/chatbot`)
      .then((r) => (r.ok ? r.json() : {}))
      .then((s) => (s && typeof s === 'object' ? s : {}))
      .catch(() => ({}))
  }
  return pending
}

// Only an https URL is linked: the value is admin-entered, and anything else
// (blank, http, javascript:) means "no support link".
export const cleanSociabuzzUrl = (v) => {
  const url = typeof v === 'string' ? v.trim() : ''
  return /^https:\/\//i.test(url) ? url : ''
}

export function useSociabuzzUrl() {
  const [url, setUrl] = useState('')
  useEffect(() => {
    let alive = true
    fetchPublicChatbotSettings().then((s) => { if (alive) setUrl(cleanSociabuzzUrl(s.sociabuzz_url)) })
    return () => { alive = false }
  }, [])
  return url
}
