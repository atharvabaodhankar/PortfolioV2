import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import './index.css'
import App from './App.jsx'

// The build prerenders per-page head tags for crawlers (scripts/seo-plugin.js). Drop them now so the
// tags react-helmet-async renders are the only copies once the app is running.
document.head.querySelectorAll('[data-rh="true"]').forEach((node) => node.remove())

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </StrictMode>,
)
