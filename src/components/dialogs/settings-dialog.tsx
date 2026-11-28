'use client'

import { useState } from 'react'
import { Check, RotateCcw, Settings } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog'
import { ACCENT_PRESETS, DEFAULT_ACCENT, useHudSettings } from '../../lib/hud-settings'
import { cn } from '../../lib/utils'

const HEX_PATTERN = /^#[0-9a-fA-F]{6}$/

export function SettingsDialog({ triggerClassName }: { triggerClassName?: string }) {
  const { accent, setAccent } = useHudSettings()
  const [hexDraft, setHexDraft] = useState<string | null>(null)

  const commitHex = (value: string) => {
    const normalized = value.startsWith('#') ? value : `#${value}`
    if (HEX_PATTERN.test(normalized)) setAccent(normalized.toLowerCase())
  }

  return (
    <Dialog onOpenChange={() => setHexDraft(null)}>
      <DialogTrigger render={<button type="button" className={triggerClassName} />}>
        <Settings className="size-4" aria-hidden />
        <span className="sr-only sm:not-sr-only">Settings</span>
      </DialogTrigger>
      <DialogContent className="border border-hud-line bg-hud-panel text-zinc-100 ring-0 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-hud-mono text-sm uppercase tracking-[0.2em]">Settings</DialogTitle>
          <DialogDescription className="text-zinc-400">
            Pick an accent color for the dashboard. Changes apply instantly.
          </DialogDescription>
        </DialogHeader>

        <section aria-labelledby="accent-heading" className="flex flex-col gap-3">
          <h3 id="accent-heading" className="font-hud-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
            Accent color
          </h3>
          <ul className="grid grid-cols-5 gap-2 sm:grid-cols-9">
            {ACCENT_PRESETS.map((preset) => {
              const selected = preset.value === accent.toLowerCase()
              return (
                <li key={preset.value}>
                  <button
                    type="button"
                    onClick={() => {
                      setAccent(preset.value)
                      setHexDraft(null)
                    }}
                    aria-label={preset.name}
                    aria-pressed={selected}
                    title={preset.name}
                    className={cn(
                      'flex aspect-square w-full items-center justify-center rounded-md border-2 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hud-accent',
                      selected ? 'border-white' : 'border-transparent',
                    )}
                    style={{ backgroundColor: preset.value }}
                  >
                    {selected && <Check className="size-4 text-black" aria-hidden />}
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="flex items-end gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="font-hud-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">Custom</span>
              <input
                type="color"
                value={accent}
                onChange={(e) => {
                  setAccent(e.target.value)
                  setHexDraft(null)
                }}
                className="h-10 w-14 cursor-pointer rounded-md border border-hud-line bg-transparent p-1"
              />
            </label>
            <label className="flex flex-1 flex-col gap-1.5">
              <span className="font-hud-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">Hex</span>
              <input
                type="text"
                inputMode="text"
                spellCheck={false}
                maxLength={7}
                value={hexDraft ?? accent}
                onChange={(e) => {
                  setHexDraft(e.target.value)
                  commitHex(e.target.value)
                }}
                onBlur={() => setHexDraft(null)}
                className="h-10 rounded-md border border-hud-line bg-black/60 px-3 font-hud-mono text-sm uppercase tracking-widest text-zinc-100 outline-none focus-visible:border-hud-accent"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                setAccent(DEFAULT_ACCENT)
                setHexDraft(null)
              }}
              className="flex h-10 items-center gap-2 rounded-md border border-hud-line px-3 font-hud-mono text-[11px] uppercase tracking-[0.18em] text-zinc-300 transition-colors hover:border-hud-accent hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-hud-accent"
            >
              <RotateCcw className="size-3.5" aria-hidden />
              Reset
            </button>
          </div>
        </section>
      </DialogContent>
    </Dialog>
  )
}
