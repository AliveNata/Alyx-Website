import { useState, useEffect, useRef } from 'react'
import { API_BASE } from '../lib/apiBase'
import { fetchCvSettings, viewCv, downloadCv, logCv, STATIC_CV_URL } from '../lib/cv'
import GatedCvViewer from './GatedCvViewer'

// Five anchors only. Home is the "Alief" wordmark on the left; skills and
// recognition sit between linked sections, so scrolling still passes them.
const navLinks = [
  { name: 'about', href: '#about' },
  { name: 'experience', href: '#experience' },
  { name: 'projects', href: '#projects' },
  { name: 'recommendations', href: '#recommendations' },
  { name: 'contact', href: '#contact' },
]


const THEMES = ['code', 'dark', 'light']
const THEME_ICONS = {
  code: <i className="bi bi-code-slash text-sm leading-none" />,
  dark: <i className="bi bi-moon-fill text-sm leading-none" />,
  light: <i className="bi bi-sun-fill text-sm leading-none" />,
}

// Existing Telegram ping on download (kept for no regression). The hashed
// view/download log (PK-18) is separate and fired via logCv.
const notifyDownload = () => {
  fetch(`${API_BASE}/api/cv-notify`, { method: 'POST' }).catch(() => {})
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('')
  const [theme, setTheme] = useState(() => localStorage.getItem('alivyx-theme') || 'code')
  // Managed CV (PK-18 + PK-25). Starts on the static fallback so get_cv works
  // before the settings load resolves (or if it fails). When a gated CV exists
  // (previewUrl set) the $ get_cv button opens the page-1 viewer; otherwise it
  // falls back to the PK-18 popover (view in a tab + direct download).
  const [cv, setCv] = useState({ cvUrl: STATIC_CV_URL, previewUrl: '', pages: 0, leadCapture: false })
  const [cvMenuOpen, setCvMenuOpen] = useState(false)
  const [cvViewerOpen, setCvViewerOpen] = useState(false)
  const cvMenuRef = useRef(null)
  const gated = !!cv.previewUrl

  useEffect(() => { fetchCvSettings().then(setCv) }, [])

  // Close the desktop CV popover on an outside click or Escape.
  useEffect(() => {
    if (!cvMenuOpen) return
    const onDown = (e) => { if (cvMenuRef.current && !cvMenuRef.current.contains(e.target)) setCvMenuOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') setCvMenuOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [cvMenuOpen])

  // Fallback (un-migrated CV): view opens the managed/static PDF in a tab, download
  // forces a save. Both still log a hashed signal (PK-18).
  const handleViewCv = () => { logCv('view'); viewCv(cv.cvUrl); setCvMenuOpen(false); setMobileOpen(false) }
  const handleDownloadCv = () => { logCv('download'); downloadCv(cv.cvUrl); notifyDownload(); setCvMenuOpen(false); setMobileOpen(false) }
  // Gated path (PK-25): open the page-1 viewer instead of handing over the PDF.
  const openCvViewer = () => { setCvViewerOpen(true); setCvMenuOpen(false); setMobileOpen(false) }

  useEffect(() => {
    document.body.classList.remove('theme-code', 'theme-dark', 'theme-light')
    document.body.classList.add(`theme-${theme}`)
    localStorage.setItem('alivyx-theme', theme)
  }, [theme])

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)

      // Back above About (the hero), no link is active.
      const sections = navLinks.map(l => l.href.slice(1))
      let current = ''
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i])
        if (el && el.getBoundingClientRect().top <= 100) { current = sections[i]; break }
      }
      setActiveSection(current)
    }
    // Run once on mount so a deep link like /#projects lights its link
    // before the first scroll.
    handleScroll()
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <nav className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${
      scrolled ? 'bg-primary/95 backdrop-blur-md shadow-lg shadow-black/30' : 'bg-primary/80 backdrop-blur-sm'
    }`}>
      {/* Tab strip */}
      <div className="bg-primary/95 border-b border-surface-border">
        <div className="max-w-7xl mx-auto px-2 sm:px-4">
          <div className="flex items-center gap-2">
            {/* Wordmark: the way back to the top, and the name the bar was
                missing on the left. It also pushes everything else right. */}
            <a
              href="#home"
              className="mr-auto inline-flex items-center min-h-11 px-2 text-sm font-semibold tracking-tight text-white hover:text-accent-cyan transition-colors rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50"
            >
              Alief
            </a>

            {/* Desktop links from lg (1024px). Plain text: the active one is
                cyan with a 2px rule on the strip's bottom edge, no boxes. */}
            <div className="hidden lg:flex items-stretch self-stretch">
              {navLinks.map((link) => {
                const isActive = activeSection === link.href.slice(1)
                return (
                  <a
                    key={link.name}
                    href={link.href}
                    aria-current={isActive ? 'true' : undefined}
                    className={`flex items-center px-3 text-xs font-mono whitespace-nowrap transition-colors border-b-2 -mb-px focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-cyan/50 ${
                      isActive
                        ? 'text-accent-cyan border-accent-cyan'
                        : 'text-gray-400 hover:text-gray-200 border-transparent'
                    }`}
                  >
                    {link.name}
                  </a>
                )
              })}
            </div>

            {/* Separates the in-page scroll anchors from the off-page controls.
                It also reserves the spot for the /blog route link: the tabs now
                sit at px-2 so, once a /blog page exists, the Blog link below fits
                from 1024px up without wrapping the strip. */}
            <div className="hidden lg:block w-px h-4 bg-surface-border mx-1.5 shrink-0" />

            {/* BLOG ROUTE LINK - enable when the /blog page ships (one block).
                A link to a route that does not exist yet is dead navigation
                (antislop R-24), so it stays commented until the page is built.
                It is a router Link, not an href="#" anchor, and carries no
                bottom-tab border so it reads as a route, not a scroll tab. The
                trailing arrow-up-right signals "leaves this page" (the one place
                a direction glyph earns its keep). Give it text-accent-cyan when
                the route is active, text-gray-400 at rest.
                When enabling, add import { Link } from 'react-router-dom' at
                the top of this file; it is left out until then so no import
                sits unused.
            <Link
              to="/blog"
              className="hidden lg:flex items-center gap-1 px-2 py-1.5 text-xs font-mono text-gray-400 hover:text-accent-cyan transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50"
            >
              blog
              <i className="bi bi-arrow-up-right text-[11px] leading-none" />
            </Link>
            */}

            {/* Theme toggle */}
            <button
              onClick={() => setTheme(THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length])}
              title={`Theme: ${theme}`}
              aria-label={`Theme: ${theme}. Switch theme`}
              className="inline-flex items-center justify-center w-11 h-11 rounded text-gray-500 hover:text-accent-cyan transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50"
            >
              {THEME_ICONS[theme]}
            </button>

            {/* get_cv - desktop only. Gated (PK-25): the button opens the page-1
                viewer. Fallback (PK-18): a popover with view-in-a-tab + download. */}
            <div ref={cvMenuRef} className="hidden lg:block relative shrink-0">
              <button
                onClick={() => (gated ? openCvViewer() : setCvMenuOpen((o) => !o))}
                aria-haspopup={gated ? undefined : 'true'}
                aria-expanded={gated ? undefined : cvMenuOpen}
                className="px-3 py-1.5 text-xs font-mono font-medium rounded bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/30 hover:bg-accent-cyan/20 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50"
              >
                $ get_cv
              </button>
              {!gated && cvMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-40 rounded-md border border-surface-border bg-surface-dark shadow-lg shadow-black/40 py-1 z-50">
                  <button
                    onClick={handleViewCv}
                    className="flex items-center gap-2 w-full px-3 py-2 text-xs font-mono text-gray-300 hover:text-accent-cyan hover:bg-white/5 transition-colors focus:outline-none focus-visible:bg-white/5"
                  >
                    <i className="bi bi-eye text-sm leading-none" /> View CV
                  </button>
                  <button
                    onClick={handleDownloadCv}
                    className="flex items-center gap-2 w-full px-3 py-2 text-xs font-mono text-gray-300 hover:text-accent-cyan hover:bg-white/5 transition-colors focus:outline-none focus-visible:bg-white/5"
                  >
                    <i className="bi bi-download text-sm leading-none" /> Download
                  </button>
                </div>
              )}
            </div>

            {/* Mobile menu */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded text-gray-400 hover:text-accent-cyan focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50"
            >
              <i className={`bi ${mobileOpen ? 'bi-x-lg' : 'bi-list'} text-xl leading-none`} />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden bg-surface-dark/95 backdrop-blur-lg border-b border-surface-border">
          {/* get_cv (PK-18 + PK-25). Gated: one button opens the page-1 viewer.
              Fallback: view-in-a-tab + direct download. */}
          <div className="px-3 pt-3 pb-2">
            <div className="flex items-center gap-1 px-2 pt-1 text-[11px] font-mono text-gray-500">$ get_cv</div>
            <div className="flex gap-2 mt-1.5">
              {gated ? (
                <button
                  onClick={openCvViewer}
                  className="flex items-center justify-center gap-2 flex-1 px-4 py-2.5 text-sm font-mono font-semibold rounded-lg bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/30 hover:bg-accent-cyan/20 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50"
                >
                  <i className="bi bi-eye text-xs leading-none" /> View CV
                </button>
              ) : (
                <>
                  <button
                    onClick={handleViewCv}
                    className="flex items-center justify-center gap-2 flex-1 px-4 py-2.5 text-sm font-mono font-semibold rounded-lg bg-accent-cyan/10 text-accent-cyan border border-accent-cyan/30 hover:bg-accent-cyan/20 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50"
                  >
                    <i className="bi bi-eye text-xs leading-none" /> View
                  </button>
                  <button
                    onClick={handleDownloadCv}
                    className="flex items-center justify-center gap-2 flex-1 px-4 py-2.5 text-sm font-mono font-semibold rounded-lg bg-accent-cyan text-primary hover:opacity-90 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50"
                  >
                    <i className="bi bi-download text-xs leading-none" /> Download
                  </button>
                </>
              )}
            </div>
          </div>
          <div className="mx-3 h-px bg-surface-border mb-1" />
          <div className="px-2 py-2 space-y-0.5">
            {navLinks.map((link) => {
              const isActive = activeSection === link.href.slice(1)
              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={isActive ? 'true' : undefined}
                  className={`flex items-center gap-2 min-h-11 px-3 text-sm font-mono rounded-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-cyan/50 ${
                    isActive
                      ? 'bg-accent-cyan/10 text-accent-cyan border-l-2 border-accent-cyan'
                      : 'text-gray-400 hover:text-accent-cyan border-l-2 border-transparent'
                  }`}
                >
                  <span>{link.name}</span>
                </a>
              )
            })}
            {/* BLOG ROUTE LINK (mobile) - enable alongside the desktop one when
                the /blog page ships. Same route glyph so it still reads as
                "leaves the page"; the stacked menu has no overflow risk. Needs
                the same react-router-dom Link import as the desktop block.
            <Link
              to="/blog"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 px-3 py-2 text-sm font-mono rounded-md text-gray-400 hover:text-accent-cyan border-l-2 border-transparent transition-colors"
            >
              <span>blog</span>
              <i className="bi bi-arrow-up-right text-[11px] leading-none" />
            </Link>
            */}
          </div>
        </div>
      )}

      {/* Gated page-1 CV viewer (PK-25). Mounted once; renders only when open. */}
      <GatedCvViewer
        open={cvViewerOpen}
        onClose={() => setCvViewerOpen(false)}
        previewUrl={cv.previewUrl}
        pages={cv.pages}
        leadCapture={cv.leadCapture}
      />
    </nav>
  )
}
