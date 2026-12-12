// An explicit behavior: 'smooth' in scrollIntoView or scrollTo runs even when the
// visitor asked the OS for reduced motion (the CSS media query only covers
// scroll-behavior), so every scripted scroll picks its behavior through here.
export function scrollBehavior() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'smooth'
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
}
