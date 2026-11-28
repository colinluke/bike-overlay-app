'use client'

import { useMemo } from 'react'
import { liveValue, useSensors } from '../lib/ble/sensors'
import { useRideData, TOTAL_SECONDS } from '../lib/ride-data'
import { BackgroundFeed } from './hud/background-feed'
import { CadenceCard } from './hud/cadence-card'
import { ElapsedCard } from './hud/elapsed-card'
import { HeartRateCard } from './hud/heart-rate-card'
import { ProgressTrack } from './hud/progress-track'
import { SpeedCard } from './hud/speed-card'
import { TopBar } from './hud/top-bar'

const DEMO_START_SECONDS = 725

export function CyclingHud() {
  const { slots } = useSensors()
  const live = useMemo(
    () => ({
      hr: liveValue(slots.hrm),
      speed: liveValue(slots.speed),
      cadence: liveValue(slots.cadence),
    }),
    [slots.hrm, slots.speed, slots.cadence],
  )
  const { elapsed, hr, cadence, speed } = useRideData(DEMO_START_SECONDS, live)

  return (
    <main className="relative min-h-dvh w-full bg-black text-zinc-100 lg:h-dvh lg:overflow-hidden">
      <BackgroundFeed />

      <div className="relative z-10 grid min-h-dvh grid-rows-[auto_1fr_auto] gap-3 p-3 sm:gap-4 sm:p-5 lg:h-full lg:min-h-0">
        <TopBar />

        <div className="grid min-h-0 grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-12 lg:grid-rows-2">
          <div className="grid min-h-0 lg:col-span-5 lg:row-span-1">
            <HeartRateCard hr={hr} />
          </div>
          <div className="grid min-h-0 lg:col-span-7 lg:row-span-2">
            <SpeedCard speed={speed} />
          </div>
          <div className="grid min-h-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:col-span-5 lg:row-span-1">
            <CadenceCard cadence={cadence} />
            <ElapsedCard elapsed={elapsed} remaining={TOTAL_SECONDS - elapsed} />
          </div>
        </div>

        <ProgressTrack elapsed={elapsed} />
      </div>
    </main>
  )
}
