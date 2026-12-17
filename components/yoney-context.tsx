'use client'

import { createContext, useContext, useMemo, useRef, type ReactNode } from 'react'

export type YoneyMood = 'idle' | 'happy' | 'laugh' | 'wink' | 'curious' | 'ooo' | 'pout'

export type YoneyController = {
  trigger: (text: string, mood: YoneyMood) => void
  react: (mood: YoneyMood) => void
}

type YoneyApi = {
  triggerYoNeY: (text: string, mood: YoneyMood) => void
  reactYoNeY: (mood: YoneyMood) => void
  setBrief: (text: string) => void
  getBrief: () => string
  register: (controller: YoneyController) => () => void
}

const YoneyContext = createContext<YoneyApi | null>(null)

export function YoneyProvider({ children }: { children: ReactNode }) {
  const controller = useRef<YoneyController | null>(null)
  const brief = useRef('')

  const api = useMemo<YoneyApi>(
    () => ({
      triggerYoNeY: (text, mood) => controller.current?.trigger(text, mood),
      reactYoNeY: (mood) => controller.current?.react(mood),
      setBrief: (text) => {
        brief.current = text
      },
      getBrief: () => brief.current,
      register: (next) => {
        controller.current = next
        return () => {
          if (controller.current === next) controller.current = null
        }
      },
    }),
    [],
  )

  return <YoneyContext.Provider value={api}>{children}</YoneyContext.Provider>
}

export function useYoney() {
  const api = useContext(YoneyContext)
  if (!api) throw new Error('useYoney must be used inside <YoneyProvider>')
  return api
}
