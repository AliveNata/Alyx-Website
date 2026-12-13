import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { usePortfolio } from '../lib/PortfolioContext'
import TypeHeading from './TypeHeading'

const roleItem = {
  hidden: { opacity: 0, y: 20 },
  show: (delay = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1], delay } }),
}

// The active tab is cyan like the Stack and Selected work tabs. The label
// already names the group, so a color per tab would say nothing more.
const TAB_ACTIVE = 'text-accent-cyan border-accent-cyan/40 bg-accent-cyan/10'
const TAB_META = [
  { key: 'IT', label: 'IT', field: 'experiencesIT' },
  { key: 'Freelance', label: 'Freelance', field: 'experiencesFreelance' },
  { key: 'Non-IT', label: 'Non-IT', field: 'experiencesNonIT' },
]
const PREVIEW = 3

export default function Experience() {
  const portfolio = usePortfolio()
  const reduce = useReducedMotion()
  const TABS = TAB_META.map((t) => ({ ...t, data: portfolio[t.field] || [] }))
  const totalRoles = TABS.reduce((n, t) => n + t.data.length, 0)
  const [tab, setTab] = useState('IT')
  const [expanded, setExpanded] = useState(false)

  const active = TABS.find((t) => t.key === tab)
  const list = expanded ? active.data : active.data.slice(0, PREVIEW)

  return (
    <section id="experience" className="py-24 sm:py-28 border-t border-surface-border">
      <div className="max-w-[1160px] mx-auto px-6 sm:px-10 lg:px-16">
        {/* Header */}
        <div className="section-animate grid grid-cols-[auto_1fr] gap-6 items-baseline mb-5">
          <span className="font-mono text-xs text-accent-cyan pt-2 w-4">03</span>
          <TypeHeading text="Experience" className="font-semibold tracking-[-0.03em] text-white leading-tight" style={{ fontSize: 'clamp(28px,4.2vw,50px)' }} />
        </div>
        <p className="section-animate font-mono text-xs text-gray-600 ml-10 mb-12">// {totalRoles} roles across IT, freelance &amp; earlier career</p>

        {/* Tabs */}
        <div className="section-animate flex flex-wrap gap-1 mb-8">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => { setTab(t.key); setExpanded(false) }}
              aria-pressed={tab === t.key}
              className={`font-mono text-xs px-4 py-2 rounded-lg border transition-colors ${
                tab === t.key ? TAB_ACTIVE :'text-gray-400 border-surface-border hover:text-white'
              }`}
            >
              {t.label} ({t.data.length})
            </button>
          ))}
        </div>

        {/* Timeline */}
        {/* Each role watches its own entry, so roles added by show_more()
            reveal too; a parent-driven stagger had already finished and left
            them stuck at opacity 0. */}
        <div key={tab}>
          {list.map((exp, i) => (
            <motion.div
              key={i}
              initial={reduce ? false : 'hidden'}
              whileInView={reduce ? undefined : 'show'}
              viewport={{ once: true, margin: '-60px' }}
              variants={reduce ? undefined : roleItem}
              custom={i < PREVIEW ? i * 0.06 : 0}
              className="grid md:grid-cols-[150px_1fr] gap-4 md:gap-14 py-7 border-t border-surface-border first:border-t-0">
              <div>
                <div className="font-mono text-xs text-accent-cyan">{exp.period}</div>
                <div className="font-mono text-[11px] text-gray-400 mt-1.5 leading-relaxed">
                  {exp.location}{exp.workType ? ` | ${exp.workType}` : ''}
                </div>
              </div>
              <div>
                <div className="text-xl font-semibold tracking-tight text-white">{exp.role}</div>
                <div className="text-gray-400 text-sm mt-0.5 font-mono">
                  {exp.company}{exp.duration ? ` | ${exp.duration}` : ''}
                </div>
                {exp.highlight && (
                  <div className="mt-3 p-3 bg-accent-green/5 border border-accent-green/20 rounded-lg">
                    <p className="text-xs font-mono text-accent-green mb-1 flex items-center gap-1.5"><i className="bi bi-star-fill text-[11px] leading-none" aria-hidden="true" /> {exp.highlight.title}</p>
                    <p className="text-xs text-gray-400 leading-relaxed">{exp.highlight.detail}</p>
                  </div>
                )}
                <ul className="mt-3 text-gray-400 text-sm flex flex-col gap-1.5">
                  {exp.description.map((d, j) => (
                    <li key={j} className="pl-5 relative">
                      <i className="bi bi-caret-right-fill absolute left-0 top-1 text-accent-green text-[11px] leading-none" aria-hidden="true" />{d}
                    </li>
                  ))}
                </ul>
                {exp.technologies && exp.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {exp.technologies.map((t, k) => (
                      <span key={k} className="font-mono text-[11px] px-2 py-0.5 border border-surface-border rounded text-gray-400">{t}</span>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {active.data.length > PREVIEW && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="section-animate mt-6 w-full font-mono text-xs text-accent-cyan border border-dashed border-accent-cyan/35 rounded-lg py-3 hover:bg-accent-cyan/5 transition-colors"
          >
            {expanded ? '$ show_less()' : `$ show_more() // +${active.data.length - PREVIEW}`}
          </button>
        )}
      </div>
    </section>
  )
}
