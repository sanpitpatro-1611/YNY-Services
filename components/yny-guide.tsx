import { useCallback, useEffect, useRef, useState } from 'react'
import { useYoney } from './yoney-context'

export type GuideStage = 'spotlight' | 'fading' | 'idle'

export type Mood = 'idle' | 'happy' | 'laugh' | 'wink' | 'curious' | 'ooo' | 'pout'
type FaceKey = Mood | 'talkOpen'

const DIALOGUE =
  "* Hey! I'm YoNeY — your YNY guide. We turn Zomato & Swiggy chaos into real bank profit for restaurants."

const TYPE_MS = 34
const HIDE_AFTER_TYPING_MS = 4000
const TRIGGER_HIDE_MS = 4500
const MOUTH_FRAME_MS = 140
const SHOCK_MS = 550
const POUT_MS = 4500
const CLICK_WINDOW_MS = 1500
const EXPRESSION_POOL: Mood[] = ['wink', 'curious', 'happy', 'laugh', 'ooo']
const EXPRESSION_MS: Partial<Record<Mood, number>> = {
  happy: 2000,
  wink: 1800,
  curious: 2200,
  laugh: 1400,
  ooo: 1600,
}
const SKIP_CHANCE = 0.4
const TRIGGER_NEUTRAL_CHANCE = 0.3

function pickExpression(avoid: Mood | null): Mood {
  const options = EXPRESSION_POOL.filter((m) => m !== avoid)
  return options[Math.floor(Math.random() * options.length)]
}

const COLORS: Record<string, string> = {
  P: '#A855F7',
  W: '#FFFFFF',
  L: '#C084FC',
  D: '#7E22CE',
}

type Piece = [x: number, y: number, rows: string[]]
type Rect = { x: number; y: number; w: number; h: number; fill: string }

function compile(pieces: Piece[]): Rect[] {
  const rects: Rect[] = []
  for (const [x0, y0, rows] of pieces) {
    rows.forEach((row, r) => {
      let c = 0
      while (c < row.length) {
        const ch = row[c]
        if (ch === '.') {
          c++
          continue
        }
        let end = c
        while (end + 1 < row.length && row[end + 1] === ch) end++
        rects.push({ x: x0 + c, y: y0 + r, w: end - c + 1, h: 1, fill: COLORS[ch] })
        c = end + 1
      }
    })
  }
  return rects
}

const IDLE_EYE = ['WPP', 'PPP', 'PPP', 'PPP']
const IDLE_EYES: Piece[] = [
  [6, 8, IDLE_EYE],
  [15, 8, IDLE_EYE],
]
const SMILE: Piece = [
  4,
  15,
  ['PP............PP', 'PPPPPPPPPPPPPPPP', '..PPPPPPPPPPPP..'],
]
const OPEN_EYE = ['PPPP', 'P..P', 'P..P', 'PPPP']
const ARCH_EYE = ['.PPP.', 'PP.PP', 'P...P']
const POUT_EYE = ['PPP', 'PPP']

