'use client'

import { useEffect, useRef, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { Backdrop } from './backdrop'
import type { SectionId } from './backdrops'

export function Section({
  id,
  className = '',
  children,
}: {
  id: SectionId
  className?: string
  children: ReactNode
}) {
  return (
    <section className={`relative isolate overflow-hidden border-b border-white/[0.06] ${className}`}>
      <Backdrop id={id} />
      {children}
    </section>
  )
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-3 text-sm font-medium text-white/60">
      <span aria-hidden="true" className="h-px w-8 bg-[#A855F7]" />
      {children}
    </p>
  )
}

export function CtaButton({
  children,
  type = 'button',
  onClick,
}: {
  children: ReactNode
  type?: 'button' | 'submit'
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      className="group relative inline-flex items-center gap-4 overflow-hidden rounded-full bg-white py-3 pr-3 pl-7 text-sm font-semibold text-[#050507] transition-[color,transform] duration-700 ease-butter hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white active:scale-[0.98]"
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 translate-y-full rounded-[inherit] bg-[#7E22CE] transition-transform duration-700 ease-butter group-hover:translate-y-0"
      />
      <span className="relative">{children}</span>
      <span className="relative flex size-8 items-center justify-center rounded-full bg-[#050507] text-white transition-transform duration-700 ease-butter group-hover:rotate-45">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <path d="M1 7h12m0 0L8 2m5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </button>
  )
}

export function SpotlightCard({
  children,
  className = '',
  tabIndex,
}: {
  children: ReactNode
  className?: string
  tabIndex?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const frame = useRef(0)
  const pointer = useRef({ x: 0, y: 0 })

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current)
    },
    [],
  )

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    pointer.current = { x: e.clientX, y: e.clientY }
    if (frame.current) return
    frame.current = requestAnimationFrame(() => {
      frame.current = 0
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      el.style.setProperty('--sx', `${pointer.current.x - r.left}px`)
      el.style.setProperty('--sy', `${pointer.current.y - r.top}px`)
    })
  }

  return (
    <div
      ref={ref}
      tabIndex={tabIndex}
      onPointerMove={handleMove}
      className={`group/spot relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] transition-[transform,border-color,background-color] duration-700 ease-butter hover:-translate-y-1 hover:border-[#A855F7]/40 hover:bg-white/[0.04] focus-visible:-translate-y-1 focus-visible:border-[#A855F7]/60 focus-visible:outline-none ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 ease-butter group-hover/spot:opacity-100 group-focus-visible/spot:opacity-100"
        style={{
          background:
            'radial-gradient(420px circle at var(--sx, 50%) var(--sy, 50%), rgba(168,85,247,0.16), transparent 65%)',
        }}
      />
      <div className="relative h-full">{children}</div>
    </div>
  )
}
