'use client'

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { easeOutExpo, prefersReducedMotion, tween } from '@/lib/motion'

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

type RevealState = 'hidden' | 'instant' | 'shown'

export function Reveal({
  children,
  delay = 0,
  y = 28,
  className = '',
}: {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<RevealState>('hidden')

  useIsoLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    if (prefersReducedMotion() || el.getBoundingClientRect().top < window.innerHeight * 0.92) {
      setState('instant')
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setState('shown')
        io.disconnect()
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const hidden = state === 'hidden'
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: hidden ? 0 : 1,
        transform: hidden ? `translate3d(0, ${y}px, 0)` : 'none',
        transition:
          state === 'shown'
            ? `opacity 1200ms var(--ease-butter) ${delay}ms, transform 1400ms var(--ease-butter) ${delay}ms`
            : 'none',
      }}
    >
      {children}
    </div>
  )
}

export function Counter({
  to,
  decimals = 0,
  prefix = '',
  suffix = '',
  duration = 2200,
  className,
}: {
  to: number
  decimals?: number
  prefix?: string
  suffix?: string
  duration?: number
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const format = (v: number) =>
    `${prefix}${v.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`

  useIsoLayoutEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    el.textContent = format(0)
    let stop = () => {}
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        stop = tween({
          duration,
          ease: easeOutExpo,
          onFrame: (p) => {
            el.textContent = format(to * p)
          },
        })
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [to, decimals, prefix, suffix, duration])

  return (
    <span ref={ref} className={className}>
      {format(to)}
    </span>
  )
}
