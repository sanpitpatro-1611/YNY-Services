'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { originFromEvent, prefersReducedMotion, type Origin } from '@/lib/motion'
import { PAGES } from './pages'

const PULL_RANGE = 90
const PULL_STRENGTH = 0.28
const PULL_MAX = 7

function MagneticButton({
  children,
  className,
  active,
  onActivate,
}: {
  children: ReactNode
  className: string
  active?: boolean
  onActivate: (origin: Origin) => void
}) {
  const ref = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || prefersReducedMotion()) return
      const r = el.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      if (Math.hypot(dx, dy) > PULL_RANGE) {
        el.style.transform = ''
        return
      }
      const clamp = (v: number) => Math.max(-PULL_MAX, Math.min(PULL_MAX, v * PULL_STRENGTH))
      el.style.transform = `translate(${clamp(dx)}px, ${clamp(dy)}px)`
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return (
    <button
      ref={ref}
      type="button"
      aria-current={active ? 'page' : undefined}
      onClick={(e) => onActivate(originFromEvent(e))}
      className={`transition-transform duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${className}`}
    >
      {children}
    </button>
  )
}

export function Navbar({
  activeId,
  navigate,
}: {
  activeId: string
  navigate: (id: string, origin: Origin) => void
}) {
  return (
    <header className="sticky top-0 z-20 border-b border-white/[0.06] bg-[#050507]/70 backdrop-blur-xl">
      <nav aria-label="Primary" className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
        <MagneticButton
          className="font-sans text-xl leading-none font-black tracking-tighter text-white"
          onActivate={(origin) => navigate(PAGES[0].id, origin)}
        >
          YNY
        </MagneticButton>
        <ul className="m-0 flex list-none items-center gap-3 p-0 sm:gap-8">
          {PAGES.map((page) => {
            const active = page.id === activeId
            return (
              <li key={page.id}>
                <MagneticButton
                  active={active}
                  onActivate={(origin) => navigate(page.id, origin)}
                  className={`group relative py-1 text-sm font-medium transition-colors duration-500 ease-butter hover:text-white ${active ? 'text-white' : 'text-white/60'}`}
                >
                  {page.label}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-[#A855F7] transition-transform duration-700 ease-butter ${active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}
                  />
                </MagneticButton>
              </li>
            )
          })}
        </ul>
      </nav>
    </header>
  )
}
