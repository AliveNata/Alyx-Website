import { useState, useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { usePortfolio } from '../lib/PortfolioContext'
import TypeHeading from './TypeHeading'

const gridItem = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
}

// simple-icons ships ~3000 icons and the icon key is admin-editable (si:<key>), so the
// namespace import cannot be tree-shaken. Load it async on first si: icon to keep it out
// of the main chunk. The promise is cached, so only the first si: icon waits.
let siModPromise
const loadSimpleIcons = () => (siModPromise ||= import('simple-icons'))

// Async wrapper for the si: branch: renders a neutral size-matched placeholder until the
// module resolves, then the SVG exactly as the sync path did (PK-9: si.path is still a
// library constant, just loaded async).
function SiIcon({ iconKey, colorOverride, size }) {
  const [mod, setMod] = useState(null)

  useEffect(() => {
    let alive = true
    loadSimpleIcons().then((m) => { if (alive) setMod(m) })
    return () => { alive = false }
  }, [])

  // Same lookup as the old `import * as simpleIcons` namespace: mod is the resolved namespace object.
  const si = mod && mod[iconKey]
  if (si) {
    const fill = colorOverride || `#${si.hex}`
    return <svg role="img" viewBox="0 0 24 24" width={size} height={size} fill={fill} className="shrink-0" dangerouslySetInnerHTML={{ __html: si.path }} />
  }
  // Not loaded yet, or key not found once loaded: neutral placeholder that holds layout.
  return mod ? null : <span className="shrink-0 inline-block" style={{ width: size, height: size }} />
}

export function SkillIcon({ icon, name, size = 20 }) {
  if (!icon) return null
  if (icon.startsWith('devicon-')) {
    return <i className={`${icon} leading-none shrink-0`} style={{ fontSize: size }} />
  }
  if (icon.startsWith('si:')) {
    const [, key, colorOverride] = icon.split(':')
    return <SiIcon iconKey={key} colorOverride={colorOverride} size={size} />
  }
  if (icon.startsWith('bi:')) {
    const [, biName, color] = icon.split(':')
    return <i className={`bi bi-${biName} leading-none shrink-0`} style={{ color, fontSize: size }} />
  }
  // Image path or URL: local /icons/*, uploaded /uploads/*, full http(s) URL, or any image file.
  if (/^(https?:\/\/|\/)/.test(icon) || /\.(svg|png|jpe?g|gif|webp)$/i.test(icon)) {
    return <img src={icon} alt={name} width={size} height={size} className="shrink-0 object-contain" style={{ width: size, height: size }} />
  }
  return <span className="shrink-0" style={{ fontSize: size * 0.9 }}>{icon}</span>
}

// Honest qualitative tier instead of a fake percentage
const tierOf = (lvl) =>
  lvl >= 85 ? { label: 'core', cls: 'text-accent-green', dot: 'bg-accent-green' }
  : lvl >= 78 ? { label: 'proficient', cls: 'text-accent-cyan', dot: 'bg-accent-cyan' }
  : { label: 'familiar', cls: 'text-gray-500', dot: 'bg-gray-600' }

const featCopy = {
  'Data Engineering': 'the backbone of every pipeline, transform, and automation I ship.',
  'BI & Visualization': 'dashboards regional teams open every morning to make the call.',
  'Web Development': 'full-stack builds, React front, Node back, shipped to real clients.',
  'DevOps & Tools': 'the daily driver for exploration, modeling, and analysis.',
}

export default function Skills() {
  const { skills } = usePortfolio()
  const reduce = useReducedMotion()
  const categories = Object.keys(skills)
  const [activeCategory, setActiveCategory] = useState(categories[0])

  const items = [...skills[activeCategory]].sort((a, b) => b.level - a.level)
  const top = items[0]
  const topTier = tierOf(top.level)

  return (
    <section id="skills" className="py-24 sm:py-28 border-t border-surface-border">
      <div className="max-w-[1160px] mx-auto px-6 sm:px-10 lg:px-16">
        {/* Header */}
        <div className="section-animate grid grid-cols-[auto_1fr] gap-6 items-baseline mb-5">
          <span className="font-mono text-[13px] text-accent-cyan pt-2">02</span>
          <TypeHeading text="Stack" className="font-extrabold tracking-[-0.03em] text-white leading-tight" style={{ fontSize: 'clamp(28px,4.2vw,50px)' }} />
        </div>
        <p className="section-animate font-mono text-[12.5px] text-gray-600 ml-[39px] mb-11">// the tools I actually reach for - switch category</p>

        {/* Tabs */}
        <div className="section-animate flex flex-wrap gap-1 mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`font-mono text-xs px-3.5 py-2 rounded-lg border transition-colors ${
                activeCategory === cat
                  ? 'text-accent-cyan border-accent-cyan/40 bg-accent-cyan/10'
                  : 'text-gray-400 border-surface-border hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Featured + logo grid */}
        <div className="grid lg:grid-cols-[1fr_1.7fr] gap-8 lg:gap-16 items-start">
          <div className="section-animate border border-surface-border rounded-[3px] p-6 bg-surface-card">
            <div className="w-[52px] h-[52px] mb-4 flex items-center"><SkillIcon icon={top.icon} name={top.name} size={48} /></div>
            <div className="font-mono text-[11px] text-accent-cyan tracking-widest">most_used</div>
            <div className="font-black tracking-[-0.03em] mt-1.5 text-white leading-none" style={{ fontSize: 'clamp(30px,4vw,44px)' }}>{top.name}</div>
            <div className={`inline-flex items-center gap-1.5 mt-3 font-mono text-[11px] ${topTier.cls}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${topTier.dot}`} />{topTier.label}
            </div>
            <p className="text-gray-400 text-sm mt-4">{featCopy[activeCategory]}</p>
          </div>

          <motion.div
            key={activeCategory}
            className="grid gap-2.5"
            style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(84px,1fr))' }}
            initial={reduce ? false : 'hidden'}
            whileInView={reduce ? undefined : 'show'}
            viewport={{ once: true, margin: '-40px' }}
            variants={reduce ? undefined : { show: { transition: { staggerChildren: 0.03 } } }}
          >
            {items.map((s) => {
              const t = tierOf(s.level)
              return (
                <motion.div
                  key={s.name}
                  variants={reduce ? undefined : gridItem}
                  title={t.label}
                  className="border border-surface-border rounded-[9px] p-3 flex flex-col items-center gap-1.5 bg-surface-card hover:-translate-y-0.5 hover:border-accent-cyan/30 transition-[transform,border-color]"
                >
                  <div className="h-7 flex items-center"><SkillIcon icon={s.icon} name={s.name} size={27} /></div>
                  <span className="text-[11px] font-semibold text-center text-white leading-tight">{s.name}</span>
                  <span className={`w-1.5 h-1.5 rounded-full ${t.dot}`} />
                </motion.div>
              )
            })}
          </motion.div>
        </div>

        {/* Tier legend */}
        <div className="section-animate flex flex-wrap gap-4 mt-8 font-mono text-[11px] text-gray-500">
          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-accent-green" /> core</span>
          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-accent-cyan" /> proficient</span>
          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-gray-600" /> familiar</span>
        </div>
      </div>
    </section>
  )
}
