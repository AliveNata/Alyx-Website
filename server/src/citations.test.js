import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildCitations, CITATION_CAP } from './citations.js'

// Run: node --test src/citations.test.js

test('home section citations are unchanged', () => {
  const out = buildCitations([{ anchor: '#projects' }, { anchor: '#about' }, { anchor: '#projects' }])

  assert.deepEqual(out, [
    { anchor: '#projects', section: 'projects' },
    { anchor: '#about', section: 'about' },
  ])
})

test('a /blog/<slug> anchor becomes a blog citation', () => {
  const out = buildCitations([{ anchor: '/blog/my-first-post' }])

  assert.deepEqual(out, [{ anchor: '/blog/my-first-post', section: 'blog', slug: 'my-first-post' }])
})

test('malformed blog anchors and unknown sections are dropped', () => {
  const bad = ['/blog/Bad-Slug', '/blog/a--b', '/blog/a/b', '/blog/', 'https://evil.test/blog/x', '/blog/x?y=1', '#nope']

  assert.deepEqual(buildCitations(bad.map((anchor) => ({ anchor }))), [])
})

test('blog citations dedupe by slug', () => {
  const out = buildCitations([{ anchor: '/blog/a' }, { anchor: '/blog/a' }, { anchor: '/blog/b' }])

  assert.deepEqual(out.map((c) => c.slug), ['a', 'b'])
})

test('blog and section citations share the cap', () => {
  const out = buildCitations([
    { anchor: '/blog/a' },
    { anchor: '#skills' },
    { anchor: '/blog/b' },
    { anchor: '#about' },
  ])

  assert.equal(out.length, CITATION_CAP)
  assert.deepEqual(out.map((c) => c.section), ['blog', 'skills', 'blog'])
})

test('junk input yields no citations', () => {
  assert.deepEqual(buildCitations(null), [])
  assert.deepEqual(buildCitations([null, {}, { anchor: '' }]), [])
})
