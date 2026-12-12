import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchPost, formatPostDate } from '../lib/blogApi'
import { renderMarkdown } from '../lib/markdown'
import { isValidSlug } from '../lib/slug'
import { useDocumentMeta } from '../lib/useDocumentMeta'
import { useDelayedFlag } from '../lib/useDelayedFlag'
import { BLOG_META, NOT_FOUND_META, postTitle } from '../lib/siteMeta'
import { OUTLINE, TEXT_LINK_XS } from '../lib/uiClasses'

// Always /blog, not history back, so it works for visitors who arrived from a
// shared link. The arrow marks direction.
function BackLink({ className = '' }) {
  return (
    <Link to="/blog" className={`${TEXT_LINK_XS} ${className}`}>
      <i className="bi bi-arrow-left leading-none" aria-hidden="true" />
      Back to blog
    </Link>
  )
}

const coverOf = (post) => (/^https?:\/\//i.test(post.cover_image || '') ? post.cover_image : '')

export default function BlogPost() {
  const { slug } = useParams()
  // status: loading | ready | notfound | error
  const [state, setState] = useState({ status: 'loading', post: null })
  const [retrying, setRetrying] = useState(false)
  const showLoading = useDelayedFlag(state.status === 'loading' && !retrying)

  const load = useCallback((signal) => {
    // A slug the server would reject anyway is "not found" without a request,
    // the same answer an unknown, draft or future slug gets.
    if (!isValidSlug(slug)) { setState({ status: 'notfound', post: null }); return }
    setState((s) => ({ ...s, status: 'loading' }))
    fetchPost(slug, signal)
      .then((post) => setState({ status: 'ready', post }))
      .catch((e) => {
        if (e?.name === 'AbortError') return
        setState({ status: e?.status === 404 ? 'notfound' : 'error', post: null })
      })
      .finally(() => setRetrying(false))
  }, [slug])

  useEffect(() => {
    const ctrl = new AbortController()
    setState({ status: 'loading', post: null })
    load(ctrl.signal)
    return () => ctrl.abort()
  }, [load])

  const { status, post } = state
  // While loading the head keeps the previous page's title (DESIGN 5f).
  const meta = status === 'ready'
    ? { title: postTitle(post.title), description: post.description || post.excerpt || BLOG_META.description }
    : status === 'notfound' ? { ...NOT_FOUND_META, noindex: true } : null
  useDocumentMeta(meta)

  const html = useMemo(() => (post ? renderMarkdown(post.body_md) : ''), [post])
  const retry = () => { setRetrying(true); load() }

  return (
    <main id="main" className="max-w-[760px] mx-auto px-6 sm:px-10 pt-28 pb-24">
      <BackLink className="mb-8" />

      {status === 'ready' ? (
        <article>
          <header className="mb-10">
            <p className="font-mono text-xs text-gray-500">
              <span className="text-accent-green" aria-hidden="true">$</span>{' '}
              <time dateTime={post.published_at}>{formatPostDate(post.published_at)}</time>
            </p>
            <h1 className="mt-3 font-semibold tracking-[-0.03em] text-white leading-tight break-words" style={{ fontSize: 'clamp(32px,5vw,52px)' }}>
              {post.title}
            </h1>
            {post.excerpt?.trim() && <p className="mt-4 text-lg leading-relaxed text-gray-400">{post.excerpt}</p>}
            {coverOf(post) && (
              <img
                src={coverOf(post)}
                alt=""
                width="1600"
                height="900"
                fetchpriority="high"
                className="mt-8 w-full aspect-[16/9] object-cover rounded-xl border border-surface-border"
              />
            )}
          </header>

          {/* Sanitized by renderMarkdown (marked + DOMPurify allowlist). */}
          <div className="blog-prose" dangerouslySetInnerHTML={{ __html: html }} />

          <div className="mt-16 pt-6 border-t border-surface-border">
            <BackLink />
          </div>
        </article>
      ) : status === 'notfound' ? (
        <div>
          <h1 className="font-semibold tracking-[-0.03em] text-white leading-tight" style={{ fontSize: 'clamp(28px,4vw,40px)' }}>Post not found</h1>
          <p className="mt-3 text-base text-gray-400 max-w-[52ch]">There is no published post at this address.</p>
          <div className="mt-6"><Link to="/blog" className={OUTLINE}>Back to blog</Link></div>
        </div>
      ) : status === 'error' || retrying ? (
        <div role="alert">
          <h1 className="text-lg font-semibold text-white">Could not load this post</h1>
          <p className="mt-2 text-base text-gray-400">Check your connection and try again.</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={retry}
              disabled={retrying}
              className={OUTLINE + ' disabled:opacity-60 disabled:cursor-not-allowed'}
            >
              {retrying ? 'Loading' : 'Try again'}
            </button>
            <BackLink />
          </div>
        </div>
      ) : (
        <div className="min-h-[50vh]">
          {showLoading && <p role="status" className="font-mono text-sm text-gray-500">Loading post</p>}
        </div>
      )}
    </main>
  )
}
