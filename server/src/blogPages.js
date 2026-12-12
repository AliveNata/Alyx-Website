import { Router } from 'express'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { findVisiblePostBySlug, listVisiblePosts } from './blogPosts.js'
import { buildBlogListMeta, buildPostMeta, buildNotFoundMeta, injectMeta } from './pageMeta.js'
import { buildSitemapXml } from './sitemap.js'

// Head tags for /blog pages and the sitemap (blog plan T15, T8). Only the
// page-meta block changes; the body stays the SPA build so React still renders.

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const indexPath = () => process.env.SPA_INDEX_PATH || path.resolve(__dirname, '../../dist/index.html')
// Canonical URLs never end in '/', so a trailing slash in the env is dropped.
const siteUrl = () => (process.env.SITE_URL || 'https://alyxlabs.tech').replace(/\/+$/, '')

// A stat per request picks up a fresh build without an API restart. Post data
// is never cached: publishing must show on the next request.
let indexCache = { file: '', mtimeMs: 0, html: '' }

async function loadIndexHtml() {
  const file = indexPath()
  const stat = await fs.stat(file)
  if (indexCache.file !== file || indexCache.mtimeMs !== stat.mtimeMs) {
    indexCache = { file, mtimeMs: stat.mtimeMs, html: await fs.readFile(file, 'utf8') }
  }
  return indexCache.html
}

// Logged once per process: a build without markers would otherwise flood the
// log on every blog request.
let missingMarkerLogged = false

async function sendPage(res, status, block) {
  let html
  try {
    html = await loadIndexHtml()
  } catch (err) {
    console.error('[blog-pages] SPA index not readable at', indexPath(), err.message)
    return res.status(500).type('text/plain; charset=utf-8').send('Site build missing')
  }
  const injected = injectMeta(html, block)
  if (injected === null && !missingMarkerLogged) {
    missingMarkerLogged = true
    console.error('[blog-pages] page-meta markers missing in', indexPath(), '; serving the build without page tags')
  }
  res
    .status(status)
    .set({
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    })
    .send(injected ?? html)
}

export const blogPagesRouter = Router()

blogPagesRouter.get('/blog', async (_req, res) => {
  await sendPage(res, 200, buildBlogListMeta({ siteUrl: siteUrl() }))
})

// Hidden and unknown posts get a real 404 with the full SPA so the browser
// still shows the not-found view, and crawlers drop the address.
blogPagesRouter.get('/blog/:slug', async (req, res) => {
  let post
  try {
    post = await findVisiblePostBySlug(req.params.slug)
  } catch (e) {
    // A DB error must still serve the site: the SPA then shows its own error
    // state instead of the browser getting the API's JSON error body.
    console.error('[blog-pages]', e)
    return sendPage(res, 503, buildNotFoundMeta({ siteUrl: siteUrl() }))
  }
  if (!post) return sendPage(res, 404, buildNotFoundMeta({ siteUrl: siteUrl() }))
  await sendPage(res, 200, buildPostMeta({ siteUrl: siteUrl(), post }))
})

// Deeper paths under /blog are never pages.
blogPagesRouter.get('/blog/*', async (_req, res) => {
  await sendPage(res, 404, buildNotFoundMeta({ siteUrl: siteUrl() }))
})

blogPagesRouter.get('/sitemap.xml', async (_req, res) => {
  const posts = await listVisiblePosts()
  res
    .status(200)
    .set({ 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'no-cache' })
    .send(buildSitemapXml({ siteUrl: siteUrl(), posts }))
})