const FACES: Record<FaceKey, { eyes: Rect[]; mouth: Rect[]; extra: Rect[] }> = {
  idle: { eyes: compile(IDLE_EYES), mouth: compile([SMILE]), extra: [] },
  talkOpen: {
    eyes: compile(IDLE_EYES),
    mouth: compile([
      [
        6,
        14,
        ['PPPPPPPPPPPP', 'PLLLLLLLLLLP', 'PLLLLLLLLLLP', '.PLLLLLLLLP.', '..PPPPPPPP..'],
      ],
    ]),
    extra: [],
  },
  happy: {
    eyes: compile([
      [5, 9, ARCH_EYE],
      [14, 9, ARCH_EYE],
    ]),
    mouth: compile([
      [
        4,
        14,
        [
          'PWWWWWWWWWWWWWWP',
          '.PLLLLLLLLLLLLP.',
          '..PLLLLLLLLLLP..',
          '...PPPPPPPPPP...',
        ],
      ],
    ]),
    extra: compile([
      [3, 12, ['W']],
      [20, 12, ['W']],
    ]),
  },
  laugh: {
    eyes: compile([
      [5, 8, ['PP..', '.PP.', '..PP', '.PP.', 'PP..']],
      [15, 8, ['..PP', '.PP.', 'PP..', '.PP.', '..PP']],
    ]),
    mouth: compile([
      [
        4,
        14,
        [
          'PWWWWWWWWWWWWWWP',
          'PLLLLLLLLLLLLLLP',
          '.PLLLLLLLLLLLLP.',
          '..PLLLLLLLLLLP..',
          '...PPPPPPPPPP...',
        ],
      ],
    ]),
    extra: [],
  },
  wink: {
    eyes: compile([
      [6, 8, IDLE_EYE],
      [14, 10, ['PPPPP']],
    ]),
    mouth: compile([
      [
        4,
        14,
        ['..............PP', 'PP.........PPPPP', '.PPPPPPPPPPPP...'],
      ],
    ]),
    extra: [],
  },
  curious: {
    eyes: compile(IDLE_EYES),
    mouth: compile([[13, 15, ['PPP', 'P.P', 'PPP']]]),
    extra: compile([[14, 5, ['..PPP', 'PPP..']]]),
  },
  ooo: {
    eyes: compile([
      [5, 8, OPEN_EYE],
      [15, 8, OPEN_EYE],
    ]),
    mouth: compile([[10.5, 15, ['LLL', 'L.L', 'LLL']]]),
    extra: [],
  },
  pout: {
    eyes: compile([
      [6, 9, POUT_EYE],
      [15, 9, POUT_EYE],
    ]),
    mouth: compile([[6, 15, ['...DD..DD...', '.DD..DD..DD.', 'D..........D']]]),
    extra: compile([
      [5, 6, ['PP..', '.PP.', '..PP']],
      [15, 6, ['..PP', '.PP.', 'PP..']],
    ]),
  },
}

function Pixels({ rects }: { rects: Rect[] }) {
  return (
    <>
      {rects.map((r) => (
        <rect key={`${r.x},${r.y},${r.w}`} x={r.x} y={r.y} width={r.w} height={r.h} fill={r.fill} />
      ))}
    </>
  )
}

