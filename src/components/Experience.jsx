import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { usePortfolio } from '../lib/PortfolioContext'
import TypeHeading from './TypeHeading'

const roleItem = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] } },
}

const TAB_META = [
  { key: 'IT', label: 'IT', field: 'experiencesIT', tone: 'text-accent-cyan border-accent-cyan/40 bg-accent-cyan/10' },
  { key: 'Freelance', label: 'Freelance', field: 'experiencesFreelance', tone: 'text-accent-green border-accent-green/40 bg-accent-green/10' },
  { key: 'Non-IT', label: 'Non-IT', field: 'experiencesNonIT', tone: 'text-accent-purple border-accent-purple/40 bg-accent-purple/10' },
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
          <span className="font-mono text-[13px] text-accent-cyan pt-2">03</span>
          <TypeHeading text="Experience" className="font-extrabold tracking-[-0.03em] text-white leading-tight" style={{ fontSize: 'clamp(28px,4.2vw,50px)' }} />
        </div>
        <p className="section-animate font-mono text-[12.5px] text-gray-600 ml-[39px] mb-11">// {totalRoles} roles across IT, freelance &amp; earlier career</p>

        {/* Tabs */}
        <div className="section-animate flex flex-wrap gap-1 mb-8">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => { setTab(t.key); setExpanded(false) }}
              className={`font-mono text-xs px-3.5 py-2 rounded-lg border transition-colors ${
                tab === t.key ? t.tone : 'text-gray-400 border-surface-border hover:text-white'
              }`}
            >
              {t.label} ({t.data.length})
            </button>
          ))}
        </div>

        {/* Timeline */}
        <motion.div
          key={tab}
          initial={reduce ? false : 'hidden'}
          whileInView={reduce ? undefined : 'show'}
          viewport={{ once: true, margin: '-60px' }}
          variants={reduce ? undefined : { show: { transition: { staggerChildren: 0.06 } } }}
        >
          {list.map((exp, i) => (
            <motion.div key={i} variants={reduce ? undefined : roleItem} className="grid md:grid-cols-[150px_1fr] gap-4 md:gap-14 py-7 border-t border-surface-border first:border-t-0">
              <div>
                <div className="font-mono text-xs text-accent-cyan">{exp.period}</div>
                <div className="font-mono text-[11px] text-gray-400 mt-1.5 leading-relaxed">
                  {exp.location}{exp.workType ? ` | ${exp.workType}` : ''}
                </div>
              </div>
              <div>
                <div className="text-[19px] font-bold tracking-tight text-white">{exp.role}</div>
                <div className="text-gray-400 text-sm mt-0.5 font-mono">
                  {exp.company}{exp.duration ? ` | ${exp.duration}` : ''}
                </div>
                {exp.highlight && (
                  <div className="mt-3 p-3 bg-accent-green/5 border border-accent-green/20 rounded-lg">
                    <p className="text-xs font-mono text-accent-green mb-1 flex items-center gap-1.5"><i className="bi bi-star-fill text-[10px] leading-none" /> {exp.highlight.title}</p>
                    <p className="text-xs text-gray-400 leading-relaxed">{exp.highlight.detail}</p>
                  </div>
                )}
                <ul className="mt-3 text-gray-400 text-[14.5px] flex flex-col gap-1.5">
                  {exp.description.map((d, j) => (
                    <li key={j} className="pl-[18px] relative">
                      <i className="bi bi-caret-right-fill absolute left-0 top-[5px] text-accent-green text-[9px] leading-none" />{d}
                    </li>
                  ))}
                </ul>
                {exp.technologies && exp.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3.5">
                    {exp.technologies.map((t, k) => (
                      <span key={k} className="font-mono text-[10.5px] px-2 py-[3px] border border-surface-border rounded text-gray-400">{t}</span>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </motion.div>

        {active.data.length > PREVIEW && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="section-animate mt-6 w-full font-mono text-[12.5px] text-accent-cyan border border-dashed border-accent-cyan/35 rounded-lg py-3 hover:bg-accent-cyan/5 transition-colors"
          >
            {expanded ? '$ show_less()' : `$ show_more() // +${active.data.length - PREVIEW}`}
          </button>
        )}
      </div>
    </section>
  )
}
