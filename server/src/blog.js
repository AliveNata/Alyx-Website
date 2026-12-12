import { Router } from 'express'
import { requireAuth } from './auth.js'
import { scheduleReindex } from './reindex.js'
import { clearCache } from './cache.js'
import { validatePostInput, MESSAGES } from './blogRules.js'
import { postDescription } from './pageMeta.js'
import {
  listVisiblePosts,
  findVisiblePostBySlug,
  listAllPosts,
  getPostById,
  insertPost,
  updatePost,
  deletePost,
} from './blogPosts.js'

// Blog API (blog plan T3). Public reads go through the visibility helpers in
// blogPosts.js; the admin routes see every post and sit behind requireAuth.

const NOT_FOUND = { error: 'Not found' }

export const blogPublicRouter = Router()

blogPublicRouter.get('/', async (_req, res) => {
  const posts = await listVisiblePosts()
  // Pick fields explicitly: updated_at is fetched for the sitemap but is not
  // part of the public list shape.
  res.json(posts.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    cover_image: p.cover_image,
    published_at: p.published_at,
  })))
})

// Invalid, unknown, draft and future slugs all answer the same 404, so the API
// never confirms that a hidden post exists.
blogPublicRouter.get('/:slug', async (req, res) => {
  const post = await findVisiblePostBySlug(req.params.slug)
  if (!post) return res.status(404).json(NOT_FOUND)
  res.json({
    id: post.id,
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    body_md: post.body_md,
    cover_image: post.cover_image,
    published_at: post.published_at,
    description: postDescription(post),
  })
})

export const blogAdminRouter = Router()
blogAdminRouter.use(requireAuth)

const INT_MAX = 2147483647

// Ids are serial ints. Anything else (or a value past the int range, which pg
// would reject with a 500) cannot name a post, so it is a 404.
function parseId(raw) {
  if (!/^\d+$/.test(raw)) return null
  const id = Number(raw)
  return id >= 1 && id <= INT_MAX ? id : null
}

const publicUrl = () => process.env.PUBLIC_URL || ''

// A cached chat answer can quote a post that was just unpublished, edited or
// deleted, and the reindex that clears the cache runs later on a debounce. Clear
// it right after the write as well. The post is already saved at this point, so
// a failed clear is logged instead of turning the save into a 500; the clear at
// the end of the reindex and the cache TTL remain the backstops.
async function clearChatCache() {
  try {
    await clearCache()
  } catch (e) {
    console.error('[blog] cache clear failed (reindex clears it again):', e.message)
  }
}

// Map constraint failures to the same field errors the validator returns, so
// the editor shows one kind of message whether the app or the DB caught it.
function sendDbError(err, res) {
  if (err?.code === '23505' && err.constraint === 'blog_posts_slug_key') {
    return res.status(409).json({ error: MESSAGES.slugTaken, fields: { slug: MESSAGES.slugTaken } })
  }
  if (err?.code === '23514') {
    const fields = err.constraint === 'blog_posts_slug_format' ? { slug: MESSAGES.slug } : {}
    return res.status(400).json({ error: 'Invalid post', fields })
  }
  // datetime_field_overflow: a date the validator let through but Postgres
  // cannot store is still a bad field, not a server fault.
  if (err?.code === '22008') {
    return res.status(400).json({ error: 'Invalid post', fields: { published_at: MESSAGES.publishedAt } })
  }
  throw err
}

blogAdminRouter.get('/', async (_req, res) => {
  res.json(await listAllPosts())
})

blogAdminRouter.get('/:id', async (req, res) => {
  const id = parseId(req.params.id)
  const post = id ? await getPostById(id) : null
  if (!post) return res.status(404).json(NOT_FOUND)
  res.json(post)
})

blogAdminRouter.post('/', async (req, res) => {
  const result = validatePostInput(req.body, { publicUrl: publicUrl() })
  if (!result.ok) return res.status(400).json({ error: 'Invalid post', fields: result.errors })
  let post
  try {
    post = await insertPost(result.value)
  } catch (err) {
    return sendDbError(err, res)
  }
  await clearChatCache()
  scheduleReindex()
  res.status(201).json(post)
})

blogAdminRouter.put('/:id', async (req, res) => {
  const id = parseId(req.params.id)
  if (!id) return res.status(404).json(NOT_FOUND)
  const result = validatePostInput(req.body, { publicUrl: publicUrl() })
  if (!result.ok) return res.status(400).json({ error: 'Invalid post', fields: result.errors })
  let post
  try {
    post = await updatePost(id, result.value)
  } catch (err) {
    return sendDbError(err, res)
  }
  if (!post) return res.status(404).json(NOT_FOUND)
  await clearChatCache()
  scheduleReindex()
  res.json(post)
})

blogAdminRouter.delete('/:id', async (req, res) => {
  const id = parseId(req.params.id)
  if (!id || !(await deletePost(id))) return res.status(404).json(NOT_FOUND)
  await clearChatCache()
  scheduleReindex()
  res.json({ ok: true })
})
