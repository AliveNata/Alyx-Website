// Pure sitemap builder (blog plan T8). blogPages.js passes visible posts in;
// nothing here decides visibility.

export function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

// A post's last change is whichever is later: going live or its last edit.
// Search engines only need the day, in UTC so it does not shift by server zone.
function lastmod(post) {
  const times = [post.published_at, post.updated_at]
    .map((t) => (t ? new Date(t).getTime() : Number.NaN))
    .filter((t) => Number.isFinite(t))
  if (times.length === 0) return null
  return new Date(Math.max(...times)).toISOString().slice(0, 10)
}

function urlEntry(loc, mod) {
  const lines = ['  <url>', `    <loc>${escapeXml(loc)}</loc>`]
  if (mod) lines.push(`    <lastmod>${mod}</lastmod>`)
  lines.push('  </url>')
  return lines.join('\n')
}

export function buildSitemapXml({ siteUrl, posts }) {
  const entries = [urlEntry(`${siteUrl}/`), urlEntry(`${siteUrl}/blog`)]
  for (const post of Array.isArray(posts) ? posts : []) {
    entries.push(urlEntry(`${siteUrl}/blog/${post.slug}`, lastmod(post)))
  }
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n')
}
