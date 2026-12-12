import { API_BASE } from './apiBase'
import { getToken, clearToken } from '../admin/api'

// Carries the HTTP status and the per-field messages from the blog API, so the
// pages can tell "no such post" (404) from "could not reach the server", and the
// editor can put each message under its own field. status 0 = network failure.
export class BlogApiError extends Error {
  constructor(message, { status = 0, fields = null } = {}) {
    super(message)
    this.name = 'BlogApiError'
    this.status = status
    this.fields = fields
  }
}

async function request(method, path, { body, auth = false, signal } = {}) {
  const headers = {}
  if (auth) {
    const token = getToken()
    if (token) headers.Authorization = `Bearer ${token}`
  }
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  let res
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    })
  } catch (e) {
    if (e?.name === 'AbortError') throw e
    throw new BlogApiError('Network error', { status: 0 })
  }
  if (auth && res.status === 401) {
    clearToken()
    throw new BlogApiError('Session expired. Log in again.', { status: 401 })
  }
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    throw new BlogApiError(data?.error || `Request failed (${res.status})`, {
      status: res.status,
      fields: data && typeof data.fields === 'object' ? data.fields : null,
    })
  }
  return data
}

// Public (contract section 3). The server already filters drafts and future posts.
export const fetchPosts = (signal) => request('GET', '/api/blog', { signal })
  .then((rows) => (Array.isArray(rows) ? rows : []))
export const fetchPost = (slug, signal) => request('GET', `/api/blog/${encodeURIComponent(slug)}`, { signal })

// Admin (requireAuth on the server).
export const adminListPosts = () => request('GET', '/api/admin/blog', { auth: true })
  .then((rows) => (Array.isArray(rows) ? rows : []))
export const adminGetPost = (id) => request('GET', `/api/admin/blog/${encodeURIComponent(id)}`, { auth: true })
export const adminCreatePost = (body) => request('POST', '/api/admin/blog', { auth: true, body })
export const adminUpdatePost = (id, body) => request('PUT', `/api/admin/blog/${encodeURIComponent(id)}`, { auth: true, body })
export const adminDeletePost = (id) => request('DELETE', `/api/admin/blog/${encodeURIComponent(id)}`, { auth: true })

// "12 Dec 2026" for the public pages (addendum D).
export function formatPostDate(iso) {
  const d = iso ? new Date(iso) : null
  if (!d || Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

// "12 Dec 2026, 09:00" in the browser's time zone, for the admin.
export function formatPostDateTime(iso) {
  const d = iso ? new Date(iso) : null
  if (!d || Number.isNaN(d.getTime())) return ''
  const date = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false })
  return `${date}, ${time}`
}
