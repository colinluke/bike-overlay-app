'use client'

import { HudSettingsProvider } from './lib/hud-settings'
import { SensorsProvider } from './lib/ble/sensors'
import { CyclingHud } from './components/cycling-hud'

export default function App() {
  return (
    <HudSettingsProvider>
      <SensorsProvider>
        <CyclingHud />
      </SensorsProvider>
    </HudSettingsProvider>
  )
}
