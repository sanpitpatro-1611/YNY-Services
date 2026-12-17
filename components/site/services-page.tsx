'use client'

import { useEffect, useRef, type FocusEvent } from 'react'
import { useYoney } from '@/components/yoney-context'
import { cubicBezier, tween } from '@/lib/motion'
import { Eyebrow, Section } from './bits'
import { Reveal } from './reveal'

const BEAM_H = 22
const SWEEP_MS = 420
const sweepEase = cubicBezier(0.65, 0, 0.35, 1)

const SERVICES = [
  {
    no: '01',
    title: 'Menu Margin Engineering',
    teaser: 'Reprice and bundle the menu so every aggregator order clears a real margin.',
    deliverables: [
      'Item-level margin map per platform',
      'Aggregator-only pricing and bundles',
      'Rewrite of top-seller photos and copy',
    ],
    breakdown:
      '* Menu Margin Engineering: we map true margin per dish after commission, then reprice and bundle per aggregator so volume stops eating profit.',
    span: 'md:col-span-4',
  },
  {
    no: '02',
    title: 'Zomato & Swiggy Funnel Ads',
    teaser: 'Put ad budget where orders actually pay back.',
    deliverables: ['Spend audit by campaign', 'Slot and keyword reallocation', 'Weekly return-on-ad-spend report'],
    breakdown:
      '* Funnel Ads: we audit every campaign, cut the slots that burn cash and move budget to the ones that pay back, reported weekly.',
    span: 'md:col-span-2',
  },
  {
    no: '03',
    title: 'Payout & Commission Audit',
    teaser: 'Find the money the platforms quietly keep.',
    deliverables: ['Line-by-line payout reconciliation', 'Commission and penalty disputes filed', 'Monthly leakage report'],
    breakdown:
      '* Payout Audit: we reconcile every order against what landed in your bank, then dispute wrong commissions and penalties for you.',
    span: 'md:col-span-2',
  },
  {
    no: '04',
    title: 'Multi-Outlet Scale Engine',
    teaser: 'One playbook, every outlet, no margin lost on the way up.',
    deliverables: ['Outlet-level profit dashboards', 'Standard playbooks per outlet type', 'Rollout calendar for new outlets'],
    breakdown:
      '* Scale Engine: we turn what works at one outlet into a playbook, track each outlet on one dashboard and plan every new opening.',
    span: 'md:col-span-4',
  },
]

type Service = (typeof SERVICES)[number]

function beamBackground() {
  const profile = [0, 1, 2, 3, 3, 2, 1, 0]
  const rects = profile
    .map((t, c) => {
      const x = c * 2
      return (
        `<rect x='${x}' y='${t * 2}' width='2' height='${(11 - 2 * t) * 2}' fill='#C084FC'/>` +
        `<rect x='${x}' y='8' width='2' height='6' fill='#FFFFFF'/>`
      )
    })
    .join('')
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='16' height='22' shape-rendering='crispEdges'>${rects}</svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

const BEAM_BACKGROUND = beamBackground()

type Point = [number, number]

function clipAbove(poly: Point[], s: number): Point[] {
  const out: Point[] = []
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length]
    const fa = a[0] + a[1] - s
    const fb = b[0] + b[1] - s
    if (fa >= 0) out.push(a)
    if (fa >= 0 !== fb >= 0) {
      const t = fa / (fa - fb)
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
    }
  })
  return out
}

