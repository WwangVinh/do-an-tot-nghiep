import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { AppProviders } from './app/providers/AppProviders'
import App from './App'
import { initThemeMode, startSystemThemeWatcher } from './app/theme/themeStore'
import { setAuth } from './app/auth/authStore'

// Apply theme before React mounts (avoid flash)
initThemeMode()
startSystemThemeWatcher()
setAuth({ token: 'local-demo', user: { userId: 1, username: 'admin', role: 'Admin', showroomId: null } })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProviders>
      <App />
    </AppProviders>
  </StrictMode>,
)

