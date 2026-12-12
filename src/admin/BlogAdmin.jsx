import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { adminDeletePost, adminListPosts, formatPostDateTime } from '../lib/blogApi'
import { FOCUS } from '../lib/uiClasses'

// Admin class strings for the blog screens (DESIGN 5g). The older admin label
// style (uppercase, tracked, gray-500) fails AA, so these screens use their own.
export const ADM_LABEL = 'block text-sm text-gray-200 mb-2'
export const ADM_HELP = 'mt-2 text-xs leading-relaxed text-gray-400'
// Based on inputCls in fields.jsx, plus a visible keyboard ring, a 44px height
// and a gray-400 placeholder (gray-600 is 2.53:1 on the admin surface).
export const ADM_INPUT = 'w-full min-h-11 px-3 py-2 bg-primary border border-surface-border rounded-lg text-white placeholder-gray-400 text-sm focus:outline-none focus:border-accent-cyan/50 transition-colors focus-visible:ring-2 focus-visible:ring-accent-cyan'
export const ADM_ERROR = 'mt-2 text-xs text-red-400'
export const ADM_PRIMARY = 'inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-lg bg-accent-cyan text-primary text-sm font-mono font-semibold hover:bg-accent-cyan/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed ' + FOCUS
export const ADM_GHOST = 'inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-lg border border-surface-border text-sm font-mono text-gray-300 hover:text-white hover:border-gray-500 transition-colors ' + FOCUS
export const ADM_DANGER = 'inline-flex items-center justify-center gap-2 min-h-11 px-4 rounded-lg bg-red-600 text-white text-sm font-mono font-semibold hover:bg-red-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed ' + FOCUS

// The server sends `status`; the fallback keeps the list honest if it ever does not.
export function postStatus(post) {
  if (post.status) return post.status
  if (!post.published) return 'draft'
  return post.published_at && new Date(post.published_at) > new Date() ? 'scheduled' : 'published'
}

const STATUS_STYLE = {
  draft: { text: 'text-gray-400', dot: 'bg-gray-500', label: 'Draft' },
  scheduled: { text: 'text-yellow-300', dot: 'bg-yellow-300', label: 'Scheduled' },
  published: { text: 'text-accent-green', dot: 'bg-accent-green', label: 'Published' },
}

// State is shown by word and color together, never color alone.
export function StatusLabel({ post }) {
  const s = STATUS_STYLE[postStatus(post)] || STATUS_STYLE.draft
  return (
    <span className={`inline-flex items-center gap-2 font-mono text-xs ${s.text}`}>
      <span className={`w-2 h-2 rounded-full ${s.dot}`} aria-hidden="true" />
      {s.label}
    </span>
  )
}

