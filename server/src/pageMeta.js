// Pure head-tag builders for link previews (blog plan T15), kept apart from
// blogPages.js so everything inside the page-meta markers is unit tested.

import { markdownToPlain } from './blogChunks.js'

export const META_START = '<!-- page-meta:start -->'
export const META_END = '<!-- page-meta:end -->'

// Bump ?v= whenever public/og-image.jpg changes: LinkedIn and WhatsApp cache the
// image by its URL, so a new file at the same address keeps the old preview.
// index.html carries the same path.
export const OG_IMAGE_PATH = '/og-image.jpg?v=2'

// Mirrored in src/lib/siteMeta.js so client navigation sets the same strings.
export const BLOG_META = {
  title: 'Blog | Alief',
  description: 'Blog posts by Alief, Data Engineer and Business Intelligence in Jakarta.',
}
export const NOT_FOUND_META = {
  title: 'Post not found | Alief',
  description: 'There is no published post at this address.',
}
const TITLE_SUFFIX = ' | Alief'
const DEFAULT_IMAGE_ALT = 'Alief'

const EXCERPT_CUT = 200
const BODY_CUT = 160

// `&` first so the entities produced by the later replacements stay intact.
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

const collapse = (s) => String(s ?? '').replace(/\s+/g, ' ').trim()

// One description for both the injected tags and GET /api/blog/:slug, so a
// shared link and the page after hydration never disagree.
export function postDescription(post) {
  const excerpt = collapse(post?.excerpt)
  if (excerpt) return excerpt.length > EXCERPT_CUT ? `${excerpt.slice(0, EXCERPT_CUT).trimEnd()}...` : excerpt
  const plain = markdownToPlain(post?.body_md || '')
  if (plain) return plain.slice(0, BODY_CUT).trim()
  return BLOG_META.description
}

const meta = (attr, key, value) => `<meta ${attr}="${key}" content="${escapeHtml(value)}" />`

function defaultImageTags(siteUrl) {
  return [
    meta('property', 'og:image', `${siteUrl}${OG_IMAGE_PATH}`),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('property', 'og:image:alt', DEFAULT_IMAGE_ALT),
  ]
}

const toBlock = (lines) => `\n    ${lines.join('\n    ')}\n    `

export function buildBlogListMeta({ siteUrl }) {
  const url = `${siteUrl}/blog`
  return toBlock([
    `<title>${escapeHtml(BLOG_META.title)}</title>`,
    meta('name', 'description', BLOG_META.description),
    `<link rel="canonical" href="${escapeHtml(url)}" />`,
    meta('property', 'og:type', 'website'),
    meta('property', 'og:url', url),
    meta('property', 'og:title', BLOG_META.title),
    meta('property', 'og:description', BLOG_META.description),
    ...defaultImageTags(siteUrl),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', BLOG_META.title),
    meta('name', 'twitter:description', BLOG_META.description),
    meta('name', 'twitter:image', `${siteUrl}${OG_IMAGE_PATH}`),
  ])
}

export function buildPostMeta({ siteUrl, post }) {
  const url = `${siteUrl}/blog/${post.slug}`
  const title = `${post.title}${TITLE_SUFFIX}`
  const description = postDescription(post)
  const cover = String(post.cover_image || '')
  const hasCover = /^https?:\/\//i.test(cover)
  const image = hasCover ? cover : `${siteUrl}${OG_IMAGE_PATH}`
  const imageTags = hasCover
    ? [meta('property', 'og:image', image), meta('property', 'og:image:alt', post.title)]
    : [
        meta('property', 'og:image', image),
        meta('property', 'og:image:width', '1200'),
        meta('property', 'og:image:height', '630'),
        meta('property', 'og:image:alt', post.title),
      ]
  const lines = [
    `<title>${escapeHtml(title)}</title>`,
    meta('name', 'description', description),
    `<link rel="canonical" href="${escapeHtml(url)}" />`,
    meta('property', 'og:type', 'article'),
    meta('property', 'og:url', url),
    meta('property', 'og:title', title),
    meta('property', 'og:description', description),
    ...imageTags,
  ]
  if (post.published_at) {
    lines.push(meta('property', 'article:published_time', new Date(post.published_at).toISOString()))
  }
  lines.push(
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', title),
    meta('name', 'twitter:description', description),
    meta('name', 'twitter:image', image),
  )
  return toBlock(lines)
}

// Unknown, draft and future slugs all get this block, so the response never
// hints that a hidden post exists at the address.
export function buildNotFoundMeta({ siteUrl }) {
  const url = `${siteUrl}/blog`
  return toBlock([
    `<title>${escapeHtml(NOT_FOUND_META.title)}</title>`,
    meta('name', 'description', NOT_FOUND_META.description),
    meta('name', 'robots', 'noindex'),
    meta('property', 'og:type', 'website'),
    meta('property', 'og:url', url),
    meta('property', 'og:title', NOT_FOUND_META.title),
    meta('property', 'og:description', NOT_FOUND_META.description),
    ...defaultImageTags(siteUrl),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', NOT_FOUND_META.title),
    meta('name', 'twitter:description', NOT_FOUND_META.description),
    meta('name', 'twitter:image', `${siteUrl}${OG_IMAGE_PATH}`),
  ])
}

// Slice instead of String.replace, which expands `$&` in a title. Null means a
// marker is missing and the caller serves the HTML untouched.
export function injectMeta(html, block) {
  const start = html.indexOf(META_START)
  if (start === -1) return null
  const contentStart = start + META_START.length
  const end = html.indexOf(META_END, contentStart)
  if (end === -1) return null
  return html.slice(0, contentStart) + block + html.slice(end)
}
