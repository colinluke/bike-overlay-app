import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { HudSettingsProvider } from './lib/hud-settings'
import { SensorsProvider } from './lib/ble/sensors'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HudSettingsProvider>
      <SensorsProvider>
        <App />
      </SensorsProvider>
    </HudSettingsProvider>
  </StrictMode>,
)