// Confirm dialog for deleting a post, used by the list and the editor. Cancel
// takes focus so Enter never deletes by accident; Tab stays inside; Escape and
// the scrim close it, except while a delete runs; focus goes back to the opener
// (the caller's job via onClose, since the opener may be gone after a delete).
export function DeleteDialog({ post, onClose, onDeleted }) {
  const reduce = useReducedMotion()
  const panelRef = useRef(null)
  const cancelRef = useRef(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  // The key handler is bound once, so it reads busy through a ref, not state.
  const busyRef = useRef(false)

  useEffect(() => {
    cancelRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        // Closing mid-request would hide whether the delete went through.
        if (busyRef.current) return
        onClose()
        return
      }
      if (e.key !== 'Tab') return
      const items = [...panelRef.current.querySelectorAll('button:not([disabled])')]
      // While deleting both buttons are disabled; hold focus on the panel so Tab
      // cannot walk out to the page behind.
      if (!items.length) { e.preventDefault(); panelRef.current.focus(); return }
      const first = items[0]
      const last = items[items.length - 1]
      if (!panelRef.current.contains(document.activeElement)) { e.preventDefault(); first.focus(); return }
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const confirm = async () => {
    busyRef.current = true
    setBusy(true); setError('')
    // The pressed button is about to be disabled, which would drop focus to <body>.
    panelRef.current?.focus()
    try {
      await adminDeletePost(post.id)
      onDeleted(post.id)
    } catch (e) {
      setError(`Could not delete. ${e.message}`)
      busyRef.current = false
      setBusy(false)
    }
  }

  return (
    // Opacity only, 150ms: marks the dialog appearing over the page. Instant
    // under reduced motion.
    <motion.div
      initial={{ opacity: reduce ? 1 : 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduce ? 0 : 0.15, ease: 'easeOut' }}
      className="fixed inset-0 z-[60] bg-black/70 flex items-center justify-center p-4"
      onClick={() => { if (!busy) onClose() }}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-post-title"
        aria-describedby="delete-post-body"
        className="w-full max-w-md rounded-xl border border-surface-border bg-surface-card p-6 focus:outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="delete-post-title" className="text-lg font-semibold text-white">Delete this post?</h3>
        <p id="delete-post-body" className="mt-2 text-sm leading-relaxed text-gray-300">
          <span className="text-white font-semibold break-words">{post.title}</span> will be removed from the blog, the sitemap and Alyx's answers. This cannot be undone.
        </p>
        {error && <p role="alert" className="mt-4 text-sm text-red-400">{error}</p>}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button ref={cancelRef} type="button" onClick={onClose} disabled={busy} className={ADM_GHOST}>Cancel</button>
          <button type="button" onClick={confirm} disabled={busy} className={ADM_DANGER}>{busy ? 'Deleting' : 'Delete post'}</button>
        </div>
      </div>
    </motion.div>
  )
}

const TRASH_BTN = 'w-11 h-11 inline-flex items-center justify-center rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors ' + FOCUS
const TITLE_LINK = 'inline-flex items-center min-h-11 max-w-full text-sm text-white hover:text-accent-cyan hover:underline underline-offset-4 rounded break-words ' + FOCUS

export default function BlogAdmin() {
  const [posts, setPosts] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [toDelete, setToDelete] = useState(null)
  const openerRef = useRef(null)
  const newPostRef = useRef(null)

  const load = useCallback(() => {
    setLoading(true); setError('')
    adminListPosts()
      .then(setPosts)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  const askDelete = (post, e) => { openerRef.current = e.currentTarget; setToDelete(post) }
  const closeDialog = useCallback(() => {
    setToDelete(null)
    requestAnimationFrame(() => openerRef.current?.focus())
  }, [])
  const onDeleted = (id) => {
    setToDelete(null)
    setPosts((list) => list.filter((p) => p.id !== id))
    // The trash button that opened the dialog is gone with its row, so keyboard
    // focus would fall to <body>. New post is the next useful stop.
    requestAnimationFrame(() => newPostRef.current?.focus())
  }

  const newPost = <Link ref={newPostRef} to="/admin/blog/new" className={ADM_PRIMARY}>New post</Link>

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <h2 className="text-xl font-semibold text-white">Blog</h2>
        {newPost}
      </div>

      {loading && !posts ? (
        <p role="status" className="font-mono text-sm text-gray-400">Loading posts</p>
      ) : error ? (
        <div>
          <p role="alert" className="text-sm text-red-400">Could not load posts. {error}</p>
          <button type="button" onClick={load} className={ADM_GHOST + ' mt-4'}>Try again</button>
        </div>
      ) : posts.length === 0 ? (
        <div>
          <p className="text-sm text-white">No posts yet</p>
          <p className="mt-1 text-sm text-gray-400">Posts you write here appear on /blog once published.</p>
          <div className="mt-4">{newPost}</div>
        </div>
      ) : (
        <>
          {/* md and up: a table */}
          <table className="hidden md:table w-full text-left">
            <thead>
              <tr>
                <th className="text-left font-mono text-xs text-gray-400 font-normal pb-2 border-b border-surface-border">Title</th>
                <th className="text-left font-mono text-xs text-gray-400 font-normal pb-2 border-b border-surface-border">Status</th>
                <th className="text-left font-mono text-xs text-gray-400 font-normal pb-2 border-b border-surface-border">Date</th>
                <th className="pb-2 border-b border-surface-border"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {posts.map((p) => (
                <tr key={p.id} className="border-b border-surface-border">
                  <td className="py-3 pr-4 align-top">
                    <Link to={`/admin/blog/${p.id}`} className={TITLE_LINK}>{p.title}</Link>
                    <span className="block font-mono text-xs text-gray-400 break-all">/blog/{p.slug}</span>
                  </td>
                  <td className="py-3 pr-4 align-top"><StatusLabel post={p} /></td>
                  <td className="py-3 pr-4 align-top font-mono text-xs text-gray-400 tabular-nums whitespace-nowrap">{formatPostDateTime(p.published_at) || 'Not set'}</td>
                  <td className="py-1 align-top text-right">
                    <button type="button" onClick={(e) => askDelete(p, e)} aria-label={`Delete ${p.title}`} className={TRASH_BTN}>
                      <i className="bi bi-trash leading-none" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Below md: stacked rows with the same content */}
          <ul className="md:hidden">
            {posts.map((p) => (
              <li key={p.id} className="flex items-start gap-3 border-b border-surface-border py-3">
                <div className="min-w-0 flex-1">
                  <Link to={`/admin/blog/${p.id}`} className={TITLE_LINK}>{p.title}</Link>
                  <span className="block font-mono text-xs text-gray-400 break-all">/blog/{p.slug}</span>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                    <StatusLabel post={p} />
                    <span className="font-mono text-xs text-gray-400 tabular-nums">{formatPostDateTime(p.published_at) || 'Not set'}</span>
                  </div>
                </div>
                <button type="button" onClick={(e) => askDelete(p, e)} aria-label={`Delete ${p.title}`} className={TRASH_BTN + ' shrink-0'}>
                  <i className="bi bi-trash leading-none" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {toDelete && <DeleteDialog post={toDelete} onClose={closeDialog} onDeleted={onDeleted} />}
    </div>
  )
}
