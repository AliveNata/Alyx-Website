// Same rule as server/src/blogRules.js (SLUG_RE, SLUG_MAX) and the blog_posts
// check constraint. Keep the three identical: the client check only saves a
// round trip, the server and the database are the authority.
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export const SLUG_MAX = 80

export const isValidSlug = (s) => typeof s === 'string' && s.length <= SLUG_MAX && SLUG_RE.test(s)

// NFKD first so "Café" becomes "cafe" instead of "caf"; the cut happens before
// the last trim so a hyphen left at position 80 is removed too.
export function slugify(title) {
  return String(title || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, SLUG_MAX)
    .replace(/^-+|-+$/g, '')
}
