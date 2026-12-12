import { useState, useEffect, useRef } from 'react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Skills from './components/Skills'
import Projects from './components/Projects'
import Experience from './components/Experience'
import Recognition from './components/Recognition'
import Recommendations from './components/Recommendations'
import Contact from './components/Contact'
import ChatBot from './components/ChatBot'
import Footer from './components/Footer'

function App() {
  const [showChat, setShowChat] = useState(false)
  const [footerVisible, setFooterVisible] = useState(false)
  const [footerHeight, setFooterHeight] = useState(80)
  // track previous footerVisible to trigger glitter only on change
  const prevFooterVisible = useRef(false)
  const [closeBtnKey, setCloseBtnKey] = useState(0)
  const footerRef = useRef(null)
  const pillRef = useRef(null)

  useEffect(() => {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('visible')
        })
      },
      { threshold: 0.1 }
    )
    document.querySelectorAll('.section-animate').forEach((el) => {
      sectionObserver.observe(el)
    })
    return () => sectionObserver.disconnect()
  }, [])

  // A shared link like /#projects: the browser tries the jump before React has
  // rendered the sections, finds nothing and stays at the top. Jump once the
  // page exists, instantly, the same place a nav click would land.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (!id) return
    const raf = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' })
    })
    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    const footer = document.querySelector('footer')
    if (!footer) return
    setFooterHeight(footer.offsetHeight + 16)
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
    <>
    <div className="min-h-screen bg-primary relative">

      <Navbar />
      <Hero />
      <About />
      <Skills />
      <Experience />
      <Projects />
      <Recognition />
      <Recommendations />
      <Contact />
      <Footer />

      {/* Chat pill. Pinned at bottom-6 and lifted with a transform over the
          footer (a transform animates smoothly; `bottom` would relayout). With
          the chat open at the footer it is not rendered at all, since the X
          sits in the chat header, so no empty button is left in the tab order.
          The visible text names it; aria-expanded reports the chat state. */}
      {(showClosePill || !showChat) && (
        <button
          ref={pillRef}
          onClick={handleToggleChat}
          aria-expanded={showChat}
          className="fixed right-6 bottom-6 z-50 rounded-full transition-transform duration-200 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
          style={{ transform: footerVisible ? `translateY(-${Math.max(0, footerHeight - 24)}px)` : 'none' }}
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
    </>
  )
}

export default App
