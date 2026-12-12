import { useEffect, useRef } from 'react'
import { cubicBezier, useAnimate, useReducedMotion } from 'motion/react'

// The Contact close line, with a pointer-only gag that acts out the sentence.
// Hover (or tap) "mess":
//   1. "proper" falls on it under gravity,
//   2. "mess" is knocked into a hole under the baseline,
//   3. "proper" ricochets in a slowly spinning arc and bounces over the gap
//      between "get back a" and "system",
//   4. it goes into that gap nose first, the "p" leading, and swings down
//      until it lies flat; its own body pushes "get back a" and "system"
//      apart as it comes in.
// Leaving the line (or a second tap) puts everything back.
//
// Every move is a transform on an absolutely placed "proper" or on the word
// spans, so the line never reflows mid-animation. Positions are measured at
// the start of each run, which also covers the line wrapping on phones: only
// the words on the same line as "system" spread. Screen readers get the plain
// sentence; the animated copy is aria-hidden, so it holds no focusable element.

const SENTENCE = 'Hand me the mess, get back a system.'
const GRAVITY_IN = [0.45, 0, 0.9, 0.55]   // accelerating, for falls
const SPACE_EM = 0.27                     // width of a word space in this font

export default function MessToSystem() {
  const reduce = useReducedMotion()
  const [scope, animate] = useAnimate()
  const el = {
    lead: useRef(null), slot: useRef(null), mess: useRef(null), hole: useRef(null),
    comma: useRef(null), getBack: useRef(null), system: useRef(null), proper: useRef(null),
  }
  const runId = useRef(0)
  const active = useRef(false)
  const running = useRef([])

  const go = (node, keyframes, options) => {
    const controls = animate(node, keyframes, options)
    running.current.push(controls)
    return controls
  }
  const stopAll = () => {
    running.current.forEach((c) => c.stop())
    running.current = []
  }

  const reset = (instant = false) => {
    if (!active.current) return
    active.current = false
    runId.current++
    stopAll()
    const words = [el.lead, el.slot, el.comma, el.getBack, el.system]
    if (instant) {
      go(el.proper.current, { opacity: 0 }, { duration: 0 })
      go(el.mess.current, { y: '0%' }, { duration: 0 })
      go(el.hole.current, { scaleX: 0, opacity: 0 }, { duration: 0 })
      words.forEach((r) => go(r.current, { x: 0 }, { duration: 0 }))
      return
    }
    // The gag played backwards, faster than it came in (about 0.5s against
    // 3.5s): "proper" is pulled up and out, the words close the gap, and
    // "mess" climbs back out of its hole before the hole shuts.
    const proper = el.proper.current
    const m = new DOMMatrixReadOnly(getComputedStyle(proper).transform)
    const lift = proper.offsetHeight * 0.9
    go(proper, { y: m.f - lift, opacity: 0, scaleX: 1, scaleY: 1 }, { duration: 0.28, ease: [0.5, 0, 0.75, 0] })
    words.forEach((r) => go(r.current, { x: 0 }, { duration: 0.42, ease: [0.3, 0, 0.2, 1] }))
    go(el.mess.current, { y: '0%' }, { type: 'spring', bounce: 0.3, duration: 0.45, delay: 0.1 })
    go(el.hole.current, { scaleX: 0, opacity: 0 }, { duration: 0.18, delay: 0.3 })
  }

  const play = async () => {
    if (active.current) return
    active.current = true
    stopAll()
    const id = ++runId.current
    const alive = () => runId.current === id

    // A reset may still be easing the words back. Snap them home first so
    // the measurements below read the resting layout.
    await Promise.all([
      ...[el.lead, el.slot, el.comma, el.getBack, el.system].map((r) => go(r.current, { x: 0 }, { duration: 0 })),
      go(el.mess.current, { y: '0%' }, { duration: 0 }),
    ])
    if (!alive()) return

    const box = scope.current.getBoundingClientRect()
    const rect = (node) => {
      const b = node.getBoundingClientRect()
      return { x: b.left - box.left, y: b.top - box.top, w: b.width, h: b.height }
    }
    const proper = el.proper.current
    const w = proper.offsetWidth
    const h = proper.offsetHeight
    const space = parseFloat(getComputedStyle(scope.current).fontSize) * SPACE_EM
    const W = w + space
    const m = rect(el.mess.current)
    const g = rect(el.getBack.current)
    const s = rect(el.system.current)
    // Words that share the line with "system" move left by half the new
    // width and "system" moves right by half, so a centered line stays
    // centered. Words on an earlier line (phones) stay put.
    const leftOnLine = [el.lead, el.slot, el.comma, el.getBack]
      .map((r) => r.current)
      .filter((node) => Math.abs(rect(node).y - s.y) < 2)
    const finalX = g.x + g.w - W / 2 + space
    // The bounces happen over the gap between "get back a" and "system", so
    // the last one can drop straight into it.
    const gapX = (g.x + g.w + s.x) / 2 - w / 2

    if (reduce) {
      go(proper, { x: finalX, y: s.y, rotate: 0, scale: 1, opacity: 1 }, { duration: 0 })
      go(el.mess.current, { y: '115%' }, { duration: 0 })
      go(el.hole.current, { scaleX: 1, opacity: 1 }, { duration: 0 })
      leftOnLine.forEach((node) => go(node, { x: -W / 2 }, { duration: 0 }))
      go(el.system.current, { x: W / 2 }, { duration: 0 })
      return
    }

    // From the fall to the moment it reaches the gap, "proper" moves as a
    // thrown object: one gravity for every flight, a parabola in the air, a
    // constant spin while airborne (nothing in the air slows a spin), and
    // each bounce leaving with less speed than it came in. Paths are sampled
    // per frame, so the curves are exact rather than eased approximations.
    const G = h * 30                        // px/s^2, scaled to the type size
    const lerp = (a, b, t) => a + (b - a) * t

    // The insert pivots on the tip of the "p": a point at the word's left
    // edge, just under the baseline. Given an angle and where the tip should
    // be, this returns the translate that puts it there (transform-origin is
    // the word's centre; positive angles turn clockwise, y points down).
    const tipLocal = { x: -w / 2, y: h * 0.3 }
    const poseAt = (deg, tipX, tipY) => {
      const r = (deg * Math.PI) / 180
      const ox = tipLocal.x * Math.cos(r) - tipLocal.y * Math.sin(r)
      const oy = tipLocal.x * Math.sin(r) + tipLocal.y * Math.cos(r)
      return { x: tipX - ox - w / 2, y: tipY - oy - h / 2 }
    }
    // Where the tip of the "p" rests at the end: the word's left edge
    // (finalX), just under the baseline.
    const tipY = s.y + h / 2 + tipLocal.y
    const DIVE = 300   // nose down: -60 degrees, the "p" lowest

    // The glyph body of the word, relative to its centre (a box tighter than
    // the element, which includes line-height padding).
    const body = [[-w / 2, -h * 0.22], [w / 2, -h * 0.22], [w / 2, h * 0.3], [-w / 2, h * 0.3]]
    const corners = (deg) => {
      const r = (deg * Math.PI) / 180
      return body.map(([lx, ly]) => [lx * Math.cos(r) - ly * Math.sin(r), lx * Math.sin(r) + ly * Math.cos(r)])
    }

    // The floor: tops of the letters of "get back a" and "system". A turned
    // word reaches lower than its centre, so where it lands depends on its
    // angle: its lowest corner touches the letters.
    const lineTop = s.y + h * 0.22
    const floorAt = (deg) => lineTop - Math.max(...corners(deg).map(([, y]) => y)) - h / 2
    const lineL = g.x
    const lineR = s.x + s.w
    const overLine = (x, deg) => {
      const xs = corners(deg).map(([cx]) => x + w / 2 + cx)
      return Math.max(...xs) > lineL && Math.min(...xs) < lineR
    }

    // Plays a path given as a function of time in seconds, sampled per
    // frame. The floor is a safety net only: the flights below are solved to
    // land exactly on it, so it should not bend them.
    // Off while the word is still over "mess", where it starts below that
    // floor.
    const fly = (duration, at, floor = true) => {
      const n = Math.max(8, Math.round(duration * 60))
      const xs = []
      const ys = []
      const rs = []
      for (let i = 0; i <= n; i++) {
        const { x, y, deg } = at((duration * i) / n)
        xs.push(x)
        ys.push(floor && overLine(x, deg) ? Math.min(y, floorAt(deg)) : y)
        rs.push(deg)
      }
      return go(proper, { x: xs, y: ys, rotate: rs }, { duration, ease: 'linear' })
    }
    // A ballistic flight from (x0, y0, a0) to (x1, y1, a1) that takes T
    // seconds. Returns the path and the vertical speed it arrives with.
    const flight = (from, to, T) => {
      const vx = (to.x - from.x) / T
      const vy = (to.y - from.y - 0.5 * G * T * T) / T
      const spin = (to.deg - from.deg) / T
      return {
        T,
        at: (t) => ({ x: from.x + vx * t, y: from.y + vy * t + 0.5 * G * t * t, deg: from.deg + spin * t }),
        vIn: vy + G * T,
      }
    }
    // How long a bounce with restitution e lasts, given the speed it came in
    // with and the height difference to where it lands next.
    const bounceTime = (vIn, e, dy) => {
      const v = e * vIn
      const d = v * v + 2 * G * dy
      return d > 0 ? (v + Math.sqrt(d)) / G : (2 * v) / G
    }

    // Squash on contact: flatter and wider for a moment, then springs back.
    // Gives each hit some weight. It runs alongside the next move, so the
    // word rebounds out of the squash.
    const squash = (amount, duration) =>
      go(
        proper,
        { scaleX: [1, 1 + amount * 0.6, 1], scaleY: [1, 1 - amount, 1] },
        { duration, times: [0, 0.3, 1], ease: ['easeOut', 'easeInOut'] },
      )

    // 1. Fall onto "mess", straight down from two lines up, until its
    // letters sit on top of the letters of "mess" (not level with them:
    // "proper" is wider and would cover the start of "get").
    const x0 = m.x + m.w / 2 - w / 2
    const yImpact = m.y + h * 0.22 - h * 0.8
    const yDrop = m.y - h * 2
    go(proper, { scale: 1, scaleX: 1, scaleY: 1, opacity: 1 }, { duration: 0 })
    const T0 = Math.sqrt((2 * (yImpact - yDrop)) / G)
    await fly(T0, (t) => ({ x: x0, y: yDrop + 0.5 * G * t * t, deg: 0 }), false)
    if (!alive()) return

    // 2. Impact: "mess" drops into the hole and "proper" is thrown off it.
    squash(0.22, 0.26)
    go(el.hole.current, { scaleX: 1, opacity: 1 }, { duration: 0.12 })
    go(el.mess.current, { y: '115%' }, { duration: 0.24, ease: GRAVITY_IN })

    // 3. Ricochet over to the gap between "get back a" and "system", turning
    // over in the air and landing on its lowest corner, then one smaller
    // bounce that spins less and comes down standing on the tip of the "p",
    // right on the gap.
    const gapC = (g.x + g.w + s.x) / 2
    // Landing angles: the first bounce takes most of the spin away (friction
    // at the corner), so the second flight turns slowly and lands it just
    // past upright on the "p", leaning right.
    const A = { x: gapX, deg: 235 }
    A.y = floorAt(A.deg)
    const LAND = 272
    const B = { x: gapX, deg: LAND }
    B.y = floorAt(B.deg)

    const f1 = flight({ x: x0, y: yImpact, deg: 0 }, A, 0.7)
    await fly(f1.T, f1.at, false)
    if (!alive()) return

    squash(0.14, 0.22)
    const f2 = flight(A, B, bounceTime(f1.vIn, 0.5, B.y - A.y))
    await fly(f2.T, f2.at)
    if (!alive()) return

    // 4. Topple: standing on its tip, the word keeps turning the way it
    // landed and falls over to the right, pivoting on the "p". It starts at
    // the landing spin and speeds up (gravity), while the tip slides onto
    // the middle of the gap.
    squash(0.06, 0.16)
    const tipB = (() => {
      const r = (LAND * Math.PI) / 180
      return {
        x: B.x + w / 2 + tipLocal.x * Math.cos(r) - tipLocal.y * Math.sin(r),
        y: B.y + h / 2 + tipLocal.x * Math.sin(r) + tipLocal.y * Math.cos(r),
      }
    })()
    const spin0 = (LAND - A.deg) / f2.T      // deg/s, as it landed
    const ALPHA = 600                         // deg/s^2, falling over
    const TOPPLE = (-spin0 + Math.sqrt(spin0 * spin0 + 2 * ALPHA * (DIVE - LAND))) / ALPHA
    await fly(TOPPLE, (t) => {
      const q = t / TOPPLE
      const deg = LAND + spin0 * t + 0.5 * ALPHA * t * t
      const pose = poseAt(deg, lerp(tipB.x, gapC, q), lerp(tipB.y, lineTop, q))
      return { ...pose, deg }
    })
    if (!alive()) return
    // Turning speed at the end of the topple, carried into the entry.
    const toppleSpin = spin0 + ALPHA * TOPPLE

    // 5. Enter, "p" first: the tip slides down into the gap, then the rest of
    // the word swings down around it until it lies flat. The neighbours are
    // pushed by the word itself: for every frame, take the part of the
    // tilted word that crosses the text line and move "get back a" and
    // "system" just far enough to clear it, never back. So the gap opens
    // only as fast as "proper" forces it open, and nothing overlaps.
    const bandTop = s.y + h * 0.2   // the band the neighbours' letters fill
    const bandBot = s.y + h * 0.8
    const extentOnLine = (pose, deg) => {
      const r = (deg * Math.PI) / 180
      const cx = pose.x + w / 2
      const cy = pose.y + h / 2
      const pts = body.map(([lx, ly]) => [cx + lx * Math.cos(r) - ly * Math.sin(r), cy + lx * Math.sin(r) + ly * Math.cos(r)])
      let lo = Infinity
      let hi = -Infinity
      pts.forEach(([ax, ay], i) => {
        const [bx, by] = pts[(i + 1) % pts.length]
        if (ay >= bandTop && ay <= bandBot) { lo = Math.min(lo, ax); hi = Math.max(hi, ax) }
        ;[bandTop, bandBot].forEach((yb) => {
          if ((ay - yb) * (by - yb) < 0) {
            const x = ax + ((yb - ay) / (by - ay)) * (bx - ax)
            lo = Math.min(lo, x)
            hi = Math.max(hi, x)
          }
        })
      })
      return lo <= hi ? [lo, hi] : null
    }

    const SLIDE = 0.6    // share of the move over which the tip sinks in
    const ENTER = 1.5    // seconds
    // The word comes in still falling over, so the entry starts at the
    // topple's turning speed and then slows as it has to push the words
    // apart. The curve's starting slope is set from that speed: the angle
    // goes from DIVE to 360 over the whole progress.
    const startSlope = (toppleSpin * ENTER) / (360 - DIVE)
    const x1 = 0.15
    const ease = cubicBezier(x1, Math.min(0.95, Math.max(0.1, x1 * startSlope)), 0.3, 1)
    const N = 72
    const gRight = g.x + g.w
    const xs = []
    const ys = []
    const rs = []
    const lefts = []
    const rights = []
    let left = 0
    let right = 0
    for (let i = 0; i <= N; i++) {
      const p = ease(i / N)
      // One continuous swing down; the tip sinks into the gap during the
      // first part of it.
      const deg = DIVE + (360 - DIVE) * p
      // Smoothstep, so the tip starts sinking gently instead of with a jolt.
      const q = Math.min(1, p / SLIDE)
      const ty = lineTop + (tipY - lineTop) * q * q * (3 - 2 * q)
      const pose = poseAt(deg, gapC + (finalX - gapC) * p, ty)
      // The word space grows in with progress, so the push starts at the
      // first touch instead of a word space early. At the end this gives
      // exactly -W/2 and +W/2, the resting layout.
      const pad = space * p
      const ext = extentOnLine(pose, deg)
      // Capped at the resting spread: mid-swing the tilted box reaches a
      // little further than the flat word, and going past the rest spot
      // would make the neighbours spring back at the end.
      if (ext) {
        left = Math.max(-W / 2, Math.min(left, ext[0] - pad - gRight))
        right = Math.min(W / 2, Math.max(right, ext[1] + pad - s.x))
      }
      xs.push(pose.x)
      ys.push(pose.y)
      rs.push(deg)
      lefts.push(left)
      rights.push(right)
    }
    // Pin the last frame to the resting layout, in case the word never
    // pushed quite that far.
    lefts[N] = -W / 2
    rights[N] = W / 2
    const enter = { duration: ENTER, ease: 'linear' }
    leftOnLine.forEach((node) => go(node, { x: lefts }, enter))
    go(el.system.current, { x: rights }, enter)
    go(proper, { x: xs, y: ys, rotate: rs }, enter)
  }

  // Positions are measured per run, so a resize while the gag is showing
  // would leave the words misplaced. Snap back instead.
  useEffect(() => {
    const onResize = () => reset(true)
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      runId.current++
      stopAll()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Touch has no hover, so a tap toggles the same sequence.
  const onTap = (e) => {
    if (e.pointerType === 'mouse') return
    active.current ? reset() : play()
  }

  return (
    <>
      <span className="sr-only">{SENTENCE}</span>
      {/* Reset listens on the whole line, not the word: the words slide
          sideways while "proper" pushes in, which would carry "mess" out
          from under a still cursor and cancel the run halfway. */}
      <span
        ref={scope}
        aria-hidden="true"
        className="relative inline-block"
        onPointerLeave={(e) => e.pointerType === 'mouse' && reset()}
      >
        <span ref={el.lead} className="inline-block">Hand me the</span>{' '}
        {/* nowrap keeps the comma on the line of "mess": a line may break
            between two inline-blocks even with no space there. */}
        <span className="whitespace-nowrap">
          <span
            ref={el.slot}
            className="relative inline-block cursor-default select-none"
            onPointerEnter={(e) => e.pointerType === 'mouse' && play()}
            onPointerUp={onTap}
          >
            {/* The hole: "mess" sinks below this line and the wrapper clips it. */}
            <span className="inline-block align-bottom" style={{ overflowY: 'clip', overflowX: 'visible' }}>
              <span ref={el.mess} className="inline-block text-accent-cyan">mess</span>
            </span>
            <span
              ref={el.hole}
              className="absolute left-0 right-0 bottom-[0.08em] h-[2px] rounded-full bg-accent-cyan/60 origin-center"
              style={{ opacity: 0, transform: 'scaleX(0)' }}
            />
          </span>
          <span ref={el.comma} className="inline-block">,</span>
        </span>{' '}
        <span ref={el.getBack} className="inline-block">get back a</span>{' '}
        <span ref={el.system} className="inline-block">
          <span className="text-accent-green">system</span>.
        </span>
        <span
          ref={el.proper}
          className="absolute left-0 top-0 whitespace-nowrap text-accent-green pointer-events-none"
          style={{ opacity: 0, willChange: 'transform' }}
        >
          proper
        </span>
      </span>
    </>
  )
}
