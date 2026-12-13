import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { animate, motion, useInView, useMotionValue, useReducedMotion } from 'motion/react'
import { usePortfolio } from '../lib/PortfolioContext'
import { personalInfo as staticInfo } from '../data/portfolio'
import TypeHeading from './TypeHeading'

// Auto-advance cadence and the slide itself. 6s gives time to read a title and
// the first lines of a quote; the 600ms ease-out slide shows where the next
// card came from without dragging. Transform only.
const ADVANCE_MS = 6000
const SLIDE = { duration: 0.6, ease: [0.25, 1, 0.5, 1] }
// A touch swipe shorter than this is a tap or a vertical scroll, not a step.
const SWIPE_MIN = 48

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

// Avatar overhangs the top of the card. It is a plain image: the LinkedIn
// button in the footer is the card's one link, so Tab stops once per card.
// 72px is on the 4px grid but has no Tailwind step (w-16 is 64, w-20 is 80).
function Avatar({ name, photo }) {
  const [failed, setFailed] = useState(false)
  const ring = 'w-[72px] h-[72px] rounded-full border border-surface-border ring-4 ring-primary'
  return (
    <div className="absolute left-1/2 -translate-x-1/2 -top-9">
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
    </div>
  )
}

// The quote is clamped to 10 lines so one long recommendation does not stretch
// every card in the row; Read more shows only when the text is actually cut.
// h-full lets the row stretch cards to the tallest one, and the flex-1 quote
// area pins the footer to the bottom so names line up across the row.
function RecCard({ rec, onExpand }) {
  const { name, title, relationship, quote, photo, linkedinUrl } = rec
  const who = name || 'a colleague'
  const [open, setOpen] = useState(false)
  const [clipped, setClipped] = useState(false)
  const quoteRef = useRef(null)

  useEffect(() => {
    const el = quoteRef.current
    if (!el || open) return
    const check = () => setClipped(el.scrollHeight > el.clientHeight + 1)
    check()
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => ro.disconnect()
  }, [open, quote])

  const toggle = () => {
    setOpen((v) => !v)
    onExpand?.()
  }

  return (
    <article
      aria-label={`Recommendation from ${who}${relationship ? `. ${relationship}` : ''}`}
      className="relative h-full min-h-80 min-w-0 bg-surface-card border border-surface-border rounded-xl px-6 pb-6 pt-12 flex flex-col"
    >
      <Avatar name={who} photo={photo} />

      {quote ? (
        <div className="flex-1">
          <i className="bi bi-quote text-xl text-gray-500 leading-none mb-1" aria-hidden="true" />
          <p
            ref={quoteRef}
            className={`text-gray-300 text-sm leading-relaxed whitespace-pre-line ${open ? '' : 'line-clamp-[10]'}`}
          >
            {quote}
          </p>
          {(clipped || open) && (
            <button
              type="button"
              onClick={toggle}
              aria-expanded={open}
              className="relative before:absolute before:-inset-x-2 before:-inset-y-3.5 mt-2 font-mono text-xs text-accent-cyan hover:underline rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50"
            >
              {open ? 'Show less' : 'Read more'}
            </button>
          )}
        </div>
      ) : (
        <div className="flex-1" />
      )}

      <div className="mt-4 pt-4 border-t border-surface-border flex items-center justify-between gap-3">
        {/* min-w-0 + break-words: a long title wraps inside the fixed card
            width instead of widening the slot or being cut off. */}
        <div className="min-w-0 break-words">
          <div className="text-sm font-semibold text-white">{name}</div>
          {title && <div className="font-mono text-xs text-gray-400 mt-0.5">{title}</div>}
        </div>
        {linkedinUrl && (
          <a
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${who}'s LinkedIn profile`}
            className="group shrink-0 inline-flex items-center justify-center w-11 h-11 -m-1.5 focus:outline-none"
          >
            <span className="w-8 h-8 rounded-full border border-surface-border text-gray-400 flex items-center justify-center transition-colors group-hover:text-accent-cyan group-hover:border-accent-cyan/40 group-focus-visible:ring-2 group-focus-visible:ring-accent-cyan/50">
              <i className="bi bi-linkedin text-sm" aria-hidden="true" />
            </span>
          </a>
        )}
      </div>
    </article>
  )
}

