import { useState, useRef, useEffect } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { usePortfolio } from '../lib/PortfolioContext'
import { yearsExp } from '../lib/experience'
import CountUp from './CountUp'
import { LinkedInCta, EmailCta } from './CtaButtons'

// The page renders at once (no preloader); the photo area shows the page color
// until the WebP has decoded, then fades in so it does not pop in half-drawn.
function HeroPhoto({ alt, className, eager }) {
  const reduce = useReducedMotion()
  const [loaded, setLoaded] = useState(false)
  const ref = useRef(null)
  // A cached image can finish before React attaches onLoad.
  useEffect(() => { if (ref.current?.complete && ref.current.naturalWidth) setLoaded(true) }, [])
  return (
    <motion.img
      ref={ref}
      src="/profile.webp"
      alt={alt}
      aria-hidden={alt ? undefined : 'true'}
      width={1200}
      height={1600}
      decoding="async"
      fetchpriority={eager ? 'high' : 'auto'}
      onLoad={() => setLoaded(true)}
      initial={false}
      animate={{ opacity: loaded ? 1 : 0 }}
      transition={{ duration: reduce ? 0 : 0.3, ease: 'easeOut' }}
      className={className}
      style={{ filter: 'contrast(1.14) saturate(1.12) brightness(1.04)' }}
    />
  )
}

function Kicker({ className }) {
  return (
    <div className={`items-center font-mono text-xs sm:text-sm ${className}`}>
      <span className="inline-flex items-center gap-2 text-accent-green">
        <span className="w-1.5 h-1.5 rounded-full bg-accent-green" />
        available for work
      </span>
    </div>
  )
}

export default function Hero() {
  const { personalInfo } = usePortfolio()
  // Depth while the hero scrolls away: the text trails the page and the photo
  // runs slightly ahead. The values go out as CSS variables so the classes can
  // limit them to lg and motion-safe: on phones the trailing text would run into
  // the scroll arrow and the chat pill.
  const section = useRef(null)
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end start'] })
  const textY = useTransform(scrollYProgress, [0, 1], ['0px', '90px'])
  const textOpacity = useTransform(scrollYProgress, [0.15, 0.9], [1, 0])
  const photoY = useTransform(scrollYProgress, [0, 1], ['0px', '-90px'])
  // Gone after the first few pixels, before the trailing buttons can reach it.
  const arrowOpacity = useTransform(scrollYProgress, [0, 0.05], [1, 0])
  return (
    <motion.section
      ref={section}
      id="home"
      style={{ '--hero-text-y': textY, '--hero-text-opacity': textOpacity, '--hero-photo-y': photoY, '--hero-arrow-opacity': arrowOpacity }}
      className="relative grid lg:grid-cols-[1.25fr_.75fr] items-center gap-5 min-h-screen px-6 sm:px-10 lg:px-16 max-w-[1200px] mx-auto pt-24 pb-20 lg:pb-14"
    >
      {/* Kicker below lg: the photo is the full-bleed backdrop there and the
          centred name block puts this line across the face, so it sits in the
          clear strip between the navbar and the top of the head instead. Only
          one of the two kickers is displayed at a time. */}
      <Kicker className="flex lg:hidden absolute z-20 top-20 left-6 sm:left-10" />

      {/* Left: editorial name block. Below lg it sits at the bottom of the screen
          so the name stays off the face in the backdrop photo; pb-20 keeps the
          buttons clear of the scroll arrow and the chat pill. */}
      <div className="relative z-20 self-end lg:self-center lg:motion-safe:[transform:translateY(var(--hero-text-y))] lg:motion-safe:opacity-[var(--hero-text-opacity)]">
        <Kicker className="hidden lg:flex mb-8" />

        {/* Giant name */}
        <h1
          className="hero-name font-black tracking-[-0.045em]"
          style={{ lineHeight: 0.9, fontSize: 'clamp(62px,12vw,150px)' }}
        >
          {personalInfo.name.split(' ')[0]}
          <span className="hero-lastname block" style={{ paddingBottom: '.08em' }}>
            {personalInfo.name.split(' ')[1]}.
          </span>
        </h1>

        {/* Signature: role + meta */}
        <div className="mt-5 lg:mt-10 border-t border-surface-border pt-5 lg:pt-6 max-w-[52ch]">
          <p className="font-mono text-sm sm:text-base text-gray-400">
            <span className="text-accent-green">$</span>{' '}
            <b className="text-white font-semibold">Data Engineer &amp; Business Intelligence.</b>{' '}
            Building scalable pipelines, automating ETL, and the dashboards teams decide on.
          </p>
          <p className="font-mono text-xs text-gray-600 mt-3 tabular-nums"><CountUp value={yearsExp()} suffix="+" /> yrs | Jakarta</p>

          {/* CTA row: the two human channels (CV lives in the navbar get_cv). */}
          <div className="flex flex-wrap gap-3 mt-7">
            <LinkedInCta href={personalInfo.linkedin} />
            <EmailCta email={personalInfo.email} />
          </div>
        </div>
      </div>

      {/* Right: photo with fades */}
      <div className="hero-photo-col relative z-10 self-stretch overflow-hidden h-[82vh] hidden lg:block motion-safe:[transform:translateY(var(--hero-photo-y))]">
        <HeroPhoto
          alt={personalInfo.name}
          eager
          className="absolute inset-0 w-full h-full object-cover object-[center_12%]"
        />
        <div className="hero-fade-side absolute inset-0" />
        <div className="hero-fade-bottom absolute left-0 right-0 bottom-0 h-[28%]" />
      </div>

      {/* Mobile photo backdrop. Stops at 80% of the height, which keeps the face in
          the top third, above the name; the mask hides the cut edge. */}
      <div className="absolute inset-x-0 top-0 h-4/5 z-0 lg:hidden opacity-[0.22] overflow-hidden [mask-image:linear-gradient(to_bottom,black_65%,transparent)]">
        <HeroPhoto
          alt=""
          className="w-full h-full object-cover object-[center_12%]"
        />
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-6 lg:left-16 z-20 lg:motion-safe:opacity-[var(--hero-arrow-opacity)]">
        <i className="bi bi-arrow-down text-sm text-gray-600 leading-none" />
      </div>
    </motion.section>
  )
}