export function YnyGuide({ stage }: { stage: GuideStage }) {
  const { register, getBrief } = useYoney()
  const [mood, setMood] = useState<Mood>(stage === 'idle' ? 'idle' : 'ooo')
  const [dialogue, setDialogue] = useState(DIALOGUE)
  const [speaking, setSpeaking] = useState(false)
  const [typed, setTyped] = useState(0)
  const [boxOpen, setBoxOpen] = useState(false)
  const [mouthOpen, setMouthOpen] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [look, setLook] = useState({ x: 0, y: 0 })
  const [glance, setGlance] = useState({ x: 0, y: 0 })
  const lastExpression = useRef<Mood | null>(null)
  const clicks = useRef<number[]>([])
  const started = useRef(false)
  const moodRef = useRef<Mood>(mood)
  const hideMs = useRef(HIDE_AFTER_TYPING_MS)
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    moodRef.current = mood
  }, [mood])

  const speak = useCallback((text: string, hideAfter = HIDE_AFTER_TYPING_MS) => {
    clearTimeout(hideTimer.current)
    hideMs.current = hideAfter
    setDialogue(text)
    setTyped(0)
    setBoxOpen(true)
    setSpeaking(true)
  }, [])

  const varied = useCallback((requested: Mood): Mood => {
    if (requested === 'idle' || requested === 'pout') return requested
    let next: Mood = requested
    if (Math.random() < TRIGGER_NEUTRAL_CHANCE) next = 'idle'
    else if (requested === lastExpression.current) next = pickExpression(lastExpression.current)
    if (next !== 'idle') lastExpression.current = next
    return next
  }, [])

  const trigger = useCallback(
    (text: string, requested: Mood) => {
      if (moodRef.current === 'pout') return
      const next = varied(requested)
      moodRef.current = next
      setMood(next)
      speak(text, TRIGGER_HIDE_MS)
    },
    [speak, varied],
  )

  const react = useCallback(
    (requested: Mood) => {
    if (moodRef.current === 'pout') return
    const next = varied(requested)
    moodRef.current = next
    clearTimeout(hideTimer.current)
    setSpeaking(false)
    setBoxOpen(false)
    setMood(next)
    },
    [varied],
  )
  
  useEffect(() => register({ trigger, react }), [register, trigger, react])

  useEffect(() => () => clearTimeout(hideTimer.current), [])

  useEffect(() => {
    if (stage === 'spotlight') {
      const t = setTimeout(() => setMood((m) => (m === 'ooo' ? 'happy' : m)), SHOCK_MS)
      return () => clearTimeout(t)
    }
    if (stage === 'fading') setMood((m) => (m === 'ooo' ? 'happy' : m))
  }, [stage])

  useEffect(() => {
    if (stage !== 'idle' || started.current) return
    started.current = true
    setMood('idle')
    speak(DIALOGUE)
  }, [stage, speak])

  useEffect(() => {
    if (!speaking) return
    const id = setInterval(() => setTyped((n) => Math.min(n + 1, dialogue.length)), TYPE_MS)
    return () => clearInterval(id)
  }, [speaking, dialogue])

  useEffect(() => {
    if (!speaking || typed < dialogue.length) return
    setSpeaking(false)
    hideTimer.current = setTimeout(() => setBoxOpen(false), hideMs.current)
  }, [speaking, typed, dialogue])

  useEffect(() => {
    if (!speaking) return
    const id = setInterval(() => setMouthOpen((o) => !o), MOUTH_FRAME_MS)
    return () => clearInterval(id)
  }, [speaking])

  const roaming = stage === 'idle' && !speaking
  useEffect(() => {
    if (!roaming) return
    if (mood === 'idle') {
      let timer: ReturnType<typeof setTimeout>
      let glanceTimer: ReturnType<typeof setTimeout> | undefined
      const schedule = () => {
        timer = setTimeout(
          () => {
            if (Math.random() < SKIP_CHANCE) {
              setGlance({ x: Math.round(Math.random() * 2 - 1), y: Math.round(Math.random() * 2 - 1) })
              glanceTimer = setTimeout(() => setGlance({ x: 0, y: 0 }), 900)
              schedule()
              return
            }
            const next = pickExpression(lastExpression.current)
            lastExpression.current = next
            setMood(next)
          },
          3200 + Math.random() * 5800,
        )
      }
      schedule()
      return () => {
        clearTimeout(timer)
        clearTimeout(glanceTimer)
        setGlance({ x: 0, y: 0 })
      }
    }
    const duration = EXPRESSION_MS[mood]
    if (duration) {
      const t = setTimeout(() => setMood('idle'), duration * (0.8 + Math.random() * 0.6))
      return () => clearTimeout(t)
    }
  }, [roaming, mood])

  useEffect(() => {
    if (mood !== 'pout') return
    const t = setTimeout(() => setMood('idle'), POUT_MS)
    return () => clearTimeout(t)
  }, [mood])

  const handleClick = () => {
    if (stage !== 'idle' || moodRef.current === 'pout') return
    const now = Date.now()
    clicks.current = [...clicks.current.filter((t) => now - t < CLICK_WINDOW_MS), now]
    if (clicks.current.length >= 3) {
      clicks.current = []
      moodRef.current = 'pout'
      clearTimeout(hideTimer.current)
      setSpeaking(false)
      setBoxOpen(false)
      setMood('pout')
      return
    }
    if (!speaking) {
      setMood('idle')
      speak(getBrief() || DIALOGUE)
    }
  }

  const handlePointerEnter = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') setHovered(true)
  }

  const handlePointerLeave = () => {
    setHovered(false)
    setLook({ x: 0, y: 0 })
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    const snap = (v: number) => (Math.abs(v) < 0.2 ? 0 : Math.sign(v))
    const x = snap((e.clientX - (r.left + r.width / 2)) / (r.width / 2))
    const y = snap((e.clientY - (r.top + r.height / 2)) / (r.height / 2))
    setLook((p) => (p.x === x && p.y === y ? p : { x, y }))
  }

  const excited = hovered && stage === 'idle'
  const face: Mood = excited && mood === 'idle' && !speaking ? 'happy' : mood
  const { eyes, mouth: restingMouth, extra } = FACES[face]
  const talking = speaking && mouthOpen && face !== 'pout' && face !== 'laugh'
  const mouth = talking ? FACES.talkOpen.mouth : restingMouth
  const animateEyes = face === 'idle'
  const eyesLook = excited && face !== 'pout' && face !== 'laugh' ? look : face === 'idle' ? glance : { x: 0, y: 0 }
  const finished = boxOpen && !speaking && typed >= dialogue.length

  return (
    <>
      <div
        className={`fixed right-6 bottom-[152px] z-40 w-[310px] max-w-[calc(100vw-3rem)] transition-[opacity,visibility] duration-500 ${boxOpen ? 'visible opacity-100' : 'invisible opacity-0'}`}
      >
        <div className="rounded-2xl border border-white/15 bg-[#050507]/90 shadow-[0_20px_60px_-20px_rgba(168,85,247,0.55)] backdrop-blur-xl">
          <div>
            <div className="px-4 py-3">
              <p aria-hidden="true" className="relative font-mono text-sm leading-relaxed text-white">
                <span className="invisible">{dialogue}</span>
                <span className="absolute inset-0">
                  {dialogue.slice(0, typed)}
                  {speaking && (
                    <span className="ml-0.5 inline-block h-[0.9em] w-[0.5em] translate-y-[0.1em] bg-white" />
                  )}
                </span>
              </p>
              <span role="status" className="sr-only">
                {finished ? dialogue : ''}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div
        className="yny-face yny-monitor fixed right-6 bottom-4 z-40 size-[136px]"
        data-hover={excited}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onPointerMove={handlePointerMove}
      >
        <button
          type="button"
          onClick={handleClick}
          aria-label="YoNeY, your YNY guide. Press to hear a summary of this page."
          className="absolute inset-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <span
            aria-hidden="true"
            className={`absolute inset-0 rounded-[28px] border transition-[border-color,box-shadow,background-color] duration-700 ease-butter ${excited ? 'border-[#A855F7] shadow-[0_0_40px_-8px_rgba(168,85,247,0.7)]' : 'border-white/15 shadow-[0_12px_40px_-16px_rgba(168,85,247,0.5)]'} bg-[#0C0C12]`}
          />
          <span
            aria-hidden="true"
            className="absolute inset-3 flex items-center justify-center overflow-hidden rounded-2xl bg-[#050507]"
          >
            <span
              className={`block ${face === 'laugh' ? 'yny-face-laugh' : ''}`}
              style={{
                transform: face === 'pout' ? 'translateY(8px)' : undefined,
                transition: 'transform 240ms steps(4, end)',
              }}
            >
              <svg
                width={84}
                height={84}
                viewBox="0 0 24 24"
                shapeRendering="crispEdges"
                className="block overflow-visible"
              >
                <g transform={`translate(${eyesLook.x} ${eyesLook.y})`}>
                  <g className={animateEyes ? 'yny-eyes-bounce' : undefined}>
                    <g className={animateEyes ? 'yny-eyes-blink' : undefined}>
                      <Pixels rects={eyes} />
                    </g>
                  </g>
                </g>
                <Pixels rects={mouth} />
                <Pixels rects={extra} />
              </svg>
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={handleClick}
          aria-label="Brief: hear a summary of this page again"
          className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-white/15 bg-[#0C0C12] px-3 py-1 text-[10px] leading-none font-semibold whitespace-nowrap text-[#C084FC] transition-colors duration-500 ease-butter hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Brief
        </button>
      </div>
    </>
  )
}
