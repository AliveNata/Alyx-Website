import { usePortfolio } from '../lib/PortfolioContext'
import { yearsExp } from '../lib/experience'
import CountUp from './CountUp'

export default function Hero() {
  const { personalInfo } = usePortfolio()
  return (
    <section
      id="home"
      className="relative grid lg:grid-cols-[1.25fr_.75fr] items-center gap-5 min-h-screen px-6 sm:px-10 lg:px-16 max-w-[1200px] mx-auto pt-24 pb-14"
    >
      {/* Left: editorial name block */}
      <div className="relative z-20">
        {/* Kicker */}
        <div className="flex items-center gap-3 font-mono text-xs sm:text-[13px] text-gray-400 mb-8">
          <span className="inline-flex items-center gap-2 text-accent-green">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-green" />
            available for work
          </span>
          <span className="flex-1 max-w-[150px] h-px bg-surface-border" />
        </div>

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
        <div className="mt-10 border-t border-surface-border pt-6 max-w-[52ch]">
          <p className="font-mono text-[13px] sm:text-[15.5px] text-gray-400">
            <span className="text-accent-green">$</span>{' '}
            <b className="text-white font-semibold">Data Engineer &amp; Business Intelligence.</b>{' '}
            Building scalable pipelines, automating ETL, and the dashboards teams decide on.
          </p>
          <p className="font-mono text-xs text-gray-600 mt-3 tabular-nums"><CountUp value={yearsExp()} suffix="+" /> yrs | Jakarta</p>

          {/* CTA row: the two human channels (CV lives in the navbar get_cv).
              LinkedIn is the primary recruiter channel, so it gets the one solid
              cyan button; email is the lower-commitment fallback as an outline.
              Each button draws at 40px; the before: layer extends the tap area
              2px above and below to 44px without making the button heavier. */}
          <div className="flex flex-wrap gap-3 mt-7">
            <a
              href={personalInfo.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="relative before:absolute before:inset-x-0 before:-inset-y-0.5 inline-flex items-center px-5 py-2.5 text-sm font-mono font-semibold rounded-lg bg-accent-cyan text-primary hover:bg-accent-cyan/90 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50 focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
            >
              Connect on LinkedIn
            </a>
            <a
              href={`mailto:${personalInfo.email}`}
              className="relative before:absolute before:inset-x-0 before:-inset-y-0.5 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-mono font-semibold rounded-lg border border-accent-cyan/40 text-accent-cyan hover:bg-accent-cyan/10 hover:border-accent-cyan transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50"
            >
              <i className="bi bi-envelope text-xs leading-none" />
              Email me
            </a>
          </div>
        </div>
      </div>

      {/* Right: photo with fades */}
      <div className="hero-photo-col relative z-10 self-stretch overflow-hidden h-[82vh] hidden lg:block">
        <img
          src="/profile.jpg"
          alt={personalInfo.name}
          className="absolute inset-0 w-full h-full object-cover object-[center_12%]"
          style={{ filter: 'contrast(1.14) saturate(1.12) brightness(1.04)' }}
        />
        <div className="hero-fade-side absolute inset-0" />
        <div className="hero-fade-bottom absolute left-0 right-0 bottom-0 h-[28%]" />
      </div>

      {/* Mobile photo backdrop */}
      <div className="absolute inset-0 z-0 lg:hidden opacity-[0.22] overflow-hidden">
        <img
          src="/profile.jpg"
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover object-[center_12%]"
          style={{ filter: 'contrast(1.14) saturate(1.12) brightness(1.04)' }}
        />
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-6 lg:left-16 z-20">
        <i className="bi bi-arrow-down text-sm text-gray-600 leading-none" />
      </div>
    </section>
  )
}
