import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildSitemapXml, escapeXml } from './sitemap.js'

// Run: node --test src/sitemap.test.js

const SITE = 'https://alyxlabs.tech'
const locs = (xml) => [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1])

test('home and /blog are always listed, even with no posts', () => {
  const xml = buildSitemapXml({ siteUrl: SITE, posts: [] })

  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n'))
  assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/)
  assert.deepEqual(locs(xml), [`${SITE}/`, `${SITE}/blog`])
  assert.match(xml, /<\/urlset>\n$/)
})

test('one url per post with lastmod as the later UTC day', () => {
  const posts = [
    { slug: 'a', published_at: '2026-12-10T23:30:00.000Z', updated_at: '2026-12-11T01:00:00.000Z' },
    { slug: 'b', published_at: new Date('2026-12-12T08:00:00Z'), updated_at: new Date('2026-12-01T08:00:00Z') },
  ]

  const xml = buildSitemapXml({ siteUrl: SITE, posts })

  assert.deepEqual(locs(xml), [`${SITE}/`, `${SITE}/blog`, `${SITE}/blog/a`, `${SITE}/blog/b`])
  const mods = [...xml.matchAll(/<lastmod>([^<]*)<\/lastmod>/g)].map((m) => m[1])
  assert.deepEqual(mods, ['2026-12-11', '2026-12-12'])
  for (const m of mods) assert.match(m, /^\d{4}-\d{2}-\d{2}$/)
})

test('escapeXml handles & < > quotes', () => {
  assert.equal(escapeXml(`a&b<c>"d"'e'`), 'a&amp;b&lt;c&gt;&quot;d&quot;&apos;e&apos;')
})

test('a site URL with & and < is escaped in loc', () => {
  const xml = buildSitemapXml({ siteUrl: 'https://x.test/?a=1&b=<2>', posts: [] })

  assert.match(xml, /<loc>https:\/\/x\.test\/\?a=1&amp;b=&lt;2&gt;\/<\/loc>/)
  assert.doesNotMatch(xml, /&b=/)
})
