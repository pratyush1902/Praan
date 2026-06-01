'use client'

import { Activity, LogOut } from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  const { signOut } = useAuth()

  return (
    <div className="min-h-screen grid-bg relative flex flex-col">
      {/* Glow orbs */}
      <div className="glow-orb glow-orb-cyan w-[500px] h-[500px] -top-32 -left-32 opacity-40 pointer-events-none" />
      <div className="glow-orb glow-orb-purple w-[400px] h-[400px] -bottom-20 -right-20 opacity-30 pointer-events-none" />

      {/* Elegant Header */}
      <header className="relative z-10 border-b border-[#1E3A5F]/40 backdrop-blur-md bg-[#050B18]/50 py-4 px-6 md:px-12 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105"
            style={{ background: 'var(--grad-primary)' }}>
            <Activity className="w-4.5 h-4.5 text-[#050B18]" />
          </div>
          <span className="font-bold text-xl tracking-tight text-[var(--text-primary)]">
            Praan
          </span>
        </Link>

        <button
          onClick={() => signOut()}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#1E3A5F]/50 bg-[#0D1626]/40 hover:bg-red-500/10 hover:border-red-500/30 text-[var(--text-muted)] hover:text-red-400 text-xs font-semibold tracking-wide transition-all duration-300 cursor-pointer active:scale-95">
          <LogOut className="w-3.5 h-3.5" />
          <span>Exit Session</span>
        </button>
      </header>

      {/* Main Container */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-3xl">
          {children}
        </div>
      </main>
    </div>
  )
}
