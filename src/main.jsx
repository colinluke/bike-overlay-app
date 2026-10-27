import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { CyclingDataProvider } from './context/CyclingDataContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CyclingDataProvider>
      <App />
    </CyclingDataProvider>
  </StrictMode>,
)
