import { forwardRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { usePortfolio } from '../lib/PortfolioContext'
import { useSociabuzzUrl } from '../lib/publicChatbotSettings'
import { TEXT_LINK, TEXT_LINK_CURRENT } from '../lib/uiClasses'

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

// One group per row: the label on the left, its links running sideways and
// wrapping on narrow screens. Links keep min-h-11 from TEXT_LINK, so each row
// is still a full tap target tall.
function Row({ title, children }) {
  return (
    <div className="grid grid-cols-[7rem_1fr] sm:grid-cols-[9rem_1fr] items-baseline gap-x-4">
      <h2 className="font-mono text-xs text-gray-500">{title}</h2>
      <ul className="flex flex-wrap gap-x-6">{children}</ul>
    </div>
  )
}

const SITEMAP = [
  { label: 'Home', to: '/' },
  { label: 'About', to: { pathname: '/', hash: '#about' } },
  { label: 'Stack', to: { pathname: '/', hash: '#skills' } },
  { label: 'Experience', to: { pathname: '/', hash: '#experience' } },
  { label: 'Projects', to: { pathname: '/', hash: '#projects' } },
  { label: 'Recognition', to: { pathname: '/', hash: '#recognition' } },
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
  const email = personalInfo.email?.trim() || ''

  return (
    <footer ref={ref} className="border-t border-surface-border">
      {/* Same container as the home sections so the left edges line up.
          Bottom padding sets where the fixed chat pill (bottom-6, 44px tall)
          lands at the end of the page. On phones the copyright line is too
          wide to share a row with it, so pb-24 leaves a clear band under the
          copyright. From sm up, pb-10 puts the copyright line level with the
          middle of the pill, beside it instead of above an empty band. */}
      <div className="max-w-[1160px] mx-auto px-6 sm:px-10 lg:px-16 pt-12 pb-24 sm:pb-10">
        <nav aria-label="Footer" className="flex flex-col gap-y-1">
          <Row title="Products">
            <li><ExtLink href="https://scraper.alyxlabs.tech">Scraper</ExtLink></li>
            {/* Still in alpha testing: said in plain text beside the link, so
                visitors expect rough edges. Inside the link so screen readers
                hear it with the name. */}
            <li>
              <ExtLink href="https://scratchpad.alyxlabs.tech/">
                Scratchpad{' '}
                <span className="font-mono text-xs text-gray-500">alpha</span>
              </ExtLink>
            </li>
          </Row>

          {sociabuzzUrl && (
            <Row title="Support me">
              <li><ExtLink href={sociabuzzUrl}>SociaBuzz</ExtLink></li>
            </Row>
          )}

          {(email || linkedin) && (
            <Row title="Contact">
              {email && <li><a href={`mailto:${email}`} className={TEXT_LINK + ' break-words'}>Email</a></li>}
              {linkedin && <li><ExtLink href={linkedin}>LinkedIn</ExtLink></li>}
            </Row>
          )}

          <Row title="Sitemap">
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
          </Row>
        </nav>

        <div className="mt-8 pt-6 border-t border-surface-border">
          <p className="font-mono text-xs text-gray-500">
            &copy; {new Date().getFullYear()} {personalInfo.name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
})

export default Footer
