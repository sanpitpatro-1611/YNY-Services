import type { MouseEvent } from 'react'

export type Origin = { x: number; y: number }

export function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1
  const bx = 3 * (x2 - x1) - cx
  const ax = 1 - cx - bx
  const cy = 3 * y1
  const by = 3 * (y2 - y1) - cy
  const ay = 1 - cy - by
  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t

  return (x: number) => {
    if (x <= 0) return 0
    if (x >= 1) return 1
    let lo = 0
    let hi = 1
    let t = x
    for (let i = 0; i < 32; i++) {
      const dx = sampleX(t) - x
      if (Math.abs(dx) < 1e-5) break
      if (dx > 0) hi = t
      else lo = t
      t = (lo + hi) / 2
    }
    return sampleY(t)
  }
}

export const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t))

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

type TweenOptions = {
  duration: number
  ease?: (t: number) => number
  onFrame: (progress: number) => void
  onDone?: () => void
}

export function tween({ duration, ease = (t) => t, onFrame, onDone }: TweenOptions) {
  if (duration <= 0 || prefersReducedMotion()) {
    onFrame(1)
    onDone?.()
    return () => {}
  }

  let raf = 0
  let start = 0
  let cancelled = false

  const step = (now: number) => {
    if (cancelled) return
    if (!start) start = now
    const t = Math.min((now - start) / duration, 1)
    onFrame(ease(t))
    if (t < 1) raf = requestAnimationFrame(step)
    else onDone?.()
  }

  onFrame(0)
  raf = requestAnimationFrame(step)

  return () => {
    cancelled = true
    cancelAnimationFrame(raf)
  }
}

export function originFromEvent(e: MouseEvent<HTMLElement>): Origin {
  if (e.detail === 0) {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
  }
  return { x: e.clientX, y: e.clientY }
}
