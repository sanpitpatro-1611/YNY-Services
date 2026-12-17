'use client'

import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '@/lib/motion'
import { BACKDROPS, type BackdropConfig, type BackdropEffect, type SectionId } from './backdrops'

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.9'/%3E%3C/svg%3E\")"

function Aurora() {
  return (
    <>
      <div
        className="yny-aurora-a absolute -top-1/4 -left-1/4 size-[70%]"
        style={{ background: 'radial-gradient(closest-side, rgba(126,34,206,0.35), transparent)' }}
      />
      <div
        className="yny-aurora-b absolute -right-1/4 top-0 size-[65%]"
        style={{ background: 'radial-gradient(closest-side, rgba(168,85,247,0.22), transparent)' }}
      />
      <div
        className="yny-aurora-c absolute -bottom-1/3 left-1/4 size-[60%]"
        style={{ background: 'radial-gradient(closest-side, rgba(88,28,135,0.4), transparent)' }}
      />
    </>
  )
}

function Effect({ kind }: { kind: BackdropEffect }) {
  switch (kind) {
    case 'aurora':
      return <Aurora />
    case 'glass':
      return <div className="absolute inset-0 bg-white/[0.03] backdrop-blur-2xl" />
    case 'grain':
      return (
        <div
          className="absolute inset-0 opacity-[0.07] mix-blend-overlay"
          style={{ backgroundImage: GRAIN }}
        />
      )
    case 'vignette':
      return (
        <div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(ellipse at center, transparent 35%, #050507 100%)' }}
        />
      )
  }
}

function BackdropImage({ config }: { config: BackdropConfig }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const { parallax = 0 } = config

  useEffect(() => {
    const wrap = wrapRef.current
    const host = wrap?.parentElement
    if (!wrap || !host || !parallax || prefersReducedMotion()) return
    let raf = 0
    let current = 0
    let target = 0
    const measure = () => {
      const r = host.getBoundingClientRect()
      const progress = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight
      target = Math.max(-1, Math.min(1, progress)) * -parallax
    }
    const step = () => {
      current += (target - current) * 0.08
      wrap.style.transform = `translate3d(0, ${current.toFixed(2)}px, 0)`
      raf = Math.abs(target - current) > 0.05 ? requestAnimationFrame(step) : 0
    }
    const onScroll = () => {
      measure()
      if (!raf) raf = requestAnimationFrame(step)
    }
    measure()
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [parallax])

  return (
    <>
      <div ref={wrapRef} className="absolute -inset-[8%] will-change-transform">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={config.image}
          alt=""
          loading="lazy"
          decoding="async"
          className="size-full object-cover"
          style={{ opacity: config.imageOpacity ?? 0.6, filter: config.imageBlur ? `blur(${config.imageBlur}px)` : undefined }}
        />
      </div>
      <div
        className="absolute inset-0"
        style={{ backgroundColor: config.tint ?? '#050507', opacity: config.tintOpacity ?? 0.45 }}
      />
    </>
  )
}

export function Backdrop({ id }: { id: SectionId }) {
  const config: BackdropConfig = BACKDROPS[id]
  if (!config.image && !config.effects?.length) return null
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {config.image && <BackdropImage config={config} />}
      {config.effects?.map((kind) => <Effect key={kind} kind={kind} />)}
    </div>
  )
}
