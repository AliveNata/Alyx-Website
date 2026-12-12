import { yearsExpWord } from '../lib/experience'
import TypeHeading from './TypeHeading'

export default function About() {
  return (
    <section id="about" className="py-24 sm:py-28 border-t border-surface-border">
      <div className="max-w-[1160px] mx-auto px-6 sm:px-10 lg:px-16">
        {/* Section header */}
        <div className="section-animate grid grid-cols-[auto_1fr] gap-6 items-baseline mb-14">
          <span className="font-mono text-xs text-accent-cyan pt-2 w-4">01</span>
          <TypeHeading
            text="A data professional, not a dashboard factory."
            className="font-semibold tracking-[-0.03em] text-white leading-tight max-w-[18ch]"
            style={{ fontSize: 'clamp(28px,4.2vw,50px)' }}
          />
        </div>

        {/* Pull quote + body */}
        <div className="grid lg:grid-cols-[5fr_7fr] gap-8 lg:gap-20 items-start">
          <p className="section-animate font-semibold tracking-[-0.02em] text-white leading-snug" style={{ fontSize: 'clamp(22px,2.9vw,32px)' }}>
            {yearsExpWord()} years turning <span className="text-accent-cyan">complex, messy data</span> into systems people actually <span className="text-accent-green">run on</span>, daily and at the strategy table.
          </p>
          <div className="section-animate text-gray-400 text-base leading-relaxed max-w-[54ch] space-y-4">
            <p>Specialized in building scalable data pipelines, automating ETL processes, data modeling, and BI reporting that drive real business impact, from raw ingestion and orchestration to the BI layer regional teams open every morning.</p>
            <p>My work sits where reliability meets clarity: pipelines that don't page you at 3am, and reporting leaders trust enough to act on.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
