import { usePortfolio } from '../lib/PortfolioContext'
import TypeHeading from './TypeHeading'

export default function Recognition() {
  const { awards, certificates } = usePortfolio()
  const sortedCertificates = [...certificates].sort((a, b) => Number(a.date) - Number(b.date))
  return (
    <section id="recognition" className="py-24 sm:py-28 border-t border-surface-border">
      <div className="max-w-[1160px] mx-auto px-6 sm:px-10 lg:px-16">
        {/* Header */}
        <div className="section-animate grid grid-cols-[auto_1fr] gap-6 items-baseline mb-14">
          <span className="font-mono text-xs text-accent-cyan pt-2 w-4">05</span>
          <TypeHeading text="Recognition" className="font-semibold tracking-[-0.03em] text-white leading-tight" style={{ fontSize: 'clamp(28px,4.2vw,50px)' }} />
        </div>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16">
          {/* Awards */}
          <div className="section-animate">
            <h4 className="font-mono text-xs text-gray-500 mb-5">Awards</h4>
            {awards.map((a) => (
              <div key={a.id} className="flex gap-4 py-4 border-t border-surface-border first:border-t-0">
                <i className="bi bi-award-fill text-lg text-accent-cyan leading-none shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="text-base font-semibold text-white">{a.title}</div>
                  <div className="text-gray-400 text-sm mt-1 leading-relaxed">{a.description}</div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {a.metrics.map((m, i) => (
                      <span key={i} className="font-mono text-[11px] text-gray-600 border border-surface-border rounded px-2 py-0.5">{m.text}</span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Certificates */}
          <div className="section-animate">
            <h4 className="font-mono text-xs text-gray-500 mb-5">Certificates</h4>
            {sortedCertificates.map((c) => (
              <a
                key={c.id}
                href={c.link}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex justify-between gap-4 items-baseline py-4 border-t border-surface-border first:border-t-0 rounded-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan/50"
              >
                <div>
                  <div className="text-base font-semibold text-white"><span className="link-sweep">{c.title}</span></div>
                  <div className="text-gray-400 text-xs mt-1 font-mono">{c.issuer}</div>
                </div>
                <span className="font-mono text-xs text-accent-cyan whitespace-nowrap">{c.date}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
