import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  escapeHtml,
  buildPostMeta,
  buildBlogListMeta,
  buildNotFoundMeta,
  injectMeta,
  postDescription,
  BLOG_META,
  META_START,
  META_END,
} from './pageMeta.js'

// Run: node --test src/pageMeta.test.js

const SITE = 'https://alyxlabs.tech'
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const titleOf = (block) => block.match(/<title>([^<]*)<\/title>/)[1]

const post = {
  id: 1,
  slug: 'hello-world',
  title: 'Hello world',
  excerpt: 'A short excerpt.',
  body_md: '# Heading\n\nBody text.',
  cover_image: 'https://cdn.example.com/cover.jpg',
  published_at: '2026-12-12T10:00:00.000Z',
}

test('escapeHtml neutralizes tags, quotes and ampersands', () => {
  assert.equal(
    escapeHtml('"><script>alert(1)</script>'),
    '&quot;&gt;&lt;script&gt;alert(1)&lt;/script&gt;',
  )
  assert.equal(escapeHtml("Tom & Jerry's"), 'Tom &amp; Jerry&#39;s')
})

test('post block is an article with canonical and cover image', () => {
  const block = buildPostMeta({ siteUrl: SITE, post })

  assert.match(block, /<meta property="og:type" content="article" \/>/)
  assert.match(block, /<link rel="canonical" href="https:\/\/alyxlabs\.tech\/blog\/hello-world" \/>/)
  assert.match(block, /<meta property="og:url" content="https:\/\/alyxlabs\.tech\/blog\/hello-world" \/>/)
  assert.match(block, /<meta property="og:image" content="https:\/\/cdn\.example\.com\/cover\.jpg" \/>/)
  assert.match(block, /<meta name="twitter:image" content="https:\/\/cdn\.example\.com\/cover\.jpg" \/>/)
  assert.match(block, /article:published_time" content="2026-12-12T10:00:00\.000Z"/)
  assert.doesNotMatch(block, /og:image:width/)
})

test('post without cover uses og-image.jpg with width and height', () => {
  const block = buildPostMeta({ siteUrl: SITE, post: { ...post, cover_image: '' } })

  assert.match(block, /<meta property="og:image" content="https:\/\/alyxlabs\.tech\/og-image\.jpg\?v=2" \/>/)
  assert.match(block, /og:image:width" content="1200"/)
  assert.match(block, /og:image:height" content="630"/)
})

test('hostile title and excerpt are escaped once and create no tag', () => {
  const evil = { ...post, title: '"><script>alert(1)</script> & co', excerpt: `<b>it's</b> & "q"` }

  const block = buildPostMeta({ siteUrl: SITE, post: evil })

  assert.doesNotMatch(block, /<script>/)
  assert.doesNotMatch(block, /<b>/)
  assert.match(block, /&quot;&gt;&lt;script&gt;alert\(1\)&lt;\/script&gt; &amp; co \| Alief/)
  assert.doesNotMatch(block, /&amp;amp;/)
})

test('not-found block has noindex and no post data', () => {
  const block = buildNotFoundMeta({ siteUrl: SITE })

  assert.match(block, /<meta name="robots" content="noindex" \/>/)
  assert.match(block, /<meta property="og:type" content="website" \/>/)
  assert.match(block, /<meta property="og:url" content="https:\/\/alyxlabs\.tech\/blog" \/>/)
  assert.equal(titleOf(block), 'Post not found | Alief')
  assert.doesNotMatch(block, /hello-world|Hello world/)
})

test('every title ends with " | Alief"', () => {
  const blocks = [
    buildPostMeta({ siteUrl: SITE, post }),
    buildBlogListMeta({ siteUrl: SITE }),
    buildNotFoundMeta({ siteUrl: SITE }),
  ]
  for (const block of blocks) assert.ok(titleOf(block).endsWith(' | Alief'), titleOf(block))
})

test('blog list block uses BLOG_META and the /blog canonical', () => {
  const block = buildBlogListMeta({ siteUrl: SITE })

  assert.equal(titleOf(block), BLOG_META.title)
  assert.match(block, /<link rel="canonical" href="https:\/\/alyxlabs\.tech\/blog" \/>/)
})

test('postDescription: excerpt collapsed and cut at 200', () => {
  assert.equal(postDescription({ excerpt: '  a \n\n b  ' }), 'a b')
  const long = postDescription({ excerpt: 'x'.repeat(250) })
  assert.equal(long, `${'x'.repeat(200)}...`)
})

test('postDescription: blank excerpt falls back to 160 chars of plain body', () => {
  const body = `## Intro\n\nSome [linked](https://a.example) text. ${'y'.repeat(300)}`

  const desc = postDescription({ excerpt: '  ', body_md: body })

  assert.ok(desc.startsWith('Intro Some linked text.'))
  assert.equal(desc.length, 160)
})

test('postDescription: empty post falls back to the blog description', () => {
  assert.equal(postDescription({ excerpt: '', body_md: '' }), BLOG_META.description)
})

test('injection only touches the text between the markers and keeps $&', () => {
  const html = `<head><title>keep-before</title>${META_START}<title>old</title>${META_END}<link keep-after></head>`

  const out = injectMeta(html, '<title>A $& B $1 $$</title>')

  assert.equal(out, `<head><title>keep-before</title>${META_START}<title>A $& B $1 $$</title>${META_END}<link keep-after></head>`)
})

test('missing markers return null so the caller serves the HTML unchanged', () => {
  assert.equal(injectMeta('<head></head>', 'x'), null)
  assert.equal(injectMeta(`<head>${META_START}</head>`, 'x'), null)
  assert.equal(injectMeta(`<head>${META_END}${META_START}</head>`, 'x'), null)
})

test('repo index.html has each marker exactly once, start before end', () => {
  const html = fs.readFileSync(path.resolve(__dirname, '../../index.html'), 'utf8')

  assert.equal(html.split(META_START).length - 1, 1)
  assert.equal(html.split(META_END).length - 1, 1)
  assert.ok(html.indexOf(META_START) < html.indexOf(META_END))
})
