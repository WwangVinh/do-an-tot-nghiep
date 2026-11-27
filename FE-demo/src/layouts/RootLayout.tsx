import { Outlet } from 'react-router-dom'

import { AiChatPanel } from '../components/AiChatPanel'
import { FloatingContactDock } from '../components/FloatingContactDock'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { Topbar } from '../components/Topbar'

export function RootLayout() {
  return (
    <div className="min-h-dvh">
      <Topbar />
      <div className="bg-blue-950 px-4 py-1 text-center text-xs text-white">Bản demo thực hành · <a className="underline" href="/admin/">Quản trị demo</a></div>
      <Header />
      <Outlet />
      <Footer />
      <FloatingContactDock />
      <AiChatPanel />
    </div>
  )
}




