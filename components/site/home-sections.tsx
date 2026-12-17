'use client'

import { useEffect, useState } from 'react'
import { prefersReducedMotion } from '@/lib/motion'
import { CtaButton, Eyebrow, Section, SpotlightCard } from './bits'
import { Counter, Reveal } from './reveal'
import type { MouseEvent } from 'react'

const SOURCES = ['Zomato', 'Swiggy', 'POS', 'Ads', 'CRM', 'Reviews', 'Delivery', 'Finance', 'Outlets', 'Franchise']

export function SourcesMarquee() {
  return (
    <Section id="home-sources" className="py-10">
      <p className="mx-auto mb-6 max-w-7xl px-6 text-sm text-white/50">Your numbers already live in all of these.</p>
      <div
        className="yny-marquee-wrap overflow-hidden"
        style={{
          maskImage: 'linear-gradient(to right, transparent, #000 10%, #000 90%, transparent)',
          WebkitMaskImage: 'linear-gradient(to right, transparent, #000 10%, #000 90%, transparent)',
        }}
      >
        <ul className="yny-marquee m-0 flex w-max list-none items-center gap-12 p-0 pr-12">
          {[...SOURCES, ...SOURCES].map((name, i) => (
            <li
              key={i}
              aria-hidden={i >= SOURCES.length}
              className={`cursor-default text-5xl font-black tracking-tight transition-colors duration-500 ease-butter md:text-7xl ${
                i % 2
                  ? 'text-white/90 hover:text-[#C084FC]'
                  : 'text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.35)] hover:text-[#A855F7]'
              }`}
            >
              {name}
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}

const STATS = [
  {
    to: 34,
    prefix: '+',
    suffix: '%',
    label: 'Net payout',
    detail: 'More money landing in the bank after commissions and penalties.',
    method: 'Net payout per outlet, 90 days after our changes against the 90 days before, same outlets only.',
  },
  {
    to: 18,
    prefix: '-',
    suffix: '%',
    label: 'Ad burn',
    detail: 'Less aggregator ad spend wasted on orders that never paid back.',
    method: 'Ad spend as a share of ad-attributed sales, compared on matching weeks.',
  },
  {
    to: 4.8,
    decimals: 1,
    suffix: '\u2605',
    label: 'Rating lift',
    detail: 'Average storefront rating after menu and fulfilment fixes.',
    method: 'Mean platform rating across active outlets at the end of the engagement.',
  },
]

export function StatsSection() {
  return (
    <Section id="home-stats" className="py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <Eyebrow>Numbers, with their method</Eyebrow>
          <h2 className="mt-5 max-w-2xl text-[clamp(2rem,4.2vw,3.5rem)] leading-[1] font-black tracking-[-0.035em] text-balance text-white">
            Every figure tells you how it was counted.
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {STATS.map((s, i) => (
            <Reveal key={s.label} delay={i * 120}>
              <SpotlightCard tabIndex={0} className="h-full">
                <div className="flex h-full min-h-[300px] flex-col justify-between p-6 md:p-7">
                  <p className="text-sm font-medium text-white/60">{s.label}</p>
                  <div>
                    <p className="text-[clamp(3.5rem,7vw,5.5rem)] leading-none font-black tracking-[-0.05em] text-white tabular-nums">
                      <Counter to={s.to} prefix={s.prefix} suffix={s.suffix} decimals={s.decimals} />
                    </p>
                    <p className="mt-4 max-w-[30ch] text-sm leading-relaxed text-white/60">{s.detail}</p>
                    <div className="grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-700 ease-butter group-hover/spot:grid-rows-[1fr] group-hover/spot:opacity-100 group-focus-visible/spot:grid-rows-[1fr] group-focus-visible/spot:opacity-100">
                      <div className="overflow-hidden">
                        <p className="mt-4 border-t border-white/10 pt-4 text-xs leading-relaxed text-[#C084FC]">
                          How it is counted: {s.method}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  )
}

const STAGES = [
  {
    name: 'Visibility',
    line: 'Are you being seen?',
    detail:
      'Impressions, search rank and ad slots decide whether a hungry customer ever meets your menu. We map where you show up and where you vanish.',
    reads: ['Impressions', 'Search rank', 'Ad slots'],
  },
  {
    name: 'Conversion',
    line: 'Do views become orders?',
    detail:
      'Photos, item names, pricing and offers turn a glance into a cart. We rebuild the listing around what area-level demand actually orders.',
    reads: ['Menu views to cart', 'Photo quality', 'Offer fit'],
  },
  {
    name: 'Orders',
    line: 'Is volume steady?',
    detail:
      'Daypart gaps, outlet-level dips and cancelled orders hide inside brand averages. We read orders outlet by outlet, week by week.',
    reads: ['Daypart mix', 'Cancellations', 'Outlet variance'],
  },
  {
    name: 'Operations',
    line: 'Can the kitchen keep up?',
    detail:
      'Prep time, rejections and delays drag ranking down and ratings with it. We trace slow orders back to the item or the shift.',
    reads: ['Prep time', 'Rejections', 'Delay rate'],
  },
  {
    name: 'Retention',
    line: 'Do they come back?',
    detail:
      'Repeat rate and review sentiment show whether a first order becomes a habit. We flag what keeps customers from ordering twice.',
    reads: ['Repeat rate', 'Review themes', 'Refund reasons'],
  },
  {
    name: 'Profit',
    line: 'Does each order pay?',
    detail:
      'After discounts, commission, ads and fees, what is left per order? This is the only number that decides if growth is real.',
    reads: ['Margin per order', 'Payout leakage', 'Discount burn'],
  },
]

export function SystemSection() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || prefersReducedMotion()) return
    const id = setInterval(() => setActive((a) => (a + 1) % STAGES.length), 4200)
    return () => clearInterval(id)
  }, [paused])

  const stage = STAGES[active]

  return (
    <Section id="home-system" className="py-20 lg:py-28">
      <div
        className="mx-auto max-w-7xl px-6"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <Reveal>
          <Eyebrow>One connected system</Eyebrow>
          <h2 className="mt-5 max-w-3xl text-[clamp(2rem,4.2vw,3.5rem)] leading-[1] font-black tracking-[-0.035em] text-balance text-white">
            Demand becomes visibility, visibility becomes orders, orders become profit.
          </h2>
        </Reveal>

        <Reveal delay={150} className="mt-14">
          <div className="relative">
            <div aria-hidden="true" className="absolute top-[7px] right-0 left-0 hidden h-px bg-white/15 md:block" />
            <div
              aria-hidden="true"
              className="absolute top-[7px] left-0 hidden h-px bg-[#A855F7] transition-[width] duration-[1400ms] ease-butter md:block"
              style={{ width: `${(active / (STAGES.length - 1)) * 100}%` }}
            />
            <ol className="m-0 grid list-none grid-cols-2 gap-x-4 gap-y-6 p-0 sm:grid-cols-3 md:grid-cols-6">
              {STAGES.map((s, i) => {
                const reached = i <= active
                return (
                  <li key={s.name}>
                    <button
                      type="button"
                      aria-pressed={i === active}
                      onPointerEnter={() => setActive(i)}
                      onClick={() => setActive(i)}
                      className="group flex w-full flex-col items-start gap-4 text-left focus-visible:outline-none"
                    >
                      <span className="relative flex size-4 items-center justify-center">
                        <span
                          className={`size-3.5 rounded-full border transition-[background-color,border-color,transform] duration-700 ease-butter group-focus-visible:ring-2 group-focus-visible:ring-white ${reached ? 'border-[#A855F7] bg-[#A855F7]' : 'border-white/30 bg-[#050507]'} ${i === active ? 'scale-125' : ''}`}
                        />
                        {i === active && (
                          <span aria-hidden="true" className="absolute size-4 animate-ping rounded-full bg-[#A855F7]/40" />
                        )}
                      </span>
                      <span
                        className={`text-sm font-semibold transition-colors duration-700 ease-butter ${i === active ? 'text-white' : 'text-white/50 group-hover:text-white/80'}`}
                      >
                        {s.name}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </div>
        </Reveal>

        <Reveal delay={250} className="mt-12">
          <div className="grid gap-8 rounded-3xl border border-white/10 bg-white/[0.02] p-6 md:grid-cols-[0.8fr_1.2fr] md:p-10">
            <div key={`t-${active}`} className="yny-fade-up">
              <p className="text-sm text-[#C084FC]">{stage.name}</p>
              <p className="mt-3 text-3xl leading-tight font-black tracking-tight text-balance text-white md:text-4xl">
                {stage.line}
              </p>
            </div>
            <div key={`d-${active}`} className="yny-fade-up flex flex-col gap-6" style={{ animationDelay: '90ms' }}>
              <p className="max-w-prose text-base leading-relaxed text-white/70">{stage.detail}</p>
              <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                {stage.reads.map((r) => (
                  <li key={r} className="rounded-full border border-white/15 px-3 py-1 text-xs text-white/70">
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </div>
    </Section>
  )
}

const REPORTS = [
  { source: 'Zomato dashboard', value: '1,284', note: 'Counts orders cancelled after dispatch.' },
  { source: 'Swiggy dashboard', value: '1,251', note: 'Leaves out partial refunds until they settle.' },
  { source: 'Your POS', value: '1,297', note: 'Mixes dine-in tokens with delivery tickets.' },
]

export function EquationSection() {
  return (
    <Section id="home-equation" className="py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <Eyebrow>Restaurants have a decision problem</Eyebrow>
          <h2 className="mt-5 max-w-3xl text-[clamp(2rem,4.2vw,3.5rem)] leading-[1] font-black tracking-[-0.035em] text-balance text-white">
            Three dashboards, three different orders count. Which one is right?
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/60">
            Outlet-level problems hide inside brand-level averages. We read every source together and tell you which
            number to trust, then what to fix by Friday.
          </p>
        </Reveal>

        <div className="mt-12 flex flex-col items-stretch gap-3 lg:flex-row">
          {REPORTS.map((r, i) => (
            <div key={r.source} className="flex flex-1 flex-col gap-3 lg:flex-row lg:items-center">
              <Reveal delay={i * 120} className="flex-1 self-stretch">
                <SpotlightCard tabIndex={0} className="h-full">
                  <div className="flex h-full flex-col gap-2 p-6">
                    <p className="text-sm text-white/50">{r.source}</p>
                    <p className="text-4xl font-black tracking-tight text-white tabular-nums">{r.value}</p>
                    <p className="text-xs text-white/50">orders, sample week</p>
                    <div className="grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-700 ease-butter group-hover/spot:grid-rows-[1fr] group-hover/spot:opacity-100 group-focus-visible/spot:grid-rows-[1fr] group-focus-visible/spot:opacity-100">
                      <p className="overflow-hidden pt-2 text-xs leading-relaxed text-[#C084FC]">{r.note}</p>
                    </div>
                  </div>
                </SpotlightCard>
              </Reveal>
              <span aria-hidden="true" className="self-center text-3xl font-light text-white/30">
                {i < REPORTS.length - 1 ? '+' : '='}
              </span>
            </div>
          ))}
          <Reveal delay={420} className="flex-1 self-stretch">
            <div className="flex h-full flex-col justify-between gap-6 rounded-2xl bg-[#7E22CE] p-6 transition-[transform,background-color] duration-700 ease-butter hover:-translate-y-1 hover:bg-[#8B2FDB]">
              <p className="text-sm text-white/80">This week&apos;s decision</p>
              <div>
                <p className="text-4xl font-black tracking-tight text-white tabular-nums">1,268</p>
                <p className="mt-2 text-sm leading-snug text-white/80">Reconciled orders, with the three gaps explained.</p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </Section>
  )
}

const FACTORS = [
  { name: 'Visibility', q: 'Are you being seen?', check: 'Impressions, rank and ad slot share by outlet.' },
  { name: 'Conversion', q: 'Do views become orders?', check: 'Menu view to cart rate, photo and price fit.' },
  { name: 'Experience', q: 'Do orders delight?', check: 'Prep time, rejections, ratings and refunds.' },
  { name: 'Retention', q: 'Do customers return?', check: 'Repeat rate and what reviews keep repeating.' },
  { name: 'Unit economics', q: 'Does each order pay?', check: 'Margin per order after every platform cost.' },
]

export function GrowthSection() {
  return (
    <Section id="home-growth" className="py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <Eyebrow>The growth equation</Eyebrow>
          <h2 className="mt-5 max-w-3xl text-[clamp(2rem,4.2vw,3.5rem)] leading-[1] font-black tracking-[-0.035em] text-balance text-white">
            Growth multiplies. A weak link cancels the rest.
          </h2>
        </Reveal>

        <div className="mt-12 flex flex-col gap-3 lg:flex-row lg:items-stretch">
          {FACTORS.map((f, i) => (
            <div key={f.name} className="flex flex-1 flex-col gap-3 lg:flex-row lg:items-center">
              <Reveal delay={i * 100} className="flex-1 self-stretch">
                <SpotlightCard tabIndex={0} className="h-full">
                  <div className="flex h-full min-h-[150px] flex-col justify-between gap-6 p-5">
                    <p className="text-base font-bold text-white">{f.name}</p>
                    <div>
                      <p className="text-sm text-white/60">{f.q}</p>
                      <div className="grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-700 ease-butter group-hover/spot:grid-rows-[1fr] group-hover/spot:opacity-100 group-focus-visible/spot:grid-rows-[1fr] group-focus-visible/spot:opacity-100">
                        <p className="overflow-hidden pt-3 text-xs leading-relaxed text-[#C084FC]">{f.check}</p>
                      </div>
                    </div>
                  </div>
                </SpotlightCard>
              </Reveal>
              {i < FACTORS.length - 1 && (
                <span aria-hidden="true" className="self-center text-2xl font-light text-white/30">
                  {'\u00D7'}
                </span>
              )}
            </div>
          ))}
        </div>

        <Reveal delay={200} className="mt-4">
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#A855F7]/40 bg-[#3B0764]/40 p-6 transition-colors duration-700 ease-butter hover:bg-[#3B0764]/70 md:flex-row md:items-center md:p-8">
            <p className="flex items-center gap-4 text-2xl font-black tracking-tight text-white md:text-3xl">
              <span aria-hidden="true" className="text-white/40">
                =
              </span>
              Sustainable growth
            </p>
            <p className="max-w-md text-sm leading-relaxed text-white/70">
              Pouring ad spend into weak conversion or thin margins does not create growth. It speeds up the loss.
            </p>
          </div>
        </Reveal>
      </div>
    </Section>
  )
}

const LOOP = [
  { n: '01', name: 'Capture', text: 'Pull data from marketplaces, POS, ads, CRM and finance.' },
  { n: '02', name: 'Structure', text: 'Turn scattered reports into one commercial picture.' },
  { n: '03', name: 'Diagnose', text: 'Find the problems and openings the numbers actually show.' },
  { n: '04', name: 'Prioritise', text: 'Rank by money, not by what feels urgent.' },
  { n: '05', name: 'Act', text: 'Recommend and run the changes that move the metric.' },
  { n: '06', name: 'Learn', text: 'Measure the result and feed it into the next cycle.' },
]

export function LoopSection() {
  return (
    <Section id="home-loop" className="py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <Reveal>
          <Eyebrow>How a week runs</Eyebrow>
          <h2 className="mt-5 max-w-3xl text-[clamp(2rem,4.2vw,3.5rem)] leading-[1] font-black tracking-[-0.035em] text-balance text-white">
            Six steps, one decision, every week.
          </h2>
        </Reveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {LOOP.map((s, i) => (
            <Reveal key={s.name} delay={(i % 3) * 110}>
              <SpotlightCard className="h-full">
                <div className="flex h-full min-h-[200px] flex-col justify-between gap-8 p-6">
                  <p className="text-sm text-white/40 tabular-nums transition-colors duration-700 ease-butter group-hover/spot:text-[#C084FC]">
                    {s.n}
                  </p>
                  <div>
                    <p className="flex items-center gap-2 text-2xl font-black tracking-tight text-white">
                      {s.name}
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 18 18"
                        fill="none"
                        aria-hidden="true"
                        className="-translate-x-2 text-[#C084FC] opacity-0 transition-[transform,opacity] duration-700 ease-butter group-hover/spot:translate-x-0 group-hover/spot:opacity-100"
                      >
                        <path d="M2 9h14m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-white/60">{s.text}</p>
                  </div>
                </div>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-8">
          <p className="max-w-2xl text-sm leading-relaxed text-white/50">
            The system stays quiet until a payout slips, a rating dips or a campaign underperforms. Then it tells you
            exactly where to look.
          </p>
        </Reveal>
      </div>
    </Section>
  )
}

export function CtaSection({ onAudit }: { onAudit: (e: MouseEvent<HTMLButtonElement>) => void }) {
  return (
    <Section id="home-cta" className="border-b-0 py-28 lg:py-40">
      <div className="mx-auto flex max-w-7xl flex-col items-start gap-8 px-6">
        <Reveal>
          <h2 className="max-w-4xl text-[clamp(2.5rem,6vw,5.5rem)] leading-[0.95] font-black tracking-[-0.045em] text-balance text-white">
            Your payouts are leaking somewhere. Let&apos;s find where.
          </h2>
        </Reveal>
        <Reveal delay={150}>
          <CtaButton onClick={onAudit}>Book a payout audit</CtaButton>
        </Reveal>
      </div>
    </Section>
  )
}
