import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { adminCreatePost, adminGetPost, adminUpdatePost, formatPostDateTime } from '../lib/blogApi'
import { uploadImage } from './api'
import { renderMarkdown } from '../lib/markdown'
import { isValidSlug, slugify } from '../lib/slug'
import { FOCUS, TEXT_LINK } from '../lib/uiClasses'
import { ADM_LABEL, ADM_HELP, ADM_INPUT, ADM_ERROR, ADM_PRIMARY, ADM_GHOST, DeleteDialog, postStatus } from './BlogAdmin'

const EMPTY = { title: '', slug: '', excerpt: '', body_md: '', cover_image: '', published: false, published_at: '' }

// Field order on the page; the first invalid one gets focus after a failed save.
const FIELD_ORDER = ['title', 'slug', 'excerpt', 'cover_image', 'body_md', 'published_at']

const SLUG_MSG = 'Use lowercase letters, numbers and hyphens only'
const COVER_MSG = 'Use an https image URL'

// datetime-local works in the browser's zone with no offset, so convert both ways.
const pad = (n) => String(n).padStart(2, '0')
function isoToLocalInput(iso) {
  const d = iso ? new Date(iso) : null
  if (!d || Number.isNaN(d.getTime())) return ''
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}
function localInputToIso(v) {
  if (!v) return null
  const d = new Date(v)
  return Number.isNaN(d.getTime()) ? null : d.toISOString()
}

const fromRow = (row) => ({
  title: row.title || '',
  slug: row.slug || '',
  excerpt: row.excerpt || '',
  body_md: row.body_md || '',
  cover_image: row.cover_image || '',
  published: row.published === true,
  published_at: isoToLocalInput(row.published_at),
})

// The server is the authority (it also accepts its own /uploads URLs over http
// in dev); this only catches the obvious cases before a round trip.
function clientErrors(form) {
  const errors = {}
  if (!form.title.trim()) errors.title = 'Add a title'
  if (!isValidSlug(form.slug)) errors.slug = SLUG_MSG
  const cover = form.cover_image.trim()
  if (cover && !/^https:\/\//i.test(cover) && !/\/uploads\//.test(cover)) errors.cover_image = COVER_MSG
  return errors
}

const TIME_ZONE = (() => {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'local time' } catch { return 'local time' }
})()

function BodyTabs({ tab, setTab, body, setBody, describedBy }) {
  const writeRef = useRef(null)
  const previewRef = useRef(null)
  const html = useMemo(() => (tab === 'preview' ? renderMarkdown(body) : ''), [tab, body])

  // Left / Right move between the two tabs; only the selected tab is a Tab stop.
  const onKeyDown = (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const next = tab === 'write' ? 'preview' : 'write'
    setTab(next)
    ;(next === 'write' ? writeRef : previewRef).current?.focus()
  }
  const tabCls = (on) => `min-h-11 px-4 font-mono text-sm border-b-2 transition-colors rounded-t ${FOCUS} ${on ? 'text-white border-accent-cyan' : 'text-gray-400 hover:text-white border-transparent'}`

  return (
    <div>
      <label htmlFor="post-body" className={ADM_LABEL}>Body</label>
      <div role="tablist" aria-label="Body" className="flex gap-1 border-b border-surface-border mb-3" onKeyDown={onKeyDown}>
        <button ref={writeRef} type="button" role="tab" id="tab-write" aria-controls="panel-write" aria-selected={tab === 'write'} tabIndex={tab === 'write' ? 0 : -1} onClick={() => setTab('write')} className={tabCls(tab === 'write')}>Write</button>
        <button ref={previewRef} type="button" role="tab" id="tab-preview" aria-controls="panel-preview" aria-selected={tab === 'preview'} tabIndex={tab === 'preview' ? 0 : -1} onClick={() => setTab('preview')} className={tabCls(tab === 'preview')}>Preview</button>
      </div>
      {/* Write stays mounted (hidden) so the label and focus-on-error keep working. */}
      <div id="panel-write" role="tabpanel" aria-labelledby="tab-write" hidden={tab !== 'write'}>
        <textarea
          id="post-body"
          name="body_md"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          aria-describedby={describedBy}
          className={ADM_INPUT + ' min-h-[480px] font-mono text-sm leading-relaxed resize-y'}
        />
        <p id="post-body-help" className={ADM_HELP}>Markdown. Headings, lists, links, code blocks, tables and https images. Raw HTML is removed.</p>
      </div>
      <div id="panel-preview" role="tabpanel" aria-labelledby="tab-preview" hidden={tab !== 'preview'} className="rounded-lg border border-surface-border p-6 min-h-[480px]">
        {body.trim()
          ? <div className="blog-prose" dangerouslySetInnerHTML={{ __html: html }} />
          : <p className="text-sm text-gray-400">Nothing to preview yet</p>}
      </div>
    </div>
  )
}