// One dot per recommendation, marking which one sits in the first visible
// slot. 44px hit area around a 6px dot; the active one is a cyan pill so the
// state reads by shape as well as color. The inner span only changes within a
// fixed 44px box, so its width change never moves a neighbour.
function Dots({ n, active, onPick }) {
  return (
    // -ml-2.5 lines the first dot's pill (its state on load) up with the card
    // edge below; the 44px boxes stay touching so no hit area overlaps.
    <div className="flex items-center -ml-2.5">
      {Array.from({ length: n }, (_, i) => {
        const on = i === active
        return (
          <button
            key={i}
            type="button"
            onClick={() => onPick(i)}
            aria-label={`Show recommendation ${i + 1} of ${n}`}
            aria-current={on ? 'true' : undefined}
            className="group inline-flex items-center justify-center w-11 h-11 focus:outline-none"
          >
            <span
              className={`rec-dot block h-1.5 rounded-full transition-[width,background-color] duration-200 ease-out group-focus-visible:ring-2 group-focus-visible:ring-accent-cyan/50 group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-primary ${
                on ? 'w-6 bg-accent-cyan' : 'w-1.5 bg-gray-500 group-hover:bg-gray-400'
              }`}
            />
          </button>
        )
      })}
    </div>
  )
}

function Carousel({ recs, readAll }) {
  const n = recs.length

  const [perView, setPerView] = useState(() =>
    typeof window === 'undefined' ? 3 : perViewFor(window.innerWidth)
  )
  const perViewRef = useRef(perView)

  // `start` is which recommendation sits in the first DOM slot. The track
  // renders the real cards rotated to begin there, so every card on screen is
  // a real, interactive card and no clones are needed for the loop: a forward
  // step slides left, then the leading cards move to the end and the track
  // snaps back to 0 in the same frame (seamless, no rewind jump).
  // `pos` is an extra slot offset used only while focus is on a card: the DOM
  // order is frozen then (so Tab order stays put and the focused node never
  // moves) and the track just translates. It folds back into `start` once
  // focus leaves the cards.
  const [start, setStart] = useState(0)
  const startRef = useRef(0)
  const [pos, setPos] = useState(0)
  const posRef = useRef(0)
  const x = useMotionValue('0%')
  const pending = useRef(null)
  const cardFocus = useRef(false)

  // `stopped` is permanent for this visit: once the visitor picks a dot,
  // presses an arrow or swipes, they are driving, and the show never restarts
  // under them (WCAG 2.2.2 stop mechanism now that there is no pause button).
  const [stopped, setStopped] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [held, setHeld] = useState(false)
  const [kbFocus, setKbFocus] = useState(false)
  const rootRef = useRef(null)
  const inView = useInView(rootRef, { amount: 0.3 })
  const swipe = useRef(null)

  const canMove = n > perView
  // Keyboard focus counts (WCAG 2.2.2); a mouse click that leaves focus on a
  // link or dot does not.
  const paused = stopped || hovered || held || kbFocus || !inView

  const setStartSync = (s) => {
    startRef.current = s
    flushSync(() => setStart(s))
  }
  const setPosNow = (p) => {
    posRef.current = p
    setPos(p)
  }

  // Lands any slide still in flight on its end state, so a quick second press
  // starts from a settled track instead of stacking offsets.
  const settle = () => {
    const p = pending.current
    if (!p) return
    pending.current = null
    p.controls.stop()
    p.finish()
  }

  const run = (target, finish) => {
    const controls = animate(x, target, {
      ...SLIDE,
      onComplete: () => { if (pending.current?.controls === controls) { pending.current = null; finish() } },
    })
    pending.current = { controls, finish }
  }

  // Folds a focus-time offset back into the rotation. Called from event
  // handlers only (focus leaving the cards, resize, a dot pick), never from an
  // effect.
  const normalise = () => {
    settle()
    if (posRef.current === 0) return
    setStartSync((startRef.current + posRef.current) % n)
    setPosNow(0)
    x.jump('0%')
  }

  // Free step: rotates the DOM, so it only runs while no card holds focus.
  const step = useCallback((dir, count = 1) => {
    const pv = perViewRef.current
    if (n <= pv) return
    settle()
    const unit = 100 / pv
    if (dir > 0) {
      run(`${-unit * count}%`, () => {
        // Focus reached a card mid-slide: keep the DOM still and record the
        // offset instead, so the focused node is not moved.
        if (cardFocus.current) { setPosNow(count); return }
        setStartSync((startRef.current + count) % n)
        x.jump('0%')
      })
    } else {
      // Rotate first, park the track `count` cards to the left, then slide it
      // home, so the incoming cards enter from the left edge.
      setStartSync((startRef.current - count + n * count) % n)
      x.jump(`${-unit * count}%`)
      run('0%', () => x.jump('0%'))
    }
  }, [n, x])

  // Focus-time step: translates within the frozen DOM order, clamped to the
  // ends, so the focused node never moves.
  const shift = (target) => {
    const pv = perViewRef.current
    const t = Math.max(0, Math.min(n - pv, target))
    if (t === posRef.current) return
    settle()
    setPosNow(t)
    run(`${-(100 / pv) * t}%`, () => x.jump(`${-(100 / pv) * t}%`))
  }

  const move = (dir) => {
    setStopped(true)
    if (cardFocus.current) shift(posRef.current + dir)
    else step(dir)
  }

  // Jump so recommendation `target` sits in the first visible slot, with the
  // same slide as autoplay. A forward slide of d cards needs d + perView real
  // cards in the track and a backward one the same, so take the shorter
  // direction that fits (7 cards at 3-up: forward up to 4, back up to 4).
  const goTo = (target) => {
    setStopped(true)
    normalise()
    const pv = perViewRef.current
    const first = startRef.current
    const fwd = (target - first + n) % n
    if (fwd === 0) return
    const back = n - fwd
    const fwdOk = fwd <= n - pv
    const backOk = back <= n - pv
    if (fwdOk && (!backOk || fwd <= back)) step(1, fwd)
    else if (backOk) step(-1, back)
    else {
      // Unreachable for n > perView, kept so a bad count never leaves the
      // track half-moved: land without a slide.
      setStartSync(target)
      x.jump('0%')
    }
  }

  useEffect(() => {
    const onResize = () => {
      const next = perViewFor(window.innerWidth)
      if (next === perViewRef.current) return
      // The slot width changes, so drop any offset before the new layout.
      normalise()
      settle()
      x.jump('0%')
      perViewRef.current = next
      setPerView(next)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Stop a slide still in flight when the section unmounts.
  useEffect(() => () => pending.current?.controls.stop(), [])

  // One timer per rest period: it restarts after every step and is cleared the
  // moment anything pauses the carousel. If a mouse click left focus on a card
  // link, that focus is released first so the DOM may rotate.
  useEffect(() => {
    if (!canMove || paused) return
    const id = setTimeout(() => {
      if (cardFocus.current) document.activeElement?.blur()
      step(1)
    }, ADVANCE_MS)
    return () => clearTimeout(id)
  }, [canMove, paused, start, pos, step])

  const order = recs.map((_, i) => (start + i) % n)
  const firstIdx = order[pos]
  // Listed, not a range: the loop wraps, and "6-1" would read as nonsense.
  const onScreen = order.slice(pos, pos + perView).map((i) => i + 1)
  const position = onScreen.length === 1
    ? `recommendation ${onScreen[0]}`
    : `recommendations ${onScreen.slice(0, -1).join(', ')} and ${onScreen[onScreen.length - 1]}`

  // Screen readers hear the position only while the show is not moving on its
  // own, through one static polite region. After a dot, arrow or swipe the
  // show is stopped, so every visitor move is announced.
  const [live, setLive] = useState('')
  useEffect(() => {
    if (paused) setLive(`Showing ${position} of ${n}`)
  }, [paused, position, n])

  const onGroupFocus = (e) => setKbFocus(e.target.matches(':focus-visible'))
  const onGroupBlur = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setKbFocus(false)
  }

  // Tabbing onto a card outside the visible window brings it into view by
  // translating the frozen track, so Tab walks every card once and then
  // leaves for the next link on the page.
  const onTrackFocus = (e) => {
    cardFocus.current = true
    settle()
    const slotEl = e.target.closest('[data-slot]')
    if (!slotEl) return
    const slot = Number(slotEl.dataset.slot)
    const pv = perViewRef.current
    if (slot < posRef.current) shift(slot)
    else if (slot > posRef.current + pv - 1) shift(slot - pv + 1)
  }
  const onTrackBlur = (e) => {
    if (e.currentTarget.contains(e.relatedTarget)) return
    cardFocus.current = false
    normalise()
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1) }
    else if (e.key === 'ArrowRight') { e.preventDefault(); move(1) }
  }

  // Touch: holding a finger on the track pauses it; a horizontal swipe steps.
  // Mouse: hovering pauses. Pointer type keeps a tap from leaving a sticky
  // emulated hover on phones.
  const onPointerEnter = (e) => { if (e.pointerType === 'mouse') setHovered(true) }
  const onPointerLeave = (e) => { if (e.pointerType === 'mouse') setHovered(false) }
  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse') return
    setHeld(true)
    swipe.current = { x: e.clientX, y: e.clientY }
  }
  const onPointerUp = (e) => {
    if (e.pointerType === 'mouse') return
    setHeld(false)
    const s = swipe.current
    swipe.current = null
    if (!s) return
    const dx = e.clientX - s.x
    const dy = e.clientY - s.y
    if (Math.abs(dx) >= SWIPE_MIN && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1)
  }
  const onPointerCancel = () => { setHeld(false); swipe.current = null }

  return (
    <div ref={rootRef}>
      <div
        role="group"
        aria-roledescription="carousel"
        aria-label="Recommendations"
        onKeyDown={onKeyDown}
        onFocus={onGroupFocus}
        onBlur={onGroupBlur}
      >
        {/* Dots sit above the cards so Tab goes dots, then each card once,
            then straight out to Read all. */}
        {canMove && <Dots n={n} active={firstIdx} onPick={goTo} />}
        <span className="sr-only" aria-live="polite" aria-atomic="true">{live}</span>

        {/* clip, not hidden: overflow-x clip makes no scroll container, so a
            focused off-window card can never scroll the strip out of sync with
            the transform, and the y axis stays visible for the avatars that
            overhang each card's top edge. */}
        <div
          className="pt-10 mt-2"
          style={{ overflowX: 'clip', overflowY: 'visible' }}
          onPointerEnter={onPointerEnter}
          onPointerLeave={onPointerLeave}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
        >
          <motion.div
            className="flex items-stretch -mx-2.5"
            style={{ x, touchAction: 'pan-y' }}
            onFocus={onTrackFocus}
            onBlur={onTrackBlur}
          >
            {order.map((idx, slot) => {
              const rec = recs[idx]
              return (
                // min-w-0 stops a long word from widening its slot: every
                // slot is exactly 1/perView of the track at every width.
                <div
                  key={`${rec.linkedinUrl || rec.name || ''}-${idx}`}
                  data-slot={slot}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${idx + 1} of ${n}`}
                  className="shrink-0 grow-0 min-w-0 px-2.5"
                  style={{ flexBasis: `${100 / perView}%` }}
                >
                  {/* Opening a quote means the visitor is reading: stop the show. */}
                  <RecCard rec={rec} onExpand={() => setStopped(true)} />
                </div>
              )
            })}
          </motion.div>
        </div>
      </div>

      {readAll}
    </div>
  )
}

export default function Recommendations() {
  const { recommendations, personalInfo } = usePortfolio()
  const reduce = useReducedMotion()
  const recs = recommendations || []
  const n = recs.length
  const recsUrl = personalInfo?.linkedinRecommendations || staticInfo.linkedinRecommendations
  const profileUrl = personalInfo?.linkedin || staticInfo.linkedin

  // Watches the width only to pick grid vs carousel when every card fits.
  const [perView, setPerView] = useState(() =>
    typeof window === 'undefined' ? 3 : perViewFor(window.innerWidth)
  )
  useEffect(() => {
    const onResize = () => setPerView(perViewFor(window.innerWidth))
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Points at the profile, not the recommendations list, so the label says
  // profile. The empty state below still links the list itself.
  const readAll = (
    <a
      href={profileUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex mt-8 font-mono text-xs text-accent-cyan hover:underline rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50"
    >
      See my LinkedIn profile
    </a>
  )

  let body
  if (!n) {
    // Empty data keeps the section (the navbar points here) and gives the one
    // place the recommendations still live.
    body = (
      <p className="font-mono text-xs text-gray-400">
        No recommendations loaded here.{' '}
        <a href={recsUrl} target="_blank" rel="noopener noreferrer" className="text-accent-cyan hover:underline rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50">
          Read them on LinkedIn
        </a>
      </p>
    )
  } else if (reduce || n <= perView) {
    // Reduced motion: a static grid, no track, no timer, no dots. auto-rows-fr
    // gives every row the tallest card's height, so all cards match like the
    // carousel row does. The row gap leaves room for the overhanging avatars.
    body = (
      <>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 auto-rows-fr gap-x-5 gap-y-14 pt-10">
          {recs.map((rec, i) => <RecCard key={`${rec.linkedinUrl || rec.name || ''}-${i}`} rec={rec} />)}
        </div>
        {readAll}
      </>
    )
  } else {
    body = <Carousel recs={recs} readAll={readAll} />
  }

  return (
    <section id="recommendations" className="py-24 sm:py-28 border-t border-surface-border">
      <div className="max-w-[1160px] mx-auto px-6 sm:px-10 lg:px-16">
        {/* Header */}
        <div className="section-animate grid grid-cols-[auto_1fr] gap-6 items-baseline mb-5">
          <span className="font-mono text-xs text-accent-cyan pt-2 w-4">06</span>
          <TypeHeading text="What colleagues and clients say" className="font-semibold tracking-[-0.03em] text-white leading-tight" style={{ fontSize: 'clamp(28px,4.2vw,50px)' }} />
        </div>
        <p className="section-animate font-mono text-xs text-gray-600 ml-10 mb-12">// in their own words, on LinkedIn. Worked with me? Leave one there.</p>

        <div className="section-animate">{body}</div>
      </div>
    </section>
  )
}
