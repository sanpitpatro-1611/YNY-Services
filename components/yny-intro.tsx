'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { SiteShell } from './site/site-shell'
import { YnyGuide } from './yny-guide'
import { YoneyProvider } from './yoney-context'

type Phase = 'curtain' | 'spotlight' | 'fading' | 'idle'

const LOAD_START_MS = 1700
const LOAD_MS = 3600
const HOLD_MS = 700
const LIFT_MS = 900
const FACE_FADE_MS = 1200
const SPOTLIGHT_FADE_MS = 450

const VB_W = 640
const VB_H = 220
const WORD_BASELINE = 180
const WATER_EMPTY_Y = 200
const WATER_FULL_Y = 8

const WAVES = [
  { length: 360, amp: 15, phase: 0, fill: '#FFFFFF', opacity: 1, seconds: 6, reverse: false },
  { length: 260, amp: 12, phase: 1.6, fill: '#E9D5FF', opacity: 0.9, seconds: 4.2, reverse: true },
  { length: 320, amp: 10, phase: 3.1, fill: '#C084FC', opacity: 0.7, seconds: 5, reverse: false },
] as const

function buildWavePath(length: number, amp: number, phase: number) {
  const width = VB_W + length
  let d = ''
  for (let x = 0; x <= width; x += 8) {
    const y = amp * Math.sin((2 * Math.PI * x) / length + phase)
    d += `${x === 0 ? 'M' : 'L'}${x} ${y.toFixed(2)} `
  }
  return `${d}L${width} ${VB_H + 40} L0 ${VB_H + 40} Z`
}

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

