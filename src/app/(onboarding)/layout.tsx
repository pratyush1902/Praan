'use client'

import { LogOut } from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import Logo from '@/components/dashboard/Logo'

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  const { signOut } = useAuth()

  return (
    <div 
      className="min-h-screen relative flex flex-col"
      style={{
        background: 'radial-gradient(circle at top right, #eef2f7 0%, #cbd5e1 100%)',
        fontFamily: 'system-ui, sans-serif'
      }}
    >
      {/* Elegant Header */}
      <header className="relative z-10 border-b border-white/60 backdrop-blur-md bg-white/45 py-4 px-6 md:px-12 flex items-center justify-between">
        <Link href="/">
          <Logo width="auto" />
        </Link>

        <button
          onClick={() => signOut()}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white/50 hover:bg-rose-50 hover:border-rose-300 text-slate-500 hover:text-rose-600 text-xs font-bold transition-all duration-300 cursor-pointer active:scale-95">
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
