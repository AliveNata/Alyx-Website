import { useEffect } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { settleOn } from './scrollBehavior'

// Eased mouse wheel and in-page anchors on the public pages (admin keeps native
// scrolling). Touch scrolling stays native, and Lenis turns itself off for
// visitors who asked the OS for reduced motion. Anything that scrolls on its own
// over the page (chat, modals) needs data-lenis-prevent, or the wheel moves the
// page behind it.
export function useSmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.1,
      autoRaf: true,
      stopInertiaOnNavigate: true,
      // By the time the scroll ends the clicked anchor is the hash in the address.
      anchors: { onComplete: (l) => settleOn(document.getElementById(window.location.hash.slice(1)), l) },
    })
    return () => lenis.destroy()
  }, [])
}