export default function BlogEditor() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()
  const location = useLocation()

  const [form, setForm] = useState(EMPTY)
  const [saved, setSaved] = useState(isNew ? null : undefined) // last saved row; undefined while loading
  const [baseline, setBaseline] = useState(EMPTY) // form values of the last save, for dirty checks
  const [loadError, setLoadError] = useState('')
  const [slugEdited, setSlugEdited] = useState(!isNew)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  // { ok, text }. After the first save a new post moves to /admin/blog/:id. The
  // router keeps this component mounted, so statusMsg is already set; the
  // navigation state only covers a page that does remount there.
  const [statusMsg, setStatusMsg] = useState(() => (location.state?.justSaved ? { ok: true, text: 'Saved' } : null))
  const [tab, setTab] = useState('write')
  const [uploading, setUploading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const deleteBtnRef = useRef(null)
  const leavingRef = useRef(false)
  const formRef = useRef(null)

  // Bumped by Try again to re-run the load. While a retry runs the error stays
  // on screen and the button reads Loading, so the layout does not jump.
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [retrying, setRetrying] = useState(false)

  useEffect(() => {
    // The save of a new post sets leavingRef so its own redirect is not blocked.
    // The editor stays mounted on /admin/blog/:id, so arm the guard again here.
    leavingRef.current = false
    if (isNew) return
    let alive = true
    adminGetPost(id)
      .then((row) => {
        if (!alive) return
        const f = fromRow(row)
        setLoadError(''); setSaved(row); setForm(f); setBaseline(f)
      })
      .catch((e) => { if (alive) { setSaved(null); setLoadError(e.message) } })
      .finally(() => { if (alive) setRetrying(false) })
    return () => { alive = false }
  }, [id, isNew, loadAttempt])

  const dirty = JSON.stringify(form) !== JSON.stringify(baseline)

  // Unsaved changes: the browser prompt covers closing the tab; in-app links
  // (All posts, Cancel, the sidebar) are caught in the capture phase, before
  // React Router's Link handler, which skips navigation once the event is
  // prevented. useBlocker needs a data router, which this app does not use.
  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (e) => { e.preventDefault(); e.returnValue = '' }
    const onClick = (e) => {
      if (leavingRef.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return
      const a = e.target.closest?.('a[href]')
      if (!a || a.target === '_blank') return
      if (!window.confirm('Discard unsaved changes?')) { e.preventDefault(); e.stopPropagation() }
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    document.addEventListener('click', onClick, true)
    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload)
      document.removeEventListener('click', onClick, true)
    }
  }, [dirty])

  // "Saved" clears after 4s; a failure stays until the next save.
  useEffect(() => {
    if (!statusMsg?.ok) return
    const t = setTimeout(() => setStatusMsg(null), 4000)
    return () => clearTimeout(t)
  }, [statusMsg])

  const set = (key, value) => {
    setForm((f) => {
      const next = { ...f, [key]: value }
      if (key === 'title' && !slugEdited) next.slug = slugify(value)
      return next
    })
    if (errors[key]) setErrors(({ [key]: _drop, ...rest }) => rest)
  }

  const focusFirstError = (errs) => {
    const first = FIELD_ORDER.find((k) => errs[k])
    if (!first) return
    if (first === 'body_md') setTab('write')
    requestAnimationFrame(() => formRef.current?.querySelector(`[name="${first}"]`)?.focus())
  }

  const save = async (e) => {
    e.preventDefault()
    const errs = clientErrors(form)
    setErrors(errs)
    if (Object.keys(errs).length) { focusFirstError(errs); return }
    setSaving(true); setStatusMsg(null)
    const body = {
      title: form.title.trim(),
      slug: form.slug,
      excerpt: form.excerpt,
      body_md: form.body_md,
      cover_image: form.cover_image.trim(),
      published: form.published,
      published_at: localInputToIso(form.published_at),
    }
    try {
      const row = isNew ? await adminCreatePost(body) : await adminUpdatePost(id, body)
      const f = fromRow(row)
      setSaved(row); setForm(f); setBaseline(f); setSlugEdited(true)
      setStatusMsg({ ok: true, text: 'Saved' })
      if (isNew) {
        leavingRef.current = true
        navigate(`/admin/blog/${row.id}`, { replace: true, state: { justSaved: true } })
      }
    } catch (err) {
      const fields = err.fields || {}
      setErrors(fields)
      setStatusMsg({ ok: false, text: `Could not save. ${err.message}` })
      focusFirstError(fields)
    } finally {
      setSaving(false)
    }
  }

  const handleUpload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    try { set('cover_image', await uploadImage(file)) }
    catch (ex) { setErrors((er) => ({ ...er, cover_image: ex.message })) }
    finally { setUploading(false) }
  }

  if (saved === undefined) return <p role="status" className="font-mono text-sm text-gray-400">Loading post</p>
  if (loadError) {
    return (
      <div>
        <Link to="/admin/blog" className={TEXT_LINK + ' mb-6'}><i className="bi bi-arrow-left leading-none" aria-hidden="true" />All posts</Link>
        <p role="alert" className="text-sm text-red-400">Could not load this post. {loadError}</p>
        <button type="button" disabled={retrying} onClick={() => { setRetrying(true); setLoadAttempt((n) => n + 1) }}
          className={ADM_GHOST + ' mt-4 disabled:opacity-60 disabled:cursor-not-allowed'}>
          {retrying ? 'Loading' : 'Try again'}
        </button>
      </div>
    )
  }

  const savedStatus = saved ? postStatus(saved) : null
  const savedPublished = !!saved?.published
  const slugChangedOnLive = savedPublished && form.slug !== saved.slug

  const publishAt = form.published_at ? new Date(form.published_at) : null
  const publishState = !form.published
    ? 'Draft. Only you can see it.'
    : !publishAt || Number.isNaN(publishAt.getTime())
      ? (savedPublished ? 'Live on the blog.' : 'Goes live when you save.')
      : publishAt > new Date()
        ? `Scheduled. Goes live on ${formatPostDateTime(publishAt.toISOString())}.`
        : 'Live on the blog.'

  const cover = form.cover_image.trim()
  const coverPreview = /^https?:\/\//i.test(cover) ? cover : ''

  const err = (key, idAttr) => errors[key] && <p id={idAttr} className={ADM_ERROR}>{errors[key]}</p>

  return (
    <div className="max-w-3xl">
      <Link to="/admin/blog" className={TEXT_LINK + ' mb-6'}>
        <i className="bi bi-arrow-left leading-none" aria-hidden="true" />All posts
      </Link>
      <h2 className="text-xl font-semibold text-white mb-8">{isNew ? 'New post' : 'Edit post'}</h2>

      <form ref={formRef} onSubmit={save} noValidate className="space-y-8">
        <div>
          <label htmlFor="post-title" className={ADM_LABEL}>Title</label>
          <input id="post-title" name="title" value={form.title} onChange={(e) => set('title', e.target.value)}
            aria-invalid={!!errors.title} aria-describedby={errors.title ? 'post-title-err' : undefined} className={ADM_INPUT} />
          {err('title', 'post-title-err')}
        </div>

        <div>
          <label htmlFor="post-slug" className={ADM_LABEL}>Slug</label>
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm text-gray-400" aria-hidden="true">/blog/</span>
            <input id="post-slug" name="slug" value={form.slug}
              onChange={(e) => { setSlugEdited(true); set('slug', e.target.value) }}
              aria-invalid={!!errors.slug}
              aria-describedby={['post-slug-help', errors.slug && 'post-slug-err', slugChangedOnLive && 'post-slug-warn'].filter(Boolean).join(' ')}
              autoCapitalize="none" autoCorrect="off" spellCheck={false}
              className={ADM_INPUT + ' font-mono'} />
          </div>
          <p id="post-slug-help" className={ADM_HELP}>Lowercase letters, numbers and hyphens. This is the post address.</p>
          {err('slug', 'post-slug-err')}
          {slugChangedOnLive && <p id="post-slug-warn" className="mt-2 text-xs text-yellow-300">Changing the slug breaks links people have already shared.</p>}
        </div>

        <div>
          <label htmlFor="post-excerpt" className={ADM_LABEL}>Excerpt</label>
          <textarea id="post-excerpt" name="excerpt" rows={3} value={form.excerpt} onChange={(e) => set('excerpt', e.target.value)}
            aria-invalid={!!errors.excerpt} aria-describedby={['post-excerpt-help', errors.excerpt && 'post-excerpt-err'].filter(Boolean).join(' ')}
            className={ADM_INPUT + ' resize-y'} />
          <div className="flex items-start justify-between gap-4">
            <p id="post-excerpt-help" className={ADM_HELP}>Shown on the blog list and in link previews. One or two sentences.</p>
            <p className="mt-2 shrink-0 font-mono text-xs text-gray-400 tabular-nums">{form.excerpt.length === 1 ? '1 character' : `${form.excerpt.length} characters`}</p>
          </div>
          {err('excerpt', 'post-excerpt-err')}
        </div>

        <div>
          <label htmlFor="post-cover" className={ADM_LABEL}>Cover image (optional)</label>
          <div className="flex flex-wrap items-center gap-2">
            <input id="post-cover" name="cover_image" value={form.cover_image} onChange={(e) => set('cover_image', e.target.value)}
              placeholder="https://"
              aria-invalid={!!errors.cover_image} aria-describedby={['post-cover-help', errors.cover_image && 'post-cover-err'].filter(Boolean).join(' ')}
              className={ADM_INPUT + ' flex-1 min-w-0 basis-60'} />
            {/* A real button opens the hidden file input, so it is a Tab stop
                with a visible ring (a styled <label> is not focusable). */}
            <label className="sr-only" htmlFor="post-cover-file">Upload cover image</label>
            <input id="post-cover-file" type="file" accept="image/png,image/jpeg,image/gif,image/webp" className="sr-only" tabIndex={-1} onChange={handleUpload} />
            <button type="button" disabled={uploading} onClick={() => document.getElementById('post-cover-file')?.click()} className={ADM_GHOST + ' disabled:opacity-60 disabled:cursor-not-allowed'}>
              {uploading ? 'Uploading' : 'Upload'}
            </button>
            {cover && <button type="button" onClick={() => set('cover_image', '')} className={ADM_GHOST}>Remove cover</button>}
          </div>
          <p id="post-cover-help" className={ADM_HELP}>Used at the top of the post and in link previews. https URL or upload, JPG, PNG, GIF or WebP up to 4 MB.</p>
          {err('cover_image', 'post-cover-err')}
          {coverPreview && <img src={coverPreview} alt="" width="1600" height="900" className="mt-3 aspect-[16/9] w-full max-w-sm object-cover rounded-lg border border-surface-border" />}
        </div>

        <div>
          <BodyTabs tab={tab} setTab={setTab} body={form.body_md} setBody={(v) => set('body_md', v)}
            describedBy={['post-body-help', errors.body_md && 'post-body-err'].filter(Boolean).join(' ')} />
          {err('body_md', 'post-body-err')}
        </div>

        <div>
          <div className="flex items-center gap-3 min-h-11">
            {/* The button is the 44x44 tap target; the 24px track sits inside it. */}
            <button type="button" role="switch" id="post-published" aria-checked={form.published} aria-labelledby="post-published-label"
              onClick={() => set('published', !form.published)}
              className={`relative inline-flex items-center justify-center w-11 h-11 shrink-0 rounded-lg ${FOCUS}`}>
              <span aria-hidden="true" className={`relative inline-flex items-center w-11 h-6 rounded-full border transition-colors ${form.published ? 'bg-accent-cyan border-accent-cyan' : 'bg-surface-card border-gray-500'}`}>
                {/* The knob slide shows the state flip; motion-reduce removes it. */}
                <span className={`w-4 h-4 rounded-full transition-transform duration-150 motion-reduce:transition-none ${form.published ? 'bg-primary translate-x-6' : 'bg-gray-400 translate-x-1'}`} />
              </span>
            </button>
            {/* A label for the switch button, so clicking the word toggles too. */}
            <label id="post-published-label" htmlFor="post-published" className="inline-flex items-center min-h-11 text-sm text-gray-200 cursor-pointer select-none">Published</label>
          </div>
          <p role="status" className={ADM_HELP}>{publishState}</p>
        </div>

        <div>
          <label htmlFor="post-date" className={ADM_LABEL}>Publish date (optional)</label>
          <input id="post-date" name="published_at" type="datetime-local" value={form.published_at} onChange={(e) => set('published_at', e.target.value)}
            aria-invalid={!!errors.published_at} aria-describedby={['post-date-help', errors.published_at && 'post-date-err'].filter(Boolean).join(' ')}
            className={ADM_INPUT + ' sm:max-w-xs [color-scheme:dark]'} />
          <p id="post-date-help" className={ADM_HELP}>Leave empty to use the moment you publish. A future date keeps the post hidden until then. Times are in your time zone ({TIME_ZONE}).</p>
          {err('published_at', 'post-date-err')}
        </div>

        {/* Sticky so Save stays reachable at the end of a long body. */}
        <div className="sticky bottom-0 -mx-6 sm:-mx-8 px-6 sm:px-8 py-4 bg-primary border-t border-surface-border flex flex-wrap items-center gap-3">
          <button type="submit" disabled={saving} className={ADM_PRIMARY}>{saving ? 'Saving' : isNew ? 'Create post' : 'Save changes'}</button>
          <Link to="/admin/blog" className={ADM_GHOST}>Cancel</Link>
          {savedStatus === 'published' && (
            <a href={`/blog/${saved.slug}`} target="_blank" rel="noopener noreferrer" className={TEXT_LINK}>
              View on site
              <i className="bi bi-arrow-up-right text-[10px] leading-none" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
          <p role="status" className={`font-mono text-xs ${statusMsg?.ok ? 'text-accent-green' : 'text-red-400'}`}>{statusMsg?.text || ''}</p>
          {!isNew && (
            <button ref={deleteBtnRef} type="button" onClick={() => setDeleting(true)}
              className={'ml-auto text-sm font-mono text-red-400 hover:underline min-h-11 px-2 rounded ' + FOCUS}>
              Delete post
            </button>
          )}
        </div>
      </form>

      {deleting && saved && (
        <DeleteDialog
          post={saved}
          onClose={() => { setDeleting(false); requestAnimationFrame(() => deleteBtnRef.current?.focus()) }}
          onDeleted={() => { leavingRef.current = true; navigate('/admin/blog') }}
        />
      )}
    </div>
  )
}
