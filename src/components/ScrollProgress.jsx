import { motion, useScroll } from 'motion/react'

// Shows how far down the page the reader is. It follows the scroll position
// one to one, so it stays on under reduced motion. Sits above the navbar (z-40)
// and below the chat and the modals (z-50 and up).
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: scrollYProgress }}
      className="scroll-progress fixed inset-x-0 top-0 z-[45] h-0.5 origin-left bg-accent-cyan pointer-events-none"
    />
  )
}
