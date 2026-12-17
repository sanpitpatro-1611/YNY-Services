'use client'

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { useYoney } from '@/components/yoney-context'
import { cubicBezier, prefersReducedMotion, tween, type Origin } from '@/lib/motion'
import { Navbar } from './navbar'
import { PAGES, type PageCtx } from './pages'

const PORTAL_MS = 1500
const BAND_PX = 240
const portalEase = cubicBezier(0.6, 0, 0.1, 1)

type Transition = { to: string; origin: Origin; maxRadius: number }

function CursorGlow() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0"
      style={{
        background:
          'radial-gradient(560px circle at var(--mx) var(--my), rgba(168,85,247,0.11), transparent 65%)',
      }}
    />
  )
}

function Frame({ activeId, ctx, onReplay }: { activeId: string; ctx: PageCtx; onReplay: () => void }) {
  const page = PAGES.find((p) => p.id === activeId) ?? PAGES[0]
  return (
    <div className="relative min-h-screen bg-[#050507] text-white">
      <CursorGlow />
      <Navbar activeId={page.id} navigate={ctx.navigate} />
      {page.render(ctx)}
      <footer className="relative mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 pt-8 pb-44">
        <p className="text-sm text-white/40">YNY &middot; Restaurant growth</p>
        <button
          type="button"
          onClick={onReplay}
          className="text-sm text-white/50 underline-offset-4 transition-colors duration-500 ease-butter hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          Replay intro
        </button>
      </footer>
    </div>
  )
}

export function SiteShell({ onReplay }: { onReplay: () => void }) {
  const [currentId, setCurrentId] = useState(PAGES[0].id)
  const [transition, setTransition] = useState<Transition | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const baseRef = useRef<HTMLDivElement>(null)
  const busy = useRef(false)
  const currentRef = useRef(currentId)
  const { triggerYoNeY, reactYoNeY, setBrief } = useYoney()

  useEffect(() => {
    currentRef.current = currentId
    const page = PAGES.find((p) => p.id === currentId)
    if (page) setBrief(page.yoneySummary)
  }, [currentId, setBrief])

  useEffect(() => {
    if (prefersReducedMotion()) return
    const root = document.documentElement
    let raf = 0
    let tx = window.innerWidth * 0.62
    let ty = window.innerHeight * 0.3
    let cx = tx
    let cy = ty
    const step = () => {
      cx += (tx - cx) * 0.08
      cy += (ty - cy) * 0.08
      root.style.setProperty('--mx', `${cx.toFixed(1)}px`)
      root.style.setProperty('--my', `${cy.toFixed(1)}px`)
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.5 ? requestAnimationFrame(step) : 0
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      tx = e.clientX
      ty = e.clientY
      if (!raf) raf = requestAnimationFrame(step)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [])

  const navigate = useCallback(
    (id: string, origin: Origin) => {
      if (busy.current || id === currentRef.current || !PAGES.some((p) => p.id === id)) return
      busy.current = true
      const maxRadius =
        Math.hypot(
          Math.max(origin.x, window.innerWidth - origin.x),
          Math.max(origin.y, window.innerHeight - origin.y),
        ) + BAND_PX
      reactYoNeY('ooo')
      setTransition({ to: id, origin, maxRadius })
    },
    [reactYoNeY],
  )

  useLayoutEffect(() => {
    if (!transition) return
    const root = rootRef.current
    if (!root) return
    const base = baseRef.current
    const { to, maxRadius } = transition
    const stop = tween({
      duration: PORTAL_MS,
      ease: portalEase,
      onFrame: (p) => {
        root.style.setProperty('--portal-r', `${p * maxRadius}px`)
        if (base) base.style.opacity = String(1 - p * 0.55)
      },
      onDone: () => {
        const target = PAGES.find((p) => p.id === to)
        busy.current = false
        if (base) base.style.opacity = ''
        setCurrentId(to)
        setTransition(null)
        window.scrollTo({ top: 0, behavior: 'instant' })
        if (target) triggerYoNeY(target.yoneySummary, 'happy')
      },
    })
    return () => {
      stop()
      if (base) base.style.opacity = ''
    }
  }, [transition, triggerYoNeY])

  const ctx = useMemo<PageCtx>(() => ({ navigate }), [navigate])

  const radius = 'var(--portal-r, 0px)'
  const at = transition ? `${transition.origin.x}px ${transition.origin.y}px` : '0px 0px'
  const bandMask = `radial-gradient(circle at ${at}, transparent calc(${radius} - 70px), rgba(0,0,0,0.85) ${radius}, transparent calc(${radius} + ${BAND_PX}px))`

  return (
    <>
      <div ref={baseRef}>
        <Frame activeId={currentId} ctx={ctx} onReplay={onReplay} />
      </div>

      {transition && (
        <div
          ref={rootRef}
          aria-hidden="true"
          inert
          className="pointer-events-none fixed inset-0 z-[35]"
          style={{ '--portal-r': '0px' } as CSSProperties}
        >
          <div
            className="absolute inset-0 overflow-hidden bg-[#050507]"
            style={{ clipPath: `circle(${radius} at ${at})` }}
          >
            <Frame activeId={transition.to} ctx={ctx} onReplay={onReplay} />
          </div>
          <div
            className="absolute inset-0 bg-[#7E22CE]"
            style={{ maskImage: bandMask, WebkitMaskImage: bandMask }}
          />
        </div>
      )}
    </>
  )
}
