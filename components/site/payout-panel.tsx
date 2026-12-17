'use client'

import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { prefersReducedMotion } from '@/lib/motion'
import { Counter } from './reveal'

const WEEKS = [42, 38, 51, 47, 58, 63, 60, 74, 69, 81]

const SPLIT = [
  { label: 'Reached your bank', value: 61, color: '#A855F7', note: 'What lands after every deduction.' },
  { label: 'Discounts', value: 14, color: '#7E22CE', note: 'Offers you fund on every order.' },
  { label: 'Commission', value: 15, color: '#C084FC', note: 'Platform cut on the order value.' },
  { label: 'Ads', value: 6, color: '#581C87', note: 'Spend inside the aggregator app.' },
  { label: 'Fees and GST', value: 4, color: '#E9D5FF', note: 'Gateway charges and tax on fees.' },
]

const TILT_MAX = 4

export function PayoutPanel() {
  const tiltRef = useRef<HTMLDivElement>(null)
  const tiltFrame = useRef(0)
  const tiltPointer = useRef({ x: 0, y: 0 })
  const [ready, setReady] = useState(false)
  const [auto, setAuto] = useState(WEEKS.length - 1)
  const [hoverWeek, setHoverWeek] = useState<number | null>(null)
  const [hoverSplit, setHoverSplit] = useState<number | null>(null)

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 250)
    return () => clearTimeout(t)
  }, [])

  useEffect(
    () => () => {
      cancelAnimationFrame(tiltFrame.current)
    },
    [],
  )

  useEffect(() => {
    if (!ready || hoverWeek !== null || prefersReducedMotion()) return
    const id = setInterval(() => setAuto((a) => (a + 1) % WEEKS.length), 1800)
    return () => clearInterval(id)
  }, [ready, hoverWeek])

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = tiltRef.current
    if (!el || e.pointerType !== 'mouse' || prefersReducedMotion()) return
    tiltPointer.current = { x: e.clientX, y: e.clientY }
    if (tiltFrame.current) return
    tiltFrame.current = requestAnimationFrame(() => {
      tiltFrame.current = 0
      const panel = tiltRef.current
      if (!panel) return
      const r = panel.getBoundingClientRect()
      const nx = (tiltPointer.current.x - r.left) / r.width - 0.5
      const ny = (tiltPointer.current.y - r.top) / r.height - 0.5
      panel.style.transform = `perspective(1100px) rotateY(${nx * TILT_MAX}deg) rotateX(${-ny * TILT_MAX}deg)`
    })
  }

  const handleLeave = () => {
    cancelAnimationFrame(tiltFrame.current)
    tiltFrame.current = 0
    if (tiltRef.current) tiltRef.current.style.transform = ''
  }

  const week = hoverWeek ?? auto
  const split = hoverSplit !== null ? SPLIT[hoverSplit] : null

  return (
    <div className="yny-float">
      <div
        ref={tiltRef}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        className="glass rounded-3xl p-5 transition-transform duration-700 ease-butter sm:p-6"
      >
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm font-semibold text-white">Payout overview</p>
          <p className="text-xs text-white/50">Sample outlet group, last 10 weeks</p>
        </div>

        <dl className="mt-5 grid grid-cols-3 gap-3">
          <div className="rounded-xl bg-white/[0.04] p-3">
            <dt className="text-xs text-white/50">Orders</dt>
            <dd className="mt-1 font-sans text-lg font-bold tracking-tight text-white tabular-nums sm:text-xl">
              <Counter to={12480} />
            </dd>
          </div>
          <div className="rounded-xl bg-white/[0.04] p-3">
            <dt className="text-xs text-white/50">Net sales</dt>
            <dd className="mt-1 font-sans text-lg font-bold tracking-tight text-white tabular-nums sm:text-xl">
              <Counter to={48.2} decimals={1} prefix={'\u20B9'} suffix="L" />
            </dd>
          </div>
          <div className="rounded-xl bg-[#7E22CE]/30 p-3">
            <dt className="text-xs text-white/70">Net payout</dt>
            <dd className="mt-1 font-sans text-lg font-bold tracking-tight text-white tabular-nums sm:text-xl">
              <Counter to={29.4} decimals={1} prefix={'\u20B9'} suffix="L" />
            </dd>
          </div>
        </dl>

        <div className="mt-6">
          <div className="flex h-28 items-end gap-1.5" onPointerLeave={() => setHoverWeek(null)}>
            {WEEKS.map((v, i) => {
              const active = i === week
              return (
                <button
                  key={i}
                  type="button"
                  aria-label={`Week ${i + 1}, net sales \u20B9${v} lakh`}
                  onPointerEnter={() => setHoverWeek(i)}
                  onFocus={() => setHoverWeek(i)}
                  onBlur={() => setHoverWeek(null)}
                  className="group/bar flex h-full flex-1 items-end focus-visible:outline-none"
                >
                  <span
                    className={`block w-full rounded-t-md transition-[height,background-color,opacity] duration-[1200ms] ease-butter ${active ? 'bg-white' : 'bg-[#A855F7]'} ${active || hoverWeek === null ? 'opacity-100' : 'opacity-50'}`}
                    style={{
                      height: ready ? `${v}%` : '4%',
                      transitionDelay: ready && hoverWeek === null && !active ? `${i * 70}ms` : '0ms',
                    }}
                  />
                </button>
              )
            })}
          </div>
          <p className="mt-3 flex items-center justify-between text-xs text-white/60 tabular-nums">
            <span>Week {week + 1}</span>
            <span className="text-white">Net sales {'\u20B9'}{WEEKS[week]}L</span>
          </p>
        </div>

        <div className="mt-6">
          <p className="text-xs font-medium text-white/60">Where every {'\u20B9'}100 went</p>
          <div className="mt-3 flex h-3 gap-1" onPointerLeave={() => setHoverSplit(null)}>
            {SPLIT.map((s, i) => (
              <button
                key={s.label}
                type="button"
                aria-label={`${s.label}: ${s.value} of every 100 rupees`}
                onPointerEnter={() => setHoverSplit(i)}
                onFocus={() => setHoverSplit(i)}
                onBlur={() => setHoverSplit(null)}
                className="rounded-full transition-[flex-grow,opacity,transform] duration-700 ease-butter focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                style={{
                  flexGrow: hoverSplit === i ? s.value * 1.6 : s.value,
                  flexBasis: 0,
                  backgroundColor: s.color,
                  opacity: hoverSplit === null || hoverSplit === i ? 1 : 0.4,
                  transform: ready ? 'scaleX(1)' : 'scaleX(0)',
                  transformOrigin: 'left',
                  transitionDelay: ready ? '0ms' : '0ms',
                }}
              />
            ))}
          </div>
          <p className="mt-3 min-h-10 text-sm leading-snug text-white/70">
            {split ? (
              <>
                <span className="font-semibold text-white">
                  {'\u20B9'}
                  {split.value} {split.label.toLowerCase()}.
                </span>{' '}
                {split.note}
              </>
            ) : (
              <>
                Of every {'\u20B9'}100 in sales, <span className="font-semibold text-white">{'\u20B9'}61</span> reaches the
                bank. We go after the rest.
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  )
}
