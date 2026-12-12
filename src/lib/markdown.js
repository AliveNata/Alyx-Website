import { Marked } from 'marked'
import createDOMPurify from 'dompurify'

// Blog post bodies are admin-written Markdown rendered on the main origin, so the
// pipeline is: marked (raw HTML escaped to text) -> DOMPurify allowlist -> a few
// fixed wrappers. Used by BlogPost.jsx and the admin preview only, so what the
// author previews is exactly what visitors get.

const escapeHtml = (s) => String(s)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;')

// A private instance so these overrides never leak into GitHubPanel's README
// renderer, which uses the global marked.
const parser = new Marked({ gfm: true, breaks: false })
parser.use({
  renderer: {
    // No raw HTML in posts (plan Q9): it shows as text instead of vanishing, so
    // the author sees why it did not render.
    html({ text }) { return escapeHtml(text) },
    // The post title is the page's only h1, so Markdown # starts at h2. Capped at
    // h4 because the prose styles stop there.
    heading({ tokens, depth }) {
      const n = Math.min(depth + 1, 4)
      return `<h${n}>${this.parser.parseInline(tokens)}</h${n}>`
    },
  },
})

export const BLOG_SANITIZE = {
  ALLOWED_TAGS: ['h2', 'h3', 'h4', 'p', 'a', 'ul', 'ol', 'li', 'code', 'pre', 'strong', 'em', 'del',
    'img', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'blockquote', 'hr', 'br'],
  ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'align'],
  ALLOWED_URI_REGEXP: /^(?:https?:|mailto:|\/(?!\/)|#)/i,
  FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'svg', 'math'],
  FORBID_ATTR: ['style', 'class'],
}

let purify = null

function getPurify() {
  if (purify) return purify
  purify = createDOMPurify(window)
  purify.addHook('afterSanitizeAttributes', (node) => {
    if (node.nodeName === 'IMG') {
      // https only (plan Q9). Dropping the src here and the element after the
      // walk avoids mutating the tree while DOMPurify is iterating it.
      if (!/^https:\/\//i.test(node.getAttribute('src') || '')) {
        node.removeAttribute('src')
        return
      }
      node.setAttribute('loading', 'lazy')
      node.setAttribute('decoding', 'async')
      node.setAttribute('referrerpolicy', 'no-referrer')
    }
    if (node.nodeName === 'A') {
      const href = node.getAttribute('href') || ''
      if (/^https?:\/\//i.test(href)) {
        let external = true
        try { external = new URL(href).origin !== window.location.origin } catch { /* keep external */ }
        if (external) {
          node.setAttribute('target', '_blank')
          node.setAttribute('rel', 'noopener noreferrer')
        }
      }
    }
  })
  return purify
}

export function renderMarkdown(md) {
  if (!md || typeof window === 'undefined') return ''
  const html = parser.parse(String(md))
  const fragment = getPurify().sanitize(html, { ...BLOG_SANITIZE, RETURN_DOM_FRAGMENT: true })

  fragment.querySelectorAll('img:not([src])').forEach((img) => img.remove())
  // Code blocks and tables scroll sideways on a phone; tabindex lets keyboard
  // users scroll them too. Only fixed constants are added after sanitizing.
  fragment.querySelectorAll('pre').forEach((pre) => pre.setAttribute('tabindex', '0'))
  fragment.querySelectorAll('table').forEach((table) => {
    const wrap = document.createElement('div')
    wrap.className = 'blog-table'
    wrap.setAttribute('tabindex', '0')
    wrap.setAttribute('role', 'region')
    wrap.setAttribute('aria-label', 'Table')
    table.replaceWith(wrap)
    wrap.appendChild(table)
  })
  // Off-site links open a new tab (set in the hook above), so each one says so
  // to screen readers, the same notice the footer's external links carry.
  fragment.querySelectorAll('a[target="_blank"]').forEach((a) => {
    const note = document.createElement('span')
    note.className = 'sr-only'
    note.textContent = ' (opens in a new tab)'
    a.appendChild(note)
  })

  const container = document.createElement('div')
  container.appendChild(fragment)
  return container.innerHTML
}
