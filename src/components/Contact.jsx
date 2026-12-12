import { useState, useEffect, useRef } from 'react'
import { usePortfolio } from '../lib/PortfolioContext'
import TypeHeading from './TypeHeading'
import { LinkedInCta, EmailCta, OutlineButton } from './CtaButtons'
import { useSociabuzzUrl } from '../lib/publicChatbotSettings'

// There is no message form: visitors reach out through LinkedIn, email or a
// booked call.

// primary_color tints Calendly's accent to the site cyan (applies on supported plans).
const CALENDLY_URL = 'https://calendly.com/alivenata/30min?primary_color=00d4ff'

export default function Contact() {
  const { personalInfo } = usePortfolio()
  const [bookStep, setBookStep] = useState(null) // null | 'choose' | 'mentoring'
  // From the admin chatbot settings (one source with the footer). Blank or a
  // failed request hides the support link and the line that points to it.
  const sociabuzzUrl = useSociabuzzUrl()

  // Load Calendly's popup widget assets once.
  useEffect(() => {
    if (document.getElementById('calendly-widget-js')) return
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = 'https://assets.calendly.com/assets/external/widget.css'
    document.head.appendChild(link)
    const script = document.createElement('script')
    script.id = 'calendly-widget-js'
    script.src = 'https://assets.calendly.com/assets/external/widget.js'
    script.async = true
    document.body.appendChild(script)
  }, [])

  const openCalendly = () => {
    if (window.Calendly) window.Calendly.initPopupWidget({ url: CALENDLY_URL })
    else window.open(CALENDLY_URL, '_blank', 'noopener') // fallback if the widget script is blocked
  }

  const chooseOpenToWork = () => { setBookStep(null); openCalendly() }
  const mentoringContinue = () => { setBookStep(null); openCalendly() }

  const triggerRef = useRef(null)
  const dialogRef = useRef(null)
  const wasOpen = useRef(false)

  // Keyboard: focus moves into the dialog on open and on each step, Tab stays
  // inside it, Escape closes it, and focus returns to Book a meeting after.
  useEffect(() => {
    if (!bookStep) {
      if (wasOpen.current) triggerRef.current?.focus()
      wasOpen.current = false
      return
    }
    wasOpen.current = true
    const dialog = dialogRef.current
    const focusables = () => [...dialog.querySelectorAll('a[href], button:not([disabled])')]
    focusables()[0]?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') { setBookStep(null); return }
      if (e.key !== 'Tab') return
      const items = focusables()
      const first = items[0]
      const last = items[items.length - 1]
      // Focus that slipped out (to body or the page behind) comes back in.
      if (!dialog.contains(document.activeElement)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); return }
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [bookStep])

  return (
    <section id="contact" className="py-24 sm:py-28 border-t border-surface-border">
      <div className="max-w-[1160px] mx-auto px-6 sm:px-10 lg:px-16">
        {/* Header */}
        <div className="section-animate grid grid-cols-[auto_1fr] gap-6 items-baseline mb-5">
          <span className="font-mono text-xs text-accent-cyan pt-2 w-4">07</span>
          <TypeHeading text="Get in touch" className="font-semibold tracking-[-0.03em] text-white leading-tight" style={{ fontSize: 'clamp(28px,4.2vw,50px)' }} />
        </div>
        <p className="section-animate font-mono text-xs text-gray-600 ml-10 mb-12">// open to full-time, freelance &amp; consulting</p>

        {/* Centered close statement */}
        <div className="section-animate text-center max-w-[760px] mx-auto mb-8 sm:mb-10">
          <h3 className="font-semibold tracking-[-0.03em] text-white leading-tight" style={{ fontSize: 'clamp(30px,5vw,58px)' }}>
            {/* One sentence per line so the two highlighted words line up as
                before and after; the cyan/green pair repeats the About quote. */}
            <span className="block">Hand me the <span className="text-accent-cyan">mess</span>,</span>
            <span className="block">get back a <span className="text-accent-green">system</span>.</span>
          </h3>
          <p className="text-gray-400 text-base mt-4 max-w-[52ch] mx-auto">
            I'm open to full-time Data Engineer and BI roles. For freelance, I take on data pipelines, dashboards, web apps, and mobile apps.
          </p>
        </div>

        {/* The same two buttons as the hero, so the page opens and closes on
            one action, plus Book a meeting as a third outline. LinkedIn keeps
            the only solid fill. */}
        <div className="section-animate flex flex-wrap justify-center gap-3">
          <LinkedInCta href={personalInfo.linkedin} />
          <EmailCta email={personalInfo.email} />
          <OutlineButton ref={triggerRef} icon="bi-calendar3" onClick={() => setBookStep('choose')}>
            Book a meeting
          </OutlineButton>
        </div>
        <p className="section-animate font-mono text-xs text-gray-600 text-center mt-4">// a 30-min call works too</p>

        {/* The plain address and GitHub stay as quiet text under a hairline:
            the address is there to copy, GitHub has no button above. */}
        <div className="section-animate max-w-[760px] mx-auto mt-12 pt-6 border-t border-surface-border flex flex-wrap gap-x-6 gap-y-1 justify-center font-mono text-sm">
          <a href={`mailto:${personalInfo.email}`} className="inline-flex items-center gap-2 min-h-11 text-gray-400 hover:text-accent-cyan transition-colors rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50 break-all"><i className="bi bi-envelope-fill leading-none" aria-hidden="true" /> {personalInfo.email}</a>
          <a href={personalInfo.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 min-h-11 text-gray-400 hover:text-accent-cyan transition-colors rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50"><i className="bi bi-github leading-none" aria-hidden="true" /> GitHub / AliveNata</a>
        </div>
      </div>

      {/* Booking modal: pick a track, then Calendly. Uses theme-aware classes so it follows light/dark. */}
      {bookStep && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70" onClick={() => setBookStep(null)}>
          <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="book-title" className="w-full max-w-md bg-surface-card border border-surface-border rounded-xl p-6 sm:p-7" onClick={(e) => e.stopPropagation()}>
            {bookStep === 'choose' ? (
              <>
                <div className="flex items-center justify-between mb-5">
                  <h3 id="book-title" className="text-white font-semibold text-lg">How can I help?</h3>
                  <button onClick={() => setBookStep(null)} className="inline-flex items-center justify-center w-11 h-11 -m-3 rounded-lg text-gray-500 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50" aria-label="Close"><i className="bi bi-x-lg leading-none" aria-hidden="true" /></button>
                </div>
                <div className="space-y-3">
                  <button onClick={chooseOpenToWork} className="w-full text-left p-4 rounded-lg border border-surface-border hover:border-accent-cyan/50 hover:bg-accent-cyan/5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50">
                    <div className="text-white font-semibold">Open to Work</div>
                    <div className="text-gray-400 text-sm mt-1">Hiring, freelance, or a project chat. Straight to the calendar.</div>
                  </button>
                  <button onClick={() => setBookStep('mentoring')} className="w-full text-left p-4 rounded-lg border border-surface-border hover:border-accent-cyan/50 hover:bg-accent-cyan/5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50">
                    <div className="text-white font-semibold">Mentoring</div>
                    <div className="text-gray-400 text-sm mt-1">One-on-one guidance. Support is optional, no pressure.</div>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between mb-2">
                  <h3 id="book-title" className="text-white font-semibold text-lg">Mentoring session</h3>
                  <button onClick={() => setBookStep(null)} className="inline-flex items-center justify-center w-11 h-11 -m-3 rounded-lg text-gray-500 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50" aria-label="Close"><i className="bi bi-x-lg leading-none" aria-hidden="true" /></button>
                </div>
                {sociabuzzUrl ? (
                  <>
                    <p className="text-gray-400 text-sm leading-relaxed mb-5">Mentoring is free. If it helps, a small donation on SociaBuzz is a nice way to value the time, but it is completely optional. Pick a time whenever you are ready.</p>
                    <a href={sociabuzzUrl} target="_blank" rel="noopener noreferrer"
                      className="block w-full text-center py-3 rounded-lg font-semibold bg-accent-cyan text-primary hover:bg-accent-cyan/90 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-card">
                      Support on SociaBuzz
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </>
                ) : (
                  <p className="text-gray-400 text-sm leading-relaxed mb-5">Mentoring is free. Pick a time whenever you are ready.</p>
                )}
                <button onClick={mentoringContinue}
                  className="w-full mt-3 py-3 rounded-lg font-semibold border border-accent-cyan/40 text-accent-cyan hover:bg-accent-cyan/10 hover:border-accent-cyan transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50">
                  Continue to booking
                </button>
                <button onClick={() => setBookStep('choose')} className="w-full mt-1 min-h-11 rounded-lg text-gray-400 hover:text-white text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50">Back</button>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
