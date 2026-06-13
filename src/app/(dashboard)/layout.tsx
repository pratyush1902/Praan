'use client'

import { usePathname } from 'next/navigation'
import Sidebar from '@/components/dashboard/Sidebar'
import Header from '@/components/dashboard/Header'
import BottomNav from '@/components/dashboard/BottomNav'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isUserPath = pathname.startsWith('/user')

  if (isUserPath) {
    return (
      <div 
        className="flex flex-col min-h-screen overflow-x-hidden relative"
        style={{
          background: 'radial-gradient(circle at top right, #eef2f7 0%, #cbd5e1 100%)',
          fontFamily: 'system-ui, sans-serif'
        }}
      >
        {/* Top spacer on desktop to clear fixed floating top header */}
        <div className="hidden md:block h-24" />
        
        <main className="flex-1 overflow-y-auto px-4 py-8 md:px-8 max-w-6xl w-full mx-auto pb-28 md:pb-16 relative z-10">
          {children}
        </main>
        
        <BottomNav />
      </div>
    )
  }

  // Preserve original sidebar and header for doctor and admin portals
  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg-base)' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header pathname={pathname} />
        <main className="flex-1 overflow-y-auto p-6 grid-bg">
          {children}
        </main>
      </div>
    </div>
  )
}
