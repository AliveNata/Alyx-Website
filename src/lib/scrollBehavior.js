import Lenis from 'lenis'

// An explicit behavior: 'smooth' in scrollIntoView or scrollTo runs even when the
// visitor asked the OS for reduced motion (the CSS media query only covers
// scroll-behavior), so every scripted scroll picks its behavior through here.
export function scrollBehavior() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'smooth'
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
}

// Images above the target can load during a long scroll and push it down, so the
// scroll ends short of it. Called when a scroll ends: one more move to where the
// element is now.
export function settleOn(el, lenis) {
  if (!el || Math.abs(el.getBoundingClientRect().top) < 2) return
  lenis.resize()
  lenis.scrollTo(el.getBoundingClientRect().top + window.scrollY, { duration: 0.4 })
}

// Scrolls the page to an element, or to a number of pixels from the top. Goes
// through Lenis when it is running, because a native smooth scroll and a Lenis
// animation at the same time pull the page in two directions.
export function scrollPageTo(target, { instant = false } = {}) {
  const top = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY
  const lenis = Lenis.get(document.documentElement)
  if (!lenis) { window.scrollTo({ top, behavior: instant ? 'instant' : scrollBehavior() }); return }
  // Lenis measures the page with a delay. Right after a route change it still has
  // the old height and would stop short of the target.
  if (instant) lenis.resize()
  const onComplete = typeof target === 'number' || instant ? undefined : () => settleOn(target, lenis)
  lenis.scrollTo(top, { immediate: instant, onComplete })
}
