import { forwardRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { usePortfolio } from '../lib/PortfolioContext'
import { useSociabuzzUrl } from '../lib/publicChatbotSettings'
import { FOCUS, TEXT_LINK, TEXT_LINK_CURRENT } from '../lib/uiClasses'

// Verbatim from the hero signature (Hero.jsx). If the hero line changes, change
// this one with it.
const HERO_LINE = 'Building scalable pipelines, automating ETL, and the dashboards teams decide on.'

const ICON_BTN =
  'inline-flex items-center justify-center w-11 h-11 rounded-lg border border-surface-border text-gray-400 hover:text-accent-cyan hover:border-accent-cyan transition-colors ' + FOCUS

// Literal class names so Tailwind keeps all three in the build.
const MD_COLS = { 2: 'md:grid-cols-2', 3: 'md:grid-cols-3', 4: 'md:grid-cols-4' }

// The glyph says "leaves this site", the one job a direction mark earns here.
function ExtMark() {
  return (
    <>
      <i className="bi bi-arrow-up-right text-[10px] leading-none" aria-hidden="true" />
      <span className="sr-only">(opens in a new tab)</span>
    </>
  )
}

function ExtLink({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={TEXT_LINK + ' break-words'}>
      {children}
      <ExtMark />
    </a>
  )
}

function Column({ title, children }) {
  return (
    <div className="min-w-0">
      <h2 className="font-mono text-xs text-gray-500 mb-2">{title}</h2>
      <ul>{children}</ul>
    </div>
  )
}

const SITEMAP = [
  { label: 'Home', to: '/' },
  { label: 'About', to: { pathname: '/', hash: '#about' } },
  { label: 'Experience', to: { pathname: '/', hash: '#experience' } },
  { label: 'Projects', to: { pathname: '/', hash: '#projects' } },
  { label: 'Recommendations', to: { pathname: '/', hash: '#recommendations' } },
]

// forwardRef: SiteLayout watches the footer to swap the chat pill for the
// header close button while the footer is on screen.
const Footer = forwardRef(function Footer(_props, ref) {
  const { personalInfo } = usePortfolio()
  const sociabuzzUrl = useSociabuzzUrl()
  const { pathname } = useLocation()
  const onBlog = pathname === '/blog' || pathname.startsWith('/blog/')

  const linkedin = personalInfo.linkedin?.trim() || ''
  const github = personalInfo.github?.trim() || ''
  const email = personalInfo.email?.trim() || ''
  const showContact = !!(email || linkedin)
  const columnCount = 2 + (sociabuzzUrl ? 1 : 0) + (showContact ? 1 : 0)

  return (
    <footer ref={ref} className="border-t border-surface-border">
      {/* Same container as the home sections so the left edges line up. pb-24
          leaves a clear band under the copyright where the fixed chat pill
          rests at the end of the page. */}
      <div className="max-w-[1160px] mx-auto px-6 sm:px-10 lg:px-16 pt-16 pb-24">
        <div className="lg:flex lg:gap-16">
          <div className="lg:w-[320px] lg:shrink-0">
            <p className="text-lg font-semibold tracking-tight text-white">Alief</p>
            <p className="mt-3 max-w-[40ch] font-mono text-sm leading-relaxed text-gray-400">
              <span className="text-accent-green" aria-hidden="true">$</span> {HERO_LINE}
            </p>
            {(linkedin || github) && (
              <div className="mt-4 flex gap-2">
                {linkedin && (
                  <a href={linkedin} target="_blank" rel="noopener noreferrer" className={ICON_BTN} aria-label="Alief on LinkedIn (opens in a new tab)">
                    <i className="bi bi-linkedin text-base leading-none" aria-hidden="true" />
                  </a>
                )}
                {github && (
                  <a href={github} target="_blank" rel="noopener noreferrer" className={ICON_BTN} aria-label="Alief on GitHub (opens in a new tab)">
                    <i className="bi bi-github text-base leading-none" aria-hidden="true" />
                  </a>
                )}
              </div>
            )}
          </div>

          <nav aria-label="Footer" className={`mt-10 lg:mt-0 lg:flex-1 grid grid-cols-2 gap-x-6 gap-y-8 md:gap-x-8 ${MD_COLS[columnCount]}`}>
            <Column title="Products">
              <li><ExtLink href="https://scraper.alyxlabs.tech">Scraper</ExtLink></li>
              <li><ExtLink href="https://scratchpad.alyxlabs.tech/">Scratchpad</ExtLink></li>
            </Column>

            {sociabuzzUrl && (
              <Column title="Support me">
                <li><ExtLink href={sociabuzzUrl}>SociaBuzz</ExtLink></li>
              </Column>
            )}

            {showContact && (
              <Column title="Contact">
                {email && <li><a href={`mailto:${email}`} className={TEXT_LINK + ' break-words'}>Email</a></li>}
                {linkedin && <li><ExtLink href={linkedin}>LinkedIn</ExtLink></li>}
              </Column>
            )}

            <Column title="Sitemap">
              {SITEMAP.map((item) => (
                <li key={item.label}><Link to={item.to} className={TEXT_LINK}>{item.label}</Link></li>
              ))}
              <li>
                <Link to="/blog" aria-current={onBlog ? 'page' : undefined} className={onBlog ? TEXT_LINK_CURRENT : TEXT_LINK}>
                  Blog
                </Link>
              </li>
              {/* A full page load so the server route answers, not the SPA. */}
              <li><a href="/sitemap.xml" className={TEXT_LINK}>sitemap.xml</a></li>
            </Column>
          </nav>
        </div>

        <div className="mt-12 pt-6 border-t border-surface-border">
          <p className="font-mono text-xs text-gray-500">
            &copy; {new Date().getFullYear()} {personalInfo.name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
})

export default Footer
