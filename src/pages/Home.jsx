import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import Hero from '../components/Hero'
import About from '../components/About'
import Skills from '../components/Skills'
import Projects from '../components/Projects'
import Experience from '../components/Experience'
import Recognition from '../components/Recognition'
import Recommendations from '../components/Recommendations'
import Contact from '../components/Contact'
import { useDocumentMeta } from '../lib/useDocumentMeta'
import { HOME_META } from '../lib/siteMeta'
import { scrollBehavior } from '../lib/scrollBehavior'

export default function Home() {
  const { hash, key } = useLocation()
  // The history entry Home mounted on. Compared instead of a "first run" flag
  // so StrictMode's double effect run in dev cannot flip it.
  const mountKey = useRef(key)
  useDocumentMeta(HOME_META)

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

  // A shared link like /#projects, or a /#about link clicked on /blog: the
  // browser tries the jump before React has rendered the sections, finds
  // nothing and stays at the top. Jump once the page exists, instantly, the
  // same place a nav click would land. Later router links to a section while
  // already on home (footer Sitemap) scroll smoothly like the navbar anchors;
  // a plain "/" link scrolls back to the top. Under reduced motion every one of
  // these lands instantly.
  useEffect(() => {
    const first = key === mountKey.current
    // A malformed hash like /#%E0 makes decodeURIComponent throw, and there is
    // no error boundary, so it would blank the whole page. Treat it as no target.
    let id = ''
    try { id = decodeURIComponent(hash.slice(1)) } catch { id = '' }
    if (!id && first) return
    const raf = requestAnimationFrame(() => {
      if (!id) { window.scrollTo({ top: 0, behavior: scrollBehavior() }); return }
      document.getElementById(id)?.scrollIntoView({ behavior: first ? 'instant' : scrollBehavior(), block: 'start' })
    })
    return () => cancelAnimationFrame(raf)
  }, [hash, key])

  return (
    <>
      <Hero />
      <About />
      <Skills />
      <Experience />
      <Projects />
      <Recognition />
      <Recommendations />
      <Contact />
    </>
  )
}
