'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

export const DEFAULT_ACCENT = '#c9a7ff'

export const ACCENT_PRESETS: { name: string; value: string }[] = [
  { name: 'Lilac', value: '#c9a7ff' },
  { name: 'Red', value: '#ff1f3d' },
  { name: 'Orange', value: '#ff8a1f' },
  { name: 'Amber', value: '#ffc83d' },
  { name: 'Lime', value: '#a3ff3d' },
  { name: 'Mint', value: '#3dffb4' },
  { name: 'Cyan', value: '#3dd5ff' },
  { name: 'Blue', value: '#5b8cff' },
  { name: 'Pink', value: '#ff6ec7' },
] as const

export type VideoSource =
  | { kind: 'demo' }
  | { kind: 'none' }
  | { kind: 'file'; src: string; name: string }
  | { kind: 'url'; src: string; name: string }

type HudSettings = {
  accent: string
  setAccent: (hex: string) => void
  video: VideoSource
  showDemoVideo: () => void
  hideVideo: () => void
  showVideoFile: (file: File) => void
  showVideoUrl: (raw: string) => boolean
  isSettingsOpen: boolean
  setIsSettingsOpen: (open: boolean) => void
  isVideoOpen: boolean
  setIsVideoOpen: (open: boolean) => void
}

const HudSettingsContext = createContext<HudSettings | null>(null)

export function HudSettingsProvider({ children }: { children: ReactNode }) {
  const [accent, setAccent] = useState(DEFAULT_ACCENT)
  const [video, setVideo] = useState<VideoSource>({ kind: 'demo' })
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [isVideoOpen, setIsVideoOpen] = useState(false)
  const objectUrl = useRef<string | null>(null)

  useEffect(() => {
    document.documentElement.style.setProperty('--hud-accent', accent)
  }, [accent])

  useEffect(
    () => () => {
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current)
    },
    [],
  )

  const releaseObjectUrl = useCallback(() => {
    if (objectUrl.current) {
      URL.revokeObjectURL(objectUrl.current)
      objectUrl.current = null
    }
  }, [])

  const showDemoVideo = useCallback(() => {
    releaseObjectUrl()
    setVideo({ kind: 'demo' })
  }, [releaseObjectUrl])

  const hideVideo = useCallback(() => {
    releaseObjectUrl()
    setVideo({ kind: 'none' })
  }, [releaseObjectUrl])

  const showVideoFile = useCallback((file: File) => {
    releaseObjectUrl()
    const src = URL.createObjectURL(file)
    objectUrl.current = src
    setVideo({ kind: 'file', src, name: file.name })
  }, [releaseObjectUrl])

  const showVideoUrl = useCallback(
    (raw: string) => {
      try {
        const url = new URL(raw.trim())
        if (url.protocol !== 'https:' && url.protocol !== 'http:') return false
        releaseObjectUrl()
        setVideo({ kind: 'url', src: url.toString(), name: url.hostname + url.pathname })
        return true
      } catch {
        return false
      }
    },
    [releaseObjectUrl],
  )

  const value = useMemo<HudSettings>(
    () => ({ accent, setAccent, video, showDemoVideo, hideVideo, showVideoFile, showVideoUrl, isSettingsOpen, setIsSettingsOpen, isVideoOpen, setIsVideoOpen }),
    [accent, video, showDemoVideo, hideVideo, showVideoFile, showVideoUrl, isSettingsOpen, isVideoOpen],
  )

  return <HudSettingsContext.Provider value={value}>{children}</HudSettingsContext.Provider>
}

export function useHudSettings() {
  const ctx = useContext(HudSettingsContext)
  if (!ctx) throw new Error('useHudSettings must be used within HudSettingsProvider')
  return ctx
}
