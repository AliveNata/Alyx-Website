import { useState, useEffect, useRef } from 'react'
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react'
import { usePortfolio } from '../lib/PortfolioContext'
import TypeHeading from './TypeHeading'

const categoryFilters = ['All', 'Data Engineering', 'BI & Analytics', 'Automation', 'Data Analysis', 'Other']

// Cards sit below the fixed nav strip; each one stops a little lower than the
// one before it so the deck fans out and earlier cards stay peeking at the top.
const STACK_TOP = 96
const STACK_STEP = 20
const STACK_STEP_MAX = 8

function ProjectLinks({ project }) {
  return (
    // Chips draw at 32px; the before: layer adds 6px on every side for a 44px
    // tap area. gap-3 (12px) keeps neighbouring tap areas from overlapping.
    <div className="absolute top-3 right-3 z-10 flex items-center gap-3">
      {project.github && (
        <a href={project.github} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}
          className="relative before:absolute before:-inset-1.5 w-8 h-8 bg-black/80 rounded-full text-white/80 hover:text-white hover:bg-black transition-colors inline-flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-black" aria-label={`${project.title} on GitHub`}>
          <i className="bi bi-github text-sm leading-none" aria-hidden="true" />
        </a>
      )}
      {project.link && (
        <a href={project.link} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}
          className="relative before:absolute before:-inset-1.5 w-8 h-8 bg-accent-cyan rounded-full text-primary hover:bg-accent-cyan/90 transition-colors inline-flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black" aria-label={`${project.title} live site`}>
          <i className="bi bi-box-arrow-up-right text-sm leading-none" aria-hidden="true" />
        </a>
      )}
    </div>
  )
}

// Shared by the stacking path and the reduced-motion list so both render the
// same markup. `hero` gives the lead project a wider image and larger type.
function ProjectCard({ project, hero }) {
  return (
    <article className={`group border border-surface-border rounded overflow-hidden bg-surface-card hover:border-accent-cyan/30 transition-colors flex flex-col ${hero ? 'md:flex-row' : 'md:flex-row'}`}>
      <div className={`relative overflow-hidden bg-surface-dark shrink-0 aspect-[16/10] md:aspect-auto ${hero ? 'md:w-[52%]' : 'md:w-[40%]'}`}>
        <span className="absolute top-3 left-3 z-10 font-mono text-[11px] px-2 py-1 bg-primary border border-surface-border rounded text-accent-cyan">{project.category}</span>
        <ProjectLinks project={project} />
        {project.image && (
          <img src={project.image} alt={project.title} loading="lazy" className="w-full h-full [aspect-ratio:auto_16/9] object-cover opacity-90 group-hover:opacity-100 transition-opacity duration-300" />
        )}
      </div>
      <div className={`flex-1 flex flex-col justify-center ${hero ? 'p-7 sm:p-9' : 'p-5 sm:p-6'}`}>
        <h3 className={`font-semibold tracking-tight text-white ${hero ? 'text-2xl sm:text-3xl mb-3' : 'text-lg sm:text-xl mb-2'}`}>{project.title}</h3>
        <p className="text-gray-400 text-sm leading-relaxed">{project.description}</p>
        <div className="flex flex-wrap gap-1.5 mt-4">
          {project.tech.map((t) => (
            <span key={t} className="font-mono text-[11px] px-2 py-0.5 border border-surface-border rounded text-gray-400">{t}</span>
          ))}
        </div>
      </div>
    </article>
  )
}

// One sticky card. It pins under the nav; as the section scrolls, earlier cards
// scale down so the one arriving on top reads as the new foreground. Scale only,
// so the animation stays off the main thread.
function StackCard({ project, hero, index, total, progress }) {
  // Each card shrinks and dims once, over its own segment, as the next card
  // covers it, then holds. One move per card keeps fast scrolling calm instead
  // of every card scaling at the same time.
  const last = index === total - 1
  const seg = [index / total, Math.min(1, (index + 1) / total)]
  const scale = useTransform(progress, seg, [1, last ? 1 : 0.92])
  const opacity = useTransform(progress, seg, [1, last ? 1 : 0.62])
  const top = STACK_TOP + Math.min(index, STACK_STEP_MAX) * STACK_STEP

  return (
    <div className="sticky" style={{ top }}>
      <motion.div style={{ scale, opacity, transformOrigin: 'top center' }}>
        <ProjectCard project={project} hero={hero} />
      </motion.div>
    </div>
  )
}

export default function Projects() {
  const { projects } = usePortfolio()
  const [filter, setFilter] = useState('All')
  const [showAll, setShowAll] = useState(false)
  const reduce = useReducedMotion()
  const stackRef = useRef(null)
  // Stacking is a desktop effect; on phones the sticky deck overflows and feels
  // off, so render the plain list there (same path as reduced motion).
  const [narrow, setNarrow] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const on = () => setNarrow(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  // Drives every card's scale. The stack is keyed by filter+showAll below so
  // these ranges re-measure when the visible set changes.
  const { scrollYProgress } = useScroll({ target: stackRef, offset: ['start start', 'end end'] })

  const filtered = filter === 'All' ? projects : projects.filter((p) => p.category === filter)
  const displayed = showAll ? filtered : filtered.slice(0, 7)

  return (
    <section id="projects" className="py-24 sm:py-28 border-t border-surface-border">
      <div className="max-w-[1160px] mx-auto px-6 sm:px-10 lg:px-16">
        {/* Header */}
        <div className="section-animate grid grid-cols-[auto_1fr] gap-6 items-baseline mb-5">
          <span className="font-mono text-xs text-accent-cyan pt-2 w-4">04</span>
          <TypeHeading text="Selected work" className="font-semibold tracking-[-0.03em] text-white leading-tight" style={{ fontSize: 'clamp(28px,4.2vw,50px)' }} />
        </div>
        <p className="section-animate font-mono text-xs text-gray-600 ml-10 mb-12">// pipelines, dashboards, automation &amp; full-stack builds</p>

        {/* Filter tabs */}
        <div className="section-animate flex flex-wrap gap-1 mb-8">
          {categoryFilters.map((cat) => (
            <button
              key={cat}
              onClick={() => { setFilter(cat); setShowAll(false) }}
              aria-pressed={filter === cat}
              className={`font-mono text-xs px-4 py-2 rounded-lg border transition-colors ${
                filter === cat ? 'text-accent-cyan border-accent-cyan/40 bg-accent-cyan/10' : 'text-gray-400 border-surface-border hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {(reduce || narrow) ? (
          // Reduced motion: a plain vertical list, no sticky, no scale.
          <div className="flex flex-col gap-5">
            {displayed.map((project, i) => (
              <ProjectCard key={project.title} project={project} hero={i === 0} />
            ))}
          </div>
        ) : (
          // Stacking deck: each card is sticky, the next scrolls up and covers it.
          <div key={`${filter}-${showAll}`} ref={stackRef} className="flex flex-col gap-6">
            {displayed.map((project, i) => (
              <StackCard
                key={project.title}
                project={project}
                hero={i === 0}
                index={i}
                total={displayed.length}
                progress={scrollYProgress}
              />
            ))}
          </div>
        )}

        {filtered.length > 7 && (
          <button
            onClick={() => setShowAll(!showAll)}
            className="section-animate mt-6 w-full font-mono text-xs text-accent-cyan border border-dashed border-accent-cyan/35 rounded-lg py-3 hover:bg-accent-cyan/5 transition-colors"
          >
            {showAll ? '$ show_less()' : `$ show_more() // +${filtered.length - 7}`}
          </button>
        )}
      </div>
    </section>
  )
}
