import { useState, useRef, useEffect } from 'react'
import { useInView, useReducedMotion } from 'motion/react'

// Section headings type out once on enter, matching the page's terminal voice.
// aria-label exposes the full heading while both spans are hidden from AT, so a
// screen reader never sees partial text. The invisible in-flow copy reserves the
// final box to prevent layout shift as characters land.
export default function TypeHeading({ text, as: Tag = 'h2', className = '', style }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-12% 0px' })
  const reduce = useReducedMotion()
  const [count, setCount] = useState(0)

  const done = count >= text.length

  useEffect(() => {
    if (reduce || !inView || done) return
    // Scale per-character speed so short titles feel brisk and long sentences
    // still finish in under a second (target ~0.76s total), clamped either way.
    const per = Math.max(16, Math.min(40, Math.round(760 / text.length)))
    const id = setTimeout(() => setCount((c) => c + 1), per)
    return () => clearTimeout(id)
  }, [reduce, inView, done, count, text.length])

  const shown = reduce ? text : inView ? text.slice(0, count) : ''
  const typing = !reduce && inView && !done

  return (
    <Tag ref={ref} aria-label={text} className={`relative ${className}`} style={style}>
      <span aria-hidden="true" className="invisible">{text}</span>
      <span aria-hidden="true" className="absolute inset-0">
        {shown}
        {typing && <span className="type-caret" />}
      </span>
    </Tag>
  )
}
