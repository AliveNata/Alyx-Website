import { useEffect } from 'react'
import { motion, useAnimate, useReducedMotion } from 'motion/react'

// Alyx's face in the chat header. Each look reports what Alyx is doing:
//   idle      the orb with eyes; it blinks and glances left or right now and then
//   typing    the orb splits into three small balls that drop in turn, like keys
//   speaking  the orb turns into a wave that kicks on every spoken word
// Reduced motion keeps the three looks but drops all movement.

const SIZE = 36
const MID = SIZE / 2

// A sine wave across the orb as a fixed list of points, so motion can tween
// between phases (every keyframe has the same commands).
const wavePath = (phase, amp) => {
  const pts = []
  for (let i = 0; i <= 16; i++) {
    const x = 4 + (i / 16) * (SIZE - 8)
    const t = (i / 16) * Math.PI * 2
    // Taper the ends so the wave sits inside the round footprint.
    const taper = Math.sin((i / 16) * Math.PI)
    const y = MID + Math.sin(t * 1.5 + phase) * amp * taper
    pts.push(`${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`)
  }
  return pts.join(' ')
}
const PHASES = [0, Math.PI / 2, Math.PI, Math.PI * 1.5, Math.PI * 2]
const WAVE_MAIN = PHASES.map((p) => wavePath(p, 6))
const WAVE_ECHO = PHASES.map((p) => wavePath(p + Math.PI / 3, 3.5))

const BALLS = [-9, 0, 9]
const fillBox = { transformBox: 'fill-box', transformOrigin: 'center' }
const rand = (min, max) => min + Math.random() * (max - min)

export default function AlyxOrb({ state = 'idle', offline = false, kickRef }) {
  const reduce = useReducedMotion()
  const [scope, animate] = useAnimate()
  const typing = state === 'typing'
  const speaking = state === 'speaking'
  const idle = !typing && !speaking

  // Idle life: a blink every few seconds and, less often, a short glance.
  useEffect(() => {
    if (!idle || reduce) return
    let blinkTimer
    let glanceTimer
    const blink = () => {
      animate('.orb-eyes', { scaleY: [1, 0.1, 1] }, { duration: 0.18, ease: 'easeInOut' })
      blinkTimer = setTimeout(blink, rand(2800, 5500))
    }
    const glance = () => {
      const dx = Math.random() < 0.5 ? -2.5 : 2.5
      animate('.orb-look', { x: [0, dx, dx, 0] }, { duration: 1.4, times: [0, 0.15, 0.8, 1], ease: 'easeInOut' })
      glanceTimer = setTimeout(glance, rand(5000, 9000))
    }
    blinkTimer = setTimeout(blink, rand(1500, 3500))
    glanceTimer = setTimeout(glance, rand(4000, 7000))
    return () => { clearTimeout(blinkTimer); clearTimeout(glanceTimer) }
  }, [idle, reduce, animate])

  // Each spoken word boundary kicks the wave taller, then it settles. The
  // parent calls kickRef.current() per word, so no React render is involved.
  useEffect(() => {
    if (!kickRef) return
    kickRef.current = speaking && !reduce
      ? () => animate('.orb-wave', { scaleY: [1.6, 1] }, { duration: 0.32, ease: 'easeOut' })
      : null
    return () => { kickRef.current = null }
  }, [kickRef, speaking, reduce, animate])

  const swap = reduce ? { duration: 0 } : { duration: 0.2, ease: [0.22, 1, 0.36, 1] }

  return (
    <div
      ref={scope}
      className={`alyx-orb shrink-0 ${offline ? 'is-offline' : ''}`}
      style={{ width: SIZE, height: SIZE }}
      aria-hidden="true"
    >
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} width={SIZE} height={SIZE} overflow="visible">
        {/* Orb with eyes */}
        <motion.g
          style={fillBox}
          initial={false}
          animate={{ scale: idle ? 1 : 0.4, opacity: idle ? 1 : 0 }}
          transition={swap}
        >
          <circle cx={MID} cy={MID} r={14} fill="currentColor" />
          <g className="orb-look">
            <g className="orb-eyes" style={fillBox}>
              <ellipse cx={13.5} cy={16.5} rx={2} ry={2.6} fill="var(--orb-eye)" />
              <ellipse cx={22.5} cy={16.5} rx={2} ry={2.6} fill="var(--orb-eye)" />
            </g>
          </g>
        </motion.g>

        {/* Typing: three balls spread out of the orb and drop in turn */}
        {BALLS.map((dx, i) => (
          <motion.g
            key={dx}
            initial={false}
            animate={{ x: typing ? dx : 0, opacity: typing ? 1 : 0 }}
            transition={swap}
          >
            <motion.circle
              cx={MID}
              cy={MID}
              r={3.4}
              fill="currentColor"
              initial={false}
              animate={typing && !reduce ? { y: [-5, 2, -5] } : { y: 0 }}
              transition={typing && !reduce
                ? { duration: 0.75, ease: 'easeInOut', repeat: Infinity, delay: i * 0.14 }
                : { duration: 0.15 }}
            />
          </motion.g>
        ))}

        {/* Speaking: a travelling wave */}
        <motion.g
          initial={false}
          animate={{ opacity: speaking ? 1 : 0 }}
          transition={swap}
        >
          <g className="orb-wave" style={fillBox}>
            <motion.path
              d={WAVE_ECHO[0]}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              opacity={0.45}
              animate={speaking && !reduce ? { d: WAVE_ECHO } : { d: WAVE_ECHO[0] }}
              transition={speaking && !reduce ? { duration: 1.1, ease: 'linear', repeat: Infinity } : { duration: 0 }}
            />
            <motion.path
              d={WAVE_MAIN[0]}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              animate={speaking && !reduce ? { d: WAVE_MAIN } : { d: WAVE_MAIN[0] }}
              transition={speaking && !reduce ? { duration: 0.8, ease: 'linear', repeat: Infinity } : { duration: 0 }}
            />
          </g>
        </motion.g>
      </svg>
    </div>
  )
}