function WaveWordmark({ progress }: { progress: number }) {
  const waterY = WATER_EMPTY_Y - progress * (WATER_EMPTY_Y - WATER_FULL_Y)
  const paths = useMemo(() => WAVES.map((w) => buildWavePath(w.length, w.amp, w.phase)), [])
  const textProps = {
    x: VB_W / 2,
    y: WORD_BASELINE,
    textAnchor: 'middle' as const,
    fontSize: 220,
    fontWeight: 900,
    letterSpacing: -8,
    fontFamily: 'var(--font-geist-mono), ui-monospace, monospace',
  }

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${VB_W} ${VB_H}`}
      className="w-[min(40rem,86vw)] overflow-visible"
    >
      <defs>
        <clipPath id="yny-letters">
          <text {...textProps}>YNY</text>
        </clipPath>
      </defs>
      <text {...textProps} fill="#3B0764">
        YNY
      </text>
      <g clipPath="url(#yny-letters)">
        <g style={{ transform: `translateY(${waterY}px)` }}>
          {WAVES.map((w, i) => (
            <path
              key={w.length}
              d={paths[i]}
              fill={w.fill}
              fillOpacity={w.opacity}
              className="yny-wave"
              style={
                {
                  '--wave-l': w.length,
                  animationDuration: `${w.seconds}s`,
                  animationDirection: w.reverse ? 'reverse' : 'normal',
                } as React.CSSProperties
              }
            />
          ))}
        </g>
      </g>
    </svg>
  )
}

const ARROW_ROWS = [
  '....XXXX....',
  '....XXXX....',
  '....XXXX....',
  '....XXXX....',
  '....XXXX....',
  '....XXXX....',
  '....XXXX....',
  'XXXXXXXXXXXX',
  '.XXXXXXXXXX.',
  '..XXXXXXXX..',
  '...XXXXXX...',
  '....XXXX....',
  '.....XX.....',
]

function PixelArrow() {
  const { fill, outline } = useMemo(() => {
    const filled = new Set<string>()
    ARROW_ROWS.forEach((row, y) =>
      [...row].forEach((c, x) => {
        if (c === 'X') filled.add(`${x},${y}`)
      }),
    )
    const edge = new Set<string>()
    filled.forEach((key) => {
      const [x, y] = key.split(',').map(Number)
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const k = `${x + dx},${y + dy}`
        if (!filled.has(k)) edge.add(k)
      }
    })
    const toPoints = (s: Set<string>) =>
      [...s].map((k) => k.split(',').map(Number) as [number, number])
    return { fill: toPoints(filled), outline: toPoints(edge) }
  }, [])

  return (
    <svg
      aria-hidden="true"
      width={48}
      height={52}
      viewBox="-1 -1 14 15"
      shapeRendering="crispEdges"
    >
      {outline.map(([x, y]) => (
        <rect key={`o${x},${y}`} x={x} y={y} width={1} height={1} fill="#A855F7" />
      ))}
      {fill.map(([x, y]) => (
        <rect key={`f${x},${y}`} x={x} y={y} width={1} height={1} fill="#FFFFFF" />
      ))}
    </svg>
  )
}

export function YnyIntro() {
  const [run, setRun] = useState(0)
  const [phase, setPhase] = useState<Phase>('curtain')
  const [progress, setProgress] = useState(0)
  const [lifting, setLifting] = useState(false)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }, [])

  const dismissSpotlight = useCallback(() => {
    setPhase((p) => (p === 'spotlight' ? 'fading' : p))
  }, [])

  useEffect(() => {
    let raf = 0
    let startedAt = 0

    const tick = (now: number) => {
      if (!startedAt) startedAt = now
      const t = Math.min((now - startedAt) / LOAD_MS, 1)
      setProgress(easeInOut(t))
      if (t < 1) {
        raf = requestAnimationFrame(tick)
        return
      }
      timers.current.push(
        setTimeout(() => setLifting(true), HOLD_MS),
        setTimeout(() => setPhase('spotlight'), HOLD_MS + LIFT_MS),
      )
    }

    timers.current.push(setTimeout(() => (raf = requestAnimationFrame(tick)), LOAD_START_MS))

    return () => {
      cancelAnimationFrame(raf)
      clearTimers()
    }
  }, [run, clearTimers])

  useEffect(() => {
    if (phase !== 'spotlight') return
    const t = setTimeout(dismissSpotlight, FACE_FADE_MS)
    return () => clearTimeout(t)
  }, [phase, dismissSpotlight])

  useEffect(() => {
    if (phase !== 'fading') return
    const t = setTimeout(() => setPhase('idle'), SPOTLIGHT_FADE_MS)
    return () => clearTimeout(t)
  }, [phase])

  const replay = () => {
    clearTimers()
    setProgress(0)
    setLifting(false)
    setPhase('curtain')
    setRun((r) => r + 1)
  }

  const showSpotlight = phase === 'spotlight' || phase === 'fading'

  return (
    <YoneyProvider>
      <main className="relative min-h-screen bg-[#050507] font-mono text-white">
        <SiteShell key={`site-${run}`} onReplay={replay} />

      {phase === 'curtain' && (
        <div
          key={`curtain-${run}`}
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-[#7E22CE] ${lifting ? 'yny-curtain-up' : ''}`}
        >
          <div className={`flex flex-col items-center gap-8 ${lifting ? 'yny-content-up' : ''}`}>
            <div className="yny-word-in">
              <WaveWordmark progress={progress} />
            </div>
            <div className="yny-bar-in h-[3px] w-[min(22rem,70vw)] bg-[#581C87]">
              <div className="h-full bg-white" style={{ width: `${progress * 100}%` }} />
            </div>
          </div>
        </div>
      )}

      {phase !== 'curtain' && <YnyGuide key={`guide-${run}`} stage={phase} />}

      {showSpotlight && (
        <div
          key={`spot-${run}`}
          className={phase === 'fading' ? 'yny-spotlight-out' : 'yny-spotlight-in'}
        >
          <button
            type="button"
            aria-label="Dismiss guide introduction"
            onClick={dismissSpotlight}
            className="fixed inset-0 z-30 cursor-default bg-black/75"
          />
          <div className="pointer-events-none fixed right-[68px] bottom-[156px] z-40">
            <PixelArrow />
          </div>
        </div>
      )}
      </main>
    </YoneyProvider>
  )
}
