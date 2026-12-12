// Section-level citations (P2-4), split out of chat.js so they can be tested
// without loading the chat router. The portfolio renders exactly these section
// ids (src/components/*), so a citation is only emitted when a retrieved chunk's
// anchor resolves to one of them. The set is the server-side allowlist: an
// unexpected anchor from the DB can never become a bogus deep-link, and the
// client rebuilds the href from its own copy of this set.
export const CITED_SECTIONS = new Set(['about', 'projects', 'skills', 'experience', 'recognition'])
export const CITATION_CAP = 3

// Blog chunks (blog plan T16) carry a page path instead of a home hash. Same
// slug grammar as blogRules.js SLUG_RE, anchored to the whole path, so only a
// well-formed /blog/<slug> can become a chip.
const BLOG_ANCHOR_RE = /^\/blog\/([a-z0-9]+(?:-[a-z0-9]+)*)$/

// Turn the retrieved-and-fed chunks into citations. Chunks arrive nearest-first,
// so first-seen order is best-similarity order: dedupe by section (or by slug for
// blog posts), keep that order, drop anything outside the allowlist, cap the
// count. Returns [{ anchor, section }] or, for posts, [{ anchor, section: 'blog',
// slug }]; the client maps each to a label and a target.
export function buildCitations(chunks) {
  const seen = new Set()
  const out = []
  for (const c of Array.isArray(chunks) ? chunks : []) {
    const anchor = c && c.anchor ? String(c.anchor) : ''
    const blog = anchor.match(BLOG_ANCHOR_RE)
    if (blog) {
      const key = `blog:${blog[1]}`
      if (seen.has(key)) continue
      seen.add(key)
      out.push({ anchor, section: 'blog', slug: blog[1] })
    } else {
      const section = anchor.replace(/^#/, '')
      if (!CITED_SECTIONS.has(section) || seen.has(section)) continue
      seen.add(section)
      out.push({ anchor: `#${section}`, section })
    }
    if (out.length >= CITATION_CAP) break
  }
  return out
}
