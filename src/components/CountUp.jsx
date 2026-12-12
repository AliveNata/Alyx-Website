import { useEffect, useRef, useState } from 'react'
import { animate, useInView, useReducedMotion } from 'motion/react'

// Count a real figure up once it scrolls into view; reduced-motion users get the
// final value immediately.
export default function CountUp({ value, suffix = '', duration = 1.1, className }) {
  const ref = useRef(null)
  // Inset the bottom edge only. A plain '-40px' insets all four sides, and on
  // a phone the figure (about 16px wide, 24px from the left) sits entirely
  // inside the cut left strip, so it never counted and stayed at 0.
  const inView = useInView(ref, { once: true, margin: '0px 0px -40px 0px' })
  const reduce = useReducedMotion()
  const [n, setN] = useState(0)

  useEffect(() => {
    if (!inView) return
    if (reduce) { setN(value); return }
    const controls = animate(0, value, {
      duration,
      ease: 'easeOut',
      onUpdate: (v) => setN(Math.round(v)),
    })
    return () => controls.stop()
  }, [inView, reduce, value, duration])

  return (
    <span ref={ref} className={className}>
      {n}{suffix}
    </span>
  )
}
