import { useEffect, useId, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { usePortfolio } from '../lib/PortfolioContext'
import { personalInfo as staticInfo } from '../data/portfolio'

// Pointer travel past this many px counts as a drag, so releasing over a link
// does not also open it.
const CLICK_SLOP = 6

// Two initials from a name: first + last word, or the first two letters of a
// single-word name. Used for the fallback monogram when a photo fails to load,
// so a missing headshot never becomes a generated face (antislop R-18/R-23).
// An API row without a name gets an empty monogram instead of a crash.
function initials(name) {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return ''
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

function perViewFor(width) {
  if (width >= 1024) return 3
  if (width >= 640) return 2
  return 1
}

// Avatar overhangs the top of the card. The whole proof element links to the
// recommender's LinkedIn, so the photo itself is clickable.
// Focus uses an outline, not a ring: a ring on the link is a box-shadow painted
// under the photo's own ring-4 and stays hidden, while the outline paints on
// top and sits just outside the separator ring.
function Avatar({ name, photo, linkedinUrl, tabbable }) {
  const [failed, setFailed] = useState(false)
  const ring = 'w-[72px] h-[72px] rounded-full border border-surface-border ring-4 ring-primary'
  return (
    <a
      href={linkedinUrl}
      target="_blank"
      rel="noopener noreferrer"
      tabIndex={tabbable ? undefined : -1}
      aria-label={`Open ${name}'s LinkedIn profile`}
      className="absolute left-1/2 -translate-x-1/2 -top-9 rounded-full focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-cyan"
    >
      {photo && !failed ? (
        <img
          src={photo}
          alt={name}
          draggable={false}
          onError={() => setFailed(true)}
          className={`${ring} object-cover`}
        />
      ) : (
        <span className={`${ring} bg-surface-dark flex items-center justify-center font-mono text-sm text-gray-400`} aria-hidden="true">
          {initials(name)}
        </span>
      )}
    </a>
  )
}

function RecCard({ rec, recsUrl, interactive = true }) {
  const { name, title, relationship, quote, photo, linkedinUrl } = rec
  const who = name || 'a colleague'
  const quoteId = useId()
  const quoteRef = useRef(null)
  const [overflows, setOverflows] = useState(false)
  const [expanded, setExpanded] = useState(false)

  // The fade and the Read more toggle only appear when the quote actually
  // overflows its 6-line clamp (Bui's is ~6 paragraphs; the one-liners never
  // clamp). Re-measure on resize and after webfonts land, because the card
  // width and the font both change the line count. Skipped while expanded:
  // the open quote never overflows, and the toggle must stay to close it.
  useEffect(() => {
    const el = quoteRef.current
    if (!el || !quote || expanded) return
    const measure = () => setOverflows(el.scrollHeight > el.clientHeight + 1)
    measure()
    document.fonts?.ready.then(measure)
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [quote, expanded])

  // Mask fades the text itself, so it works on any theme background without
  // matching a surface color.
  const fade = overflows && !expanded
    ? { WebkitMaskImage: 'linear-gradient(to bottom, #000 72%, transparent)', maskImage: 'linear-gradient(to bottom, #000 72%, transparent)' }
    : undefined

  return (
    <article
      aria-label={`Recommendation from ${who}${relationship ? `. ${relationship}` : ''}`}
      className="relative h-full min-h-[320px] bg-surface-card border border-surface-border rounded-xl px-6 pb-6 pt-12 flex flex-col"
    >
      <Avatar name={who} photo={photo} linkedinUrl={linkedinUrl} tabbable={interactive} />

      {quote ? (
        <>
          <i className="bi bi-quote text-xl text-gray-500 leading-none mb-1" aria-hidden="true" />
          {/* flex-1 sits on this wrapper, not the <p>, so the clamped <p> is
              exactly 6 lines tall and the overflow measure stays true when a
              taller neighbour stretches the row. */}
          <div className="flex-1">
            <p
              id={quoteId}
              ref={quoteRef}
              style={fade}
              className={`text-gray-300 text-[14px] leading-relaxed whitespace-pre-line ${expanded ? '' : 'line-clamp-6'}`}
            >
              {quote}
            </p>
            {(overflows || expanded) && (
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                aria-expanded={expanded}
                aria-controls={quoteId}
                tabIndex={interactive ? undefined : -1}
                className="group inline-flex items-center h-11 -mb-3 font-mono text-xs text-accent-cyan focus:outline-none"
              >
                <span className="rounded group-hover:underline group-focus-visible:ring-2 group-focus-visible:ring-accent-cyan/50">
                  {expanded ? 'Show less' : 'Read more'}
                </span>
              </button>
            )}
          </div>
        </>
      ) : (
        <div className="flex-1" />
      )}

      <div className="mt-4 pt-4 border-t border-surface-border flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[14px] font-semibold text-white truncate">{name}</div>
          {title && <div className="font-mono text-[12px] text-gray-400 truncate">{title}</div>}
        </div>
        {/* Goes to the LinkedIn recommendations page, where the full text is
            posted; the avatar above is the link to the person's profile. */}
        <a
          href={recsUrl}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={interactive ? undefined : -1}
          aria-label={`Read ${who}'s recommendation on the LinkedIn recommendations page`}
          className="group shrink-0 inline-flex items-center justify-center w-11 h-11 -m-1.5 focus:outline-none"
        >
          <span className="w-8 h-8 rounded-full border border-surface-border text-gray-400 flex items-center justify-center transition-colors group-hover:text-accent-cyan group-hover:border-accent-cyan/40 group-focus-visible:ring-2 group-focus-visible:ring-accent-cyan/50">
            <i className="bi bi-linkedin text-sm" aria-hidden="true" />
          </span>
        </a>
      </div>
    </article>
  )
}

export default function Recommendations() {
  const { recommendations, personalInfo } = usePortfolio()
  const reduce = useReducedMotion()
  const recs = recommendations || []
  const recsUrl = personalInfo?.linkedinRecommendations || staticInfo.linkedinRecommendations

  const [perView, setPerView] = useState(() =>
    typeof window === 'undefined' ? 3 : perViewFor(window.innerWidth)
  )
  const [page, setPage] = useState(0)
  const [drag, setDrag] = useState(0)
  const dragState = useRef({ active: false, startX: 0, width: 1, moved: false })
  const suppressClick = useRef(false)
  const refocus = useRef(false)
  const viewportRef = useRef(null)

  const pages = Math.max(1, Math.ceil(recs.length / perView))

  useEffect(() => {
    const onResize = () => setPerView(perViewFor(window.innerWidth))
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Clamp the current page back into range when perView changes (e.g. a desktop
  // rotate to tablet drops the page count).
  useEffect(() => { setPage((p) => Math.min(p, pages - 1)) }, [pages])

  // Paging turns the old slides inert, which drops focus to <body> if it was on
  // a card. Hand it to the first control of the new page instead, so arrow-key
  // paging from a card keeps the keyboard user inside the carousel.
  useEffect(() => {
    if (!refocus.current) return
    refocus.current = false
    viewportRef.current
      ?.querySelector(`[data-rec-page="${page}"] a, [data-rec-page="${page}"] button`)
      ?.focus({ preventScroll: true })
  }, [page])

  if (!recs.length) return null

  const eyebrow = (
    <div className="mb-8">
      <div className="font-mono text-xs text-gray-400">Recommendations</div>
      <div className="font-mono text-[12.5px] text-gray-600 mt-1">// what colleagues say, verbatim from LinkedIn</div>
    </div>
  )

  const readAll = (
    <a
      href={recsUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex mt-7 font-mono text-xs text-accent-cyan hover:underline rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50"
    >
      Read all on LinkedIn
    </a>
  )

  // Reduced motion: a plain stacked list, no track, no paging. Same escape hatch
  // the Projects and Experience sections already use, and every card stays
  // fully reachable without any movement.
  if (reduce) {
    return (
      <div className="border-t border-surface-border pt-12 mt-14">
        {eyebrow}
        <div className="flex flex-col gap-6 mt-8">
          {recs.map((rec, i) => <RecCard key={rec.name || i} rec={rec} recsUrl={recsUrl} />)}
        </div>
        {readAll}
      </div>
    )
  }

  const goTo = (p) => {
    const next = Math.max(0, Math.min(p, pages - 1))
    if (next === page) return
    refocus.current = !!viewportRef.current?.contains(document.activeElement)
    setPage(next)
  }

  const onPointerDown = (e) => {
    // Right/middle click and pen barrel buttons should not start a swipe.
    if (e.button !== 0) return
    suppressClick.current = false
    dragState.current = { active: true, startX: e.clientX, width: viewportRef.current?.offsetWidth || 1, moved: false }
  }
  const onPointerMove = (e) => {
    if (!dragState.current.active) return
    const dx = e.clientX - dragState.current.startX
    if (Math.abs(dx) > CLICK_SLOP) dragState.current.moved = true
    setDrag(dx)
  }
  const endDrag = () => {
    if (!dragState.current.active) return
    const { width, moved } = dragState.current
    const dx = drag
    dragState.current.active = false
    setDrag(0)
    // The click that follows this pointerup lands on whatever link sits under
    // the cursor; swallow it after a real drag. Cleared on the next tick so a
    // later keyboard activation is never eaten.
    if (moved) {
      suppressClick.current = true
      setTimeout(() => { suppressClick.current = false }, 0)
    }
    const threshold = width * 0.15
    if (dx <= -threshold) goTo(page + 1)
    else if (dx >= threshold) goTo(page - 1)
  }
  // The browser took the gesture (vertical scroll, system UI): snap back, no paging.
  const cancelDrag = () => {
    if (!dragState.current.active) return
    dragState.current.active = false
    setDrag(0)
  }
  const onClickCapture = (e) => {
    if (!suppressClick.current) return
    suppressClick.current = false
    e.preventDefault()
    e.stopPropagation()
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(page - 1) }
    else if (e.key === 'ArrowRight') { e.preventDefault(); goTo(page + 1) }
  }

  const dragging = dragState.current.active
  const trackStyle = {
    transform: `translateX(calc(${-page * 100}% + ${drag}px))`,
    transition: dragging ? 'none' : 'transform 300ms ease-out',
  }

  return (
    <div className="border-t border-surface-border pt-12 mt-14">
      {eyebrow}

      <div role="group" aria-roledescription="carousel" aria-label="Recommendations" onKeyDown={onKeyDown}>
        {/* Pager: dots are pages, not cards. Count mirrors the dots so it stays honest. */}
        <div className="flex items-center mb-5">
          <div className="flex items-center gap-0.5">
            {Array.from({ length: pages }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Go to page ${i + 1} of ${pages}`}
                aria-current={i === page ? 'true' : undefined}
                className="group flex items-center justify-center w-7 h-11 focus:outline-none"
              >
                <span
                  className={
                    i === page
                      ? 'block w-6 h-1.5 rounded-full bg-accent-cyan transition-all group-focus-visible:ring-2 group-focus-visible:ring-accent-cyan/50'
                      : 'block w-1.5 h-1.5 rounded-full bg-surface-border transition-all group-hover:bg-gray-600 group-focus-visible:ring-2 group-focus-visible:ring-accent-cyan/50'
                  }
                />
              </button>
            ))}
          </div>
          <span className="ml-2 font-mono text-[11px] text-gray-400">{page + 1} / {pages}</span>
        </div>

        <div
          ref={viewportRef}
          className="overflow-hidden"
          style={{ touchAction: 'pan-y' }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
          onPointerCancel={cancelDrag}
          onClickCapture={onClickCapture}
          // Native link drag would fire pointercancel mid-swipe.
          onDragStart={(e) => e.preventDefault()}
        >
          <div className="flex items-stretch -mx-2.5" style={trackStyle}>
            {recs.map((rec, i) => {
              const slidePage = Math.floor(i / perView)
              const active = slidePage === page
              return (
                // inert keeps off-page cards out of Tab order and the a11y tree
                // even if one held focus; the string form is what React 18
                // passes through for an attribute it does not know.
                <div
                  key={rec.name || i}
                  data-rec-page={slidePage}
                  className="shrink-0 px-2.5"
                  style={{ flex: `0 0 ${100 / perView}%` }}
                  aria-hidden={active ? undefined : 'true'}
                  inert={active ? undefined : ''}
                >
                  {/* Depth cue: the incoming trio scales up from 0.96 and lifts
                      from 0.6 opacity, marking which cards are active and which
                      way the deck paged. Transform/opacity only. */}
                  <div
                    className="h-full"
                    style={{
                      transform: active ? 'scale(1)' : 'scale(0.96)',
                      opacity: active ? 1 : 0.6,
                      transition: 'transform 300ms ease-out, opacity 300ms ease-out',
                    }}
                  >
                    <RecCard rec={rec} recsUrl={recsUrl} interactive={active} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {readAll}
    </div>
  )
}
