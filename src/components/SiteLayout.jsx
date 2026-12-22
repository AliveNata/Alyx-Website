import { useState, useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import ChatBot from './ChatBot'
import ScrollProgress from './ScrollProgress'
import { scrollPageTo } from '../lib/scrollBehavior'
import { useSmoothScroll } from '../lib/useSmoothScroll'

// Shell for every public page (home, /blog, /blog/:slug). Navbar, footer and the
// chat live here so an open conversation survives moving between pages.
export default function SiteLayout() {
  const { pathname, hash } = useLocation()
  const [showChat, setShowChat] = useState(false)
  const [footerVisible, setFooterVisible] = useState(false)
  // track previous footerVisible to trigger glitter only on change
  const prevFooterVisible = useRef(false)
  const [closeBtnKey, setCloseBtnKey] = useState(0)
  const footerRef = useRef(null)
  const pillRef = useRef(null)
  const lastPath = useRef(pathname)
  useSmoothScroll()

  // A new page starts at the top. Links with a hash (/#about) are left to the
  // home page, which scrolls to the section itself.
  useEffect(() => {
    // Compared with the last path rather than a "first run" flag so StrictMode's
    // double effect run in dev does not scroll on mount.
    if (lastPath.current === pathname) return
    lastPath.current = pathname
    if (!hash) scrollPageTo(0, { instant: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  useEffect(() => {
    const footer = footerRef.current
    if (!footer) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        const nowVisible = entry.isIntersecting
        if (nowVisible !== prevFooterVisible.current) {
          prevFooterVisible.current = nowVisible
          setFooterVisible(nowVisible)
          // bump key to retrigger glitter-in animation
          setCloseBtnKey(k => k + 1)
        }
      },
      { threshold: 0 }
    )
    observer.observe(footer)
    return () => observer.disconnect()
  }, [])

  // When chat opens/closes, also retrigger glitter
  const handleToggleChat = () => {
    setShowChat(v => !v)
    setCloseBtnKey(k => k + 1)
  }

  // pill shows: always "Ask Alyx AI" OR "Close" (only when chat open + NOT at footer)
  const showClosePill = showChat && !footerVisible

  return (
    <div className="min-h-screen bg-primary relative">
      <ScrollProgress />
      <Navbar />
      <Outlet />
      <Footer ref={footerRef} />

      {/* Chat pill. Stays at bottom-6 on every page and never moves: at the
          end of a page it lands beside the footer's copyright line (sm and up)
          or in the clear band under it (phones), so it covers no footer link
          and never leaves a phone screen.
          With the chat open at the footer it is not rendered at all, since the
          X sits in the chat header, so no empty button is left in the tab order.
          The visible text names it; aria-expanded reports the chat state. */}
      {(showClosePill || !showChat) && (
        <button
          ref={pillRef}
          onClick={handleToggleChat}
          aria-expanded={showChat}
          className="fixed right-6 bottom-6 z-50 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
        >
          {showClosePill ? (
            <div key={`close-${closeBtnKey}`} className="glitter-in relative min-h-11 rounded-full border border-surface-border bg-surface-card px-4 flex items-center gap-1.5 hover:bg-surface-dark transition-colors duration-200">
              <i className="bi bi-x-lg text-xs text-gray-300 leading-none" aria-hidden="true" />
              <span className="text-xs font-mono font-medium text-gray-300">Close</span>
            </div>
          ) : (
            <div className="relative min-h-11 rounded-full border border-accent-cyan/40 bg-accent-cyan/10 px-4 flex items-center gap-1.5 hover:bg-accent-cyan/15 transition-colors duration-200">
              <i className="bi bi-chat-dots-fill text-xs text-accent-cyan leading-none" aria-hidden="true" />
              <span className="text-xs font-mono font-medium text-accent-cyan">Ask Alyx AI</span>
            </div>
          )}
        </button>
      )}

      {showChat && (
        <ChatBot
          onClose={() => {
            setShowChat(false)
            setCloseBtnKey(k => k + 1)
            // Give focus back to the pill that opened the chat.
            requestAnimationFrame(() => pillRef.current?.focus())
          }}
          showHeaderClose={footerVisible}
        />
      )}
    </div>
  )
}
