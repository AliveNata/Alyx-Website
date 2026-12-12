import { forwardRef } from 'react'

// The site's contact buttons, shared by the hero and the contact section so
// both read as the same action. LinkedIn is the primary recruiter channel and
// gets the one solid cyan fill; the rest are outlines. Each button draws at
// 40px; the before: layer extends the tap area 2px above and below to 44px.
const BASE =
  'relative before:absolute before:inset-x-0 before:-inset-y-0.5 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-mono font-semibold rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50'
const SOLID = `${BASE} bg-accent-cyan text-primary hover:bg-accent-cyan/90 focus-visible:ring-offset-2 focus-visible:ring-offset-primary`
export const OUTLINE = `${BASE} border border-accent-cyan/40 text-accent-cyan hover:bg-accent-cyan/10 hover:border-accent-cyan`

export function LinkedInCta({ href }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={SOLID}>
      <i className="bi bi-linkedin text-xs leading-none" aria-hidden="true" />
      Connect on LinkedIn
    </a>
  )
}

export function EmailCta({ email }) {
  return (
    <a href={`mailto:${email}`} className={OUTLINE}>
      <i className="bi bi-envelope text-xs leading-none" aria-hidden="true" />
      Email me
    </a>
  )
}

// forwardRef so a dialog can hand focus back to the button that opened it.
export const OutlineButton = forwardRef(function OutlineButton({ icon, children, ...props }, ref) {
  return (
    <button ref={ref} type="button" className={OUTLINE} {...props}>
      {icon && <i className={`bi ${icon} text-xs leading-none`} aria-hidden="true" />}
      {children}
    </button>
  )
})