function ServiceCard({ service }: { service: Service }) {
  const { triggerYoNeY } = useYoney()
  const cardRef = useRef<HTMLElement>(null)
  const revealRef = useRef<HTMLDivElement>(null)
  const beamRef = useRef<HTMLDivElement>(null)
  const phase = useRef<'rest' | 'in' | 'open' | 'out'>('rest')
  const cancel = useRef<() => void>(() => {})

  useEffect(() => () => cancel.current(), [])

  const sweepIn = () => {
    const card = cardRef.current
    const reveal = revealRef.current
    const beam = beamRef.current
    if (!card || !reveal || !beam || phase.current === 'in' || phase.current === 'open') return
    cancel.current()
    phase.current = 'in'
    const { offsetWidth: w, offsetHeight: h } = card
    beam.style.width = `${w}px`
    beam.style.opacity = '1'
    cancel.current = tween({
      duration: SWEEP_MS,
      ease: sweepEase,
      onFrame: (p) => {
        const edge = -BEAM_H / 2 + p * (h + BEAM_H)
        reveal.style.clipPath = `inset(0 0 ${h - Math.min(Math.max(edge, 0), h)}px 0)`
        beam.style.transform = `translate(0px, ${edge - BEAM_H / 2}px)`
      },
      onDone: () => {
        phase.current = 'open'
        beam.style.opacity = '0'
        reveal.style.clipPath = 'inset(0 0 0 0)'
      },
    })
  }

  const sweepOut = () => {
    const card = cardRef.current
    const reveal = revealRef.current
    const beam = beamRef.current
    if (!card || !reveal || !beam || phase.current === 'rest' || phase.current === 'out') return
    cancel.current()
    phase.current = 'out'
    const { offsetWidth: w, offsetHeight: h } = card
    const length = (w + h) * 1.5
    const half = (BEAM_H * Math.SQRT2) / 2
    beam.style.width = `${length}px`
    beam.style.opacity = '1'
    cancel.current = tween({
      duration: SWEEP_MS,
      ease: sweepEase,
      onFrame: (p) => {
        const s = -half + p * (w + h + half * 2)
        const kept = clipAbove(
          [
            [0, 0],
            [w, 0],
            [w, h],
            [0, h],
          ],
          s,
        )
        reveal.style.clipPath =
          kept.length < 3
            ? 'inset(100%)'
            : `polygon(${kept.map(([x, y]) => `${x}px ${y}px`).join(',')})`
        beam.style.transform = `translate(${s / 2}px, ${s / 2}px) rotate(-45deg) translate(${-length / 2}px, ${-BEAM_H / 2}px)`
      },
      onDone: () => {
        phase.current = 'rest'
        beam.style.opacity = '0'
        reveal.style.clipPath = 'inset(0 0 100% 0)'
      },
    })
  }

  const keyboardFocused = () => {
    const active = document.activeElement
    return !!active && !!cardRef.current?.contains(active) && active.matches(':focus-visible')
  }

  const handleFocus = (e: FocusEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).matches(':focus-visible')) sweepIn()
  }

  const handleBlur = (e: FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget) && !e.currentTarget.matches(':hover')) sweepOut()
  }

  return (
    <article
      ref={cardRef}
      onPointerEnter={sweepIn}
      onPointerLeave={() => {
        if (!keyboardFocused()) sweepOut()
      }}
      onFocus={handleFocus}
      onBlur={handleBlur}
      className={`relative isolate min-h-[300px] overflow-hidden border border-white/15 bg-[#050507] ${service.span}`}
    >
      <div className="flex h-full min-h-[300px] flex-col justify-between p-6 md:p-8">
        <p className="text-sm text-[#A855F7] tabular-nums">{service.no}</p>
        <div className="flex flex-col gap-3">
          <h2 className="font-sans text-2xl leading-tight font-black tracking-tight text-balance text-white md:text-3xl">
            {service.title}
          </h2>
          <p className="max-w-[40ch] text-sm leading-relaxed text-white/60">{service.teaser}</p>
          <p className="text-xs text-white/35" aria-hidden="true">
            Hover to see what you get
          </p>
        </div>
      </div>

      <div
        ref={revealRef}
        className="absolute inset-0 flex flex-col justify-between bg-[#3B0764] p-6 md:p-8"
        style={{ clipPath: 'inset(0 0 100% 0)' }}
      >
        <p className="text-sm text-[#C084FC] tabular-nums">{service.no}</p>
        <div className="flex flex-col gap-5">
          <h2 className="font-sans text-2xl leading-tight font-black tracking-tight text-balance text-white md:text-3xl">
            {service.title}
          </h2>
          <ul className="flex flex-col gap-2">
            {service.deliverables.map((d) => (
              <li key={d} className="flex items-start gap-3 text-sm leading-snug text-white">
                <span aria-hidden="true" className="mt-[7px] size-1.5 shrink-0 rounded-full bg-[#C084FC]" />
                {d}
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => triggerYoNeY(service.breakdown, 'curious')}
            className="self-start rounded-full border border-[#C084FC] bg-[#050507] px-4 py-2 text-xs font-semibold text-white transition-colors duration-500 ease-butter hover:bg-[#A855F7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Ask YoNeY
          </button>
        </div>
      </div>

      <div
        ref={beamRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 opacity-0"
        style={{ height: BEAM_H, transformOrigin: '0 0' }}
      >
        <div className="absolute inset-0 bg-[#A855F7]" style={{ filter: 'blur(10px)' }} />
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: BEAM_BACKGROUND,
            backgroundSize: '16px 22px',
            backgroundRepeat: 'repeat-x',
            imageRendering: 'pixelated',
          }}
        />
      </div>
    </article>
  )
}

export function ServicesPage() {
  return (
    <Section id="services">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:py-24">
        <Reveal>
          <Eyebrow>Services for restaurant brands</Eyebrow>
          <h1 className="mt-6 max-w-3xl font-sans text-[clamp(2.5rem,6vw,5rem)] leading-[0.95] font-black tracking-[-0.04em] text-balance text-white">
            Four levers. One goal: more money in the bank.
          </h1>
        </Reveal>
        <div className="mt-14 grid gap-4 md:grid-cols-6">
          {SERVICES.map((s, i) => (
            <Reveal key={s.no} delay={i * 110} className={s.span}>
              <ServiceCard service={s} />
            </Reveal>
          ))}
        </div>
      </div>
    </Section>
  )
}
