// Pure validation for blog posts (blog plan T3). No DB or Express here so the
// rules can be unit tested and stay identical between POST and PUT.

// Keep identical to src/lib/slug.js and the blog_posts_slug_format check: the
// server never builds slugs, it only accepts the editor's.
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export const SLUG_MAX = 80

const TITLE_MAX = 200
// Abuse bound only; the editor shows no limit (contract addendum D).
const EXCERPT_MAX = 1000
const BODY_MAX = 100000
const COVER_MAX = 500

// Field messages the editor shows verbatim under each input (DESIGN.md 5i).
export const MESSAGES = {
  title: 'Add a title',
  titleLong: `Keep the title under ${TITLE_MAX} characters`,
  slug: 'Use lowercase letters, numbers and hyphens only',
  slugTaken: 'Another post already uses this slug',
  excerpt: `Keep the excerpt under ${EXCERPT_MAX} characters`,
  body: `Keep the body under ${BODY_MAX} characters`,
  cover: 'Use an https image URL',
  publishedAt: 'Use a valid date and time',
}

export function isValidSlug(slug) {
  return typeof slug === 'string' && slug.length <= SLUG_MAX && SLUG_RE.test(slug)
}

const str = (v) => (typeof v === 'string' ? v : '')

// Only our uploads or https. Own uploads are checked by prefix because they are
// plain http in local dev.
function isAllowedCover(cover, publicUrl) {
  if (cover === '') return true
  const base = str(publicUrl).replace(/\/+$/, '')
  if (base && cover.startsWith(`${base}/uploads/`)) return true
  return /^https:\/\//i.test(cover)
}

// Date.parse accepts years like 0001 or +275760, and toISOString turns a year
// past 9999 into "+010000-...", which Postgres rejects with a 500. A blog date
// outside 1970 to 9999 is a typo either way, so it gets the field message.
function isSaneYear(ms) {
  if (Number.isNaN(ms)) return false
  const year = new Date(ms).getUTCFullYear()
  return year >= 1970 && year <= 9999
}

// Returns { ok: true, value } with a normalized row, or { ok: false, errors }
// where errors maps field name to the message the editor shows.
export function validatePostInput(body, { publicUrl } = {}) {
  const input = body && typeof body === 'object' ? body : {}
  const errors = {}

  const title = str(input.title).trim()
  if (!title) errors.title = MESSAGES.title
  else if (title.length > TITLE_MAX) errors.title = MESSAGES.titleLong

  const slug = str(input.slug)
  if (!isValidSlug(slug)) errors.slug = MESSAGES.slug

  const excerpt = str(input.excerpt)
  if (excerpt.length > EXCERPT_MAX) errors.excerpt = MESSAGES.excerpt

  const bodyMd = str(input.body_md)
  if (bodyMd.length > BODY_MAX) errors.body_md = MESSAGES.body

  const cover = str(input.cover_image).trim()
  if (cover.length > COVER_MAX || !isAllowedCover(cover, publicUrl)) errors.cover_image = MESSAGES.cover

  // Strict so a stringly "true" from a sloppy client can never publish a post.
  const published = input.published === true

  let publishedAt = null
  const rawDate = input.published_at
  if (rawDate == null || rawDate === '') {
    publishedAt = null
  } else if (typeof rawDate === 'string' && isSaneYear(Date.parse(rawDate))) {
    publishedAt = new Date(rawDate).toISOString()
  } else {
    errors.published_at = MESSAGES.publishedAt
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors }
  return {
    ok: true,
    value: {
      title,
      slug,
      excerpt,
      body_md: bodyMd,
      cover_image: cover,
      published,
      published_at: publishedAt,
    },
  }
}
