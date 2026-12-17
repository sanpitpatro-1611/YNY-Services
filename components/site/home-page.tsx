'use client'

import { originFromEvent, type Origin } from '@/lib/motion'
import { CtaButton, Eyebrow, Section } from './bits'
import {
  CtaSection,
  EquationSection,
  GrowthSection,
  LoopSection,
  SourcesMarquee,
  StatsSection,
  SystemSection,
} from './home-sections'
import { PayoutPanel } from './payout-panel'
import { Reveal } from './reveal'

export function HomePage({ onAudit }: { onAudit: (origin: Origin) => void }) {
  return (
    <>
      <Section id="home-hero">
        <div className="mx-auto grid min-h-[calc(100svh-3.75rem)] max-w-7xl items-center gap-12 px-6 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:py-24">
          <div className="flex flex-col items-start gap-8">
            <Reveal>
              <Eyebrow>Zomato, Swiggy and POS intelligence</Eyebrow>
            </Reveal>
            <Reveal delay={100}>
              <h1 className="text-[clamp(2.5rem,5.6vw,5rem)] leading-[0.94] font-black tracking-[-0.045em] text-balance text-white">
                We turn aggregator chaos into real restaurant{' '}
                <span className="text-[#C084FC]">bank profit.</span>
              </h1>
            </Reveal>
            <Reveal delay={220}>
              <p className="max-w-md text-base leading-relaxed text-white/60">
                Menu margins, ad burn and payout leaks, fixed by operators who live inside the aggregator dashboards.
              </p>
            </Reveal>
            <Reveal delay={320}>
              <CtaButton onClick={(e) => onAudit(originFromEvent(e))}>Book a payout audit</CtaButton>
            </Reveal>
          </div>
          <Reveal delay={200} y={40}>
            <PayoutPanel />
          </Reveal>
        </div>
      </Section>
      <SourcesMarquee />
      <StatsSection />
      <SystemSection />
      <EquationSection />
      <GrowthSection />
      <LoopSection />
      <CtaSection onAudit={(e) => onAudit(originFromEvent(e))} />
    </>
  )
}
