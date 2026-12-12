import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchPosts, formatPostDate } from '../lib/blogApi'
import { useDocumentMeta } from '../lib/useDocumentMeta'
import { useDelayedFlag } from '../lib/useDelayedFlag'
import { BLOG_META } from '../lib/siteMeta'
import { FOCUS, OUTLINE } from '../lib/uiClasses'

// Only absolute http(s) covers render (contract section 8); anything else is
// treated as no cover.
const coverOf = (post) => (/^https?:\/\//i.test(post.cover_image || '') ? post.cover_image : '')

// The link covers the whole item through its ::after, so each post is one tap
// target and one Tab stop; .link-sweep under the title says it opens the post.
function PostLink({ post }) {
  return (
    <Link
      to={`/blog/${post.slug}`}
      className={`rounded after:absolute after:inset-0 after:content-[''] ${FOCUS}`}
    >
      <span className="link-sweep">{post.title}</span>
    </Link>
  )
}

function LeadPost({ post }) {
  const cover = coverOf(post)
  return (
    <li className="relative group pb-10">
      {cover && (
        <img
          src={cover}
          alt=""
          width="1600"
          height="900"
          fetchpriority="high"
          className="mb-6 w-full aspect-[16/9] object-cover rounded-xl border border-surface-border"
        />
      )}
      <time dateTime={post.published_at} className="font-mono text-xs text-gray-500">{formatPostDate(post.published_at)}</time>
      <h2 className="mt-2 font-semibold tracking-[-0.02em] text-white leading-snug break-words" style={{ fontSize: 'clamp(24px,3.4vw,36px)' }}>
        <PostLink post={post} />
      </h2>
      {post.excerpt?.trim() && <p className="mt-3 text-base leading-relaxed text-gray-400">{post.excerpt}</p>}
    </li>
  )
}

function PostRow({ post }) {
  return (
    <li className="relative group border-t border-surface-border py-6 sm:grid sm:grid-cols-[128px_minmax(0,1fr)] sm:gap-6">
      <time dateTime={post.published_at} className="block font-mono text-xs text-gray-500 sm:pt-1">{formatPostDate(post.published_at)}</time>
      <div className="mt-2 sm:mt-0 min-w-0">
        <h2 className="text-lg font-semibold leading-snug text-white break-words">
          <PostLink post={post} />
        </h2>
        {post.excerpt?.trim() && <p className="mt-2 text-sm leading-relaxed text-gray-400 line-clamp-2">{post.excerpt}</p>}
      </div>
    </li>
  )
}

export default function BlogList() {
  useDocumentMeta(BLOG_META)
  // status: loading | ready | error. posts stays null until the first answer.
  const [state, setState] = useState({ status: 'loading', posts: null })
  const showLoading = useDelayedFlag(state.status === 'loading')

  const load = useCallback((signal) => {
    setState((s) => ({ ...s, status: 'loading' }))
    fetchPosts(signal)
      .then((posts) => setState({ status: 'ready', posts }))
      .catch((e) => {
        if (e?.name === 'AbortError') return
        setState((s) => ({ ...s, status: 'error' }))
      })
  }, [])

  useEffect(() => {
    const ctrl = new AbortController()
    load(ctrl.signal)
    return () => ctrl.abort()
  }, [load])

  // A retry keeps the error view in place with a disabled "Loading" button
  // instead of swapping the whole block, so nothing jumps.
  const [retrying, setRetrying] = useState(false)
  useEffect(() => { if (state.status !== 'loading') setRetrying(false) }, [state.status])
  const retry = () => { setRetrying(true); load() }

  const { status, posts } = state
  const showError = status === 'error' || (retrying && status === 'loading')

  return (
    <main id="main" className="max-w-[760px] mx-auto px-6 sm:px-10 pt-28 pb-24">
      <header className="mb-12">
        <h1 className="font-semibold tracking-[-0.03em] text-white leading-tight" style={{ fontSize: 'clamp(32px,5vw,52px)' }}>Blog</h1>
        <p className="mt-3 font-mono text-xs text-gray-500">// notes from the work, newest first</p>
      </header>

      {/* Reserved height in every state so the footer does not jump up and back. */}
      <div className="min-h-[320px]">
        {showError ? (
          <div role="alert" className="border-t border-surface-border pt-8">
            <p className="text-lg font-semibold text-white">Could not load posts</p>
            <p className="mt-2 text-base text-gray-400">Check your connection and try again.</p>
            <button
              type="button"
              onClick={retry}
              disabled={retrying}
              className={OUTLINE + ' mt-6 disabled:opacity-60 disabled:cursor-not-allowed'}
            >
              {retrying ? 'Loading' : 'Try again'}
            </button>
          </div>
        ) : status === 'loading' ? (
          showLoading && <p role="status" className="font-mono text-sm text-gray-500">Loading posts</p>
        ) : posts.length === 0 ? (
          <div className="border-t border-surface-border pt-8">
            <p className="text-lg font-semibold text-white">No posts yet</p>
            <p className="mt-2 text-base leading-relaxed text-gray-400 max-w-[52ch]">The first post will appear here once Alief publishes it.</p>
            <div className="mt-6"><Link to={{ pathname: '/', hash: '#projects' }} className={OUTLINE}>See projects</Link></div>
          </div>
        ) : (
          <ol>
            <LeadPost post={posts[0]} />
            {posts.slice(1).map((post) => <PostRow key={post.id} post={post} />)}
          </ol>
        )}
      </div>
    </main>
  )
}
