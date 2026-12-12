import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isValidSlug, validatePostInput, SLUG_MAX } from './blogRules.js'

// Run: node --test src/blogRules.test.js

const PUBLIC_URL = 'http://localhost:4000'
const base = {
  title: 'Hello',
  slug: 'hello',
  excerpt: '',
  body_md: '',
  cover_image: '',
  published: false,
  published_at: null,
}
const validate = (patch) => validatePostInput({ ...base, ...patch }, { publicUrl: PUBLIC_URL })

test('valid slugs pass', () => {
  for (const slug of ['a', 'a-1', 'a'.repeat(SLUG_MAX)]) {
    assert.equal(isValidSlug(slug), true, slug)
  }
})

test('invalid slugs fail', () => {
  for (const slug of ['Hello', 'a b', '-a', 'a-', 'a--b', 'a'.repeat(SLUG_MAX + 1), 'café', '', null]) {
    assert.equal(isValidSlug(slug), false, String(slug))
  }
})

test('invalid slug returns the editor message', () => {
  const result = validate({ slug: 'Bad Slug' })

  assert.equal(result.ok, false)
  assert.equal(result.errors.slug, 'Use lowercase letters, numbers and hyphens only')
})

test('missing title returns fields.title with the editor message', () => {
  const result = validate({ title: '   ' })

  assert.equal(result.ok, false)
  assert.equal(result.errors.title, 'Add a title')
})

test('title is trimmed', () => {
  const result = validate({ title: '  Hello  ' })

  assert.equal(result.ok, true)
  assert.equal(result.value.title, 'Hello')
})

test('cover accepts empty, own uploads and https', () => {
  for (const cover of ['', `${PUBLIC_URL}/uploads/x.png`, 'https://cdn.example.com/a.jpg']) {
    assert.equal(validate({ cover_image: cover }).ok, true, cover)
  }
})

test('cover rejects javascript: and foreign http with the editor message', () => {
  for (const cover of ['javascript:alert(1)', 'http://evil/x.png']) {
    const result = validate({ cover_image: cover })
    assert.equal(result.ok, false, cover)
    assert.equal(result.errors.cover_image, 'Use an https image URL')
  }
})

test('published must be strictly true', () => {
  assert.equal(validate({ published: 'true' }).value.published, false)
  assert.equal(validate({ published: 1 }).value.published, false)
  assert.equal(validate({ published: true }).value.published, true)
})

test('empty published_at becomes null, a date becomes ISO, junk fails', () => {
  assert.equal(validate({ published_at: '' }).value.published_at, null)
  assert.equal(validate({ published_at: '2026-12-12T10:00:00Z' }).value.published_at, '2026-12-12T10:00:00.000Z')
  assert.equal(validate({ published_at: 'not a date' }).ok, false)
})

test('published_at outside the years 1970 to 9999 fails with the date message', () => {
  // Arrange
  const outside = ['1969-12-31T23:59:59Z', '0001-01-01T00:00:00Z', '+010000-01-01T00:00:00Z', '+275760-09-13T00:00:00Z']
  const edges = ['1970-01-01T00:00:00Z', '9999-12-31T23:59:59Z']

  // Act
  const rejected = outside.map((d) => validate({ published_at: d }))
  const accepted = edges.map((d) => validate({ published_at: d }))

  // Assert
  for (const r of rejected) {
    assert.equal(r.ok, false)
    assert.equal(r.errors.published_at, 'Use a valid date and time')
  }
  for (const r of accepted) assert.equal(r.ok, true)
})

test('excerpt of 1000 passes, 1001 fails with the message', () => {
  assert.equal(validate({ excerpt: 'x'.repeat(1000) }).ok, true)

  const result = validate({ excerpt: 'x'.repeat(1001) })

  assert.equal(result.ok, false)
  assert.equal(result.errors.excerpt, 'Keep the excerpt under 1000 characters')
})

test('non-object body reports every required field', () => {
  const result = validatePostInput(null, { publicUrl: PUBLIC_URL })

  assert.equal(result.ok, false)
  assert.ok(result.errors.title)
  assert.ok(result.errors.slug)
})
