import { hasBlogIndexDrift } from './blogPosts.js'
import { scheduleReindex } from './reindex.js'

// A scheduled post goes live with no write to fire scheduleReindex, so this
// poll reindexes when the chatbot index drifts from the visible posts (T16).

let running = false

async function tick() {
  // Skip a tick that overlaps a slow previous one instead of stacking queries.
  if (running) return
  running = true
  try {
    if (await hasBlogIndexDrift()) scheduleReindex()
  } catch (e) {
    console.error('[blog-watch]', e)
  } finally {
    running = false
  }
}

// BLOG_INDEX_WATCH_MS=0 turns the watcher off, for example in a one-off script.
export function startBlogIndexWatch() {
  const ms = Number(process.env.BLOG_INDEX_WATCH_MS ?? 300000)
  if (!Number.isFinite(ms) || ms <= 0) return null
  // unref so the timer never keeps a process alive on its own.
  return setInterval(tick, ms).unref()
}
