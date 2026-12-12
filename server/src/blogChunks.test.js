import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildBlogChunks, markdownToPlain, MAX_CHARS, MAX_CHUNKS_PER_POST } from './blogChunks.js'

// Run: node --test src/blogChunks.test.js

const sentenceBlock = (n) => Array.from({ length: n }, (_, i) => `Sentence number ${i} talks about pipelines.`).join(' ')

test('short post gives one chunk with title and excerpt', () => {
  const chunks = buildBlogChunks({ id: 7, slug: 'short', title: 'Short', excerpt: 'Quick one', body_md: 'Just a line.' })

  assert.equal(chunks.length, 1)
  assert.deepEqual(chunks[0], {
    source_table: 'blog_posts',
    source_id: '7:0',
    anchor: '/blog/short',
    content: 'Blog post: Short. Quick one. Just a line.',
  })
})

test('empty body still gives one chunk from title and excerpt', () => {
  const chunks = buildBlogChunks({ id: 1, slug: 'e', title: 'Empty', excerpt: 'Nothing yet', body_md: '' })

  assert.equal(chunks.length, 1)
  assert.equal(chunks[0].content, 'Blog post: Empty. Nothing yet')
})

test('long post splits into sized chunks with sequential ids and one anchor', () => {
  const body = ['## One', sentenceBlock(40), '', sentenceBlock(10), '## Two', 'x'.repeat(2500)].join('\n')
  const post = { id: 3, slug: 'long-post', title: 'Long', excerpt: 'Ex', body_md: body }

  const chunks = buildBlogChunks(post)

  assert.ok(chunks.length > 2)
  chunks.forEach((c, i) => {
    assert.equal(c.source_id, `3:${i}`)
    assert.equal(c.anchor, '/blog/long-post')
    const prefix = i === 0 ? 'Blog post: Long. Ex. ' : 'Blog post: Long. '
    assert.ok(c.content.startsWith(prefix), c.content.slice(0, 40))
    assert.ok(c.content.length - prefix.length <= MAX_CHARS, `chunk ${i} is ${c.content.length}`)
  })
  // Later chunks carry no excerpt so it is embedded once.
  assert.ok(!chunks[1].content.startsWith('Blog post: Long. Ex.'))
})

test('a long paragraph is cut at a sentence end when one is in reach', () => {
  const chunks = buildBlogChunks({ id: 4, slug: 's', title: 'T', excerpt: '', body_md: sentenceBlock(60) })

  assert.ok(chunks.length >= 2)
  assert.ok(chunks[0].content.endsWith('pipelines.'))
})

test('chunk count is capped per post', () => {
  const body = Array.from({ length: 30 }, (_, i) => `## Part ${i}\n\nText ${i}.`).join('\n\n')
  const originalWarn = console.warn
  const warnings = []
  console.warn = (...args) => warnings.push(args.join(' '))

  let chunks
  try {
    chunks = buildBlogChunks({ id: 9, slug: 'cap', title: 'Cap', excerpt: '', body_md: body })
  } finally {
    console.warn = originalWarn
  }

  assert.equal(chunks.length, MAX_CHUNKS_PER_POST)
  assert.equal(chunks.at(-1).source_id, `9:${MAX_CHUNKS_PER_POST - 1}`)
  assert.equal(warnings.length, 1)
  assert.match(warnings[0], /post 9/)
})

test('markup is gone: no link syntax or heading marks left', () => {
  const body = [
    '# Title here',
    '',
    'See [the docs](https://example.com/x) and ![a chart](https://example.com/c.png).',
    '',
    '| a | b |',
    '|---|---|',
    '| 1 | 2 |',
    '',
    '<div style="x">raw</div> **bold** and _em_ and `code`',
  ].join('\n')

  const chunks = buildBlogChunks({ id: 2, slug: 'm', title: 'M', excerpt: '', body_md: body })
  const text = chunks.map((c) => c.content).join(' ')

  assert.doesNotMatch(text, /\]\(/)
  assert.doesNotMatch(text, /#/)
  assert.doesNotMatch(text, /[|*<>`]/)
  assert.match(text, /See the docs and a chart\./)
  assert.match(text, /bold and em and code/)
})

test('markdownToPlain strips headings, links and fences but keeps code text', () => {
  const md = '## Setup\n\nRead [this](https://a.example).\n\n```sql\nselect 1;\n```\n'

  assert.equal(markdownToPlain(md), 'Setup Read this. select 1;')
})

test('markdownToPlain keeps snake_case identifiers intact', () => {
  assert.equal(markdownToPlain('Use dim_customer_v2 here.'), 'Use dim_customer_v2 here.')
})
