'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  HeartPulse,
  Sparkles,
  Target,
  User
} from 'lucide-react'
import Logo from '@/components/dashboard/Logo'

export default function BottomNav() {
  const pathname = usePathname()

  const navItems = [
    { label: 'Dashboard', href: '/user/dashboard', icon: LayoutDashboard },
    { label: 'Track', href: '/user/track', icon: HeartPulse },
    { label: 'Insights', href: '/user/insights', icon: Sparkles },
    { label: 'Goals', href: '/user/goals', icon: Target },
    { label: 'Profile', href: '/user/profile', icon: User },
  ]

  return (
    <>
      {/* Mobile & Tablet Bottom Navigation Bar */}
      <nav 
        className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-md z-45 rounded-2xl border border-[var(--border)] px-4 py-2.5 flex items-center justify-around transition-all"
        style={{
          background: 'rgba(255, 255, 255, 0.75)',
          backdropFilter: 'blur(20px)',
          boxShadow: '0 8px 32px 0 rgba(148, 163, 184, 0.15)',
          borderColor: 'rgba(255, 255, 255, 0.6)'
        }}
      >
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center gap-1 cursor-pointer select-none py-1 px-3.5 transition-all rounded-xl"
              style={{
                color: isActive ? 'var(--brand-green)' : 'var(--text-muted)'
              }}
            >
              <Icon className="w-5 h-5 transition-transform active:scale-90" />
              <span className="text-[10px] font-bold tracking-tight">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Desktop Top Navigation Bar (No sidebar layout) */}
      <nav 
        className="hidden md:flex fixed top-4 left-1/2 -translate-x-1/2 w-[90%] max-w-5xl z-45 rounded-2xl border border-[var(--border)] px-6 py-3 items-center justify-between transition-all"
        style={{
          background: 'rgba(255, 255, 255, 0.55)',
          backdropFilter: 'blur(24px)',
          boxShadow: '0 8px 32px 0 rgba(148, 163, 184, 0.12)',
          borderColor: 'rgba(255, 255, 255, 0.6)'
        }}
      >
        {/* Brand logo in top-nav */}
        <Logo />

        {/* Tab links */}
        <div className="flex items-center gap-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold transition-all border border-transparent"
                style={{
                  color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
                  background: isActive ? 'rgba(255, 255, 255, 0.8)' : 'transparent',
                  borderColor: isActive ? 'rgba(255, 255, 255, 0.5)' : 'transparent',
                  boxShadow: isActive ? '0 4px 16px 0 rgba(148, 163, 184, 0.08)' : 'none'
                }}
              >
                <Icon className="w-4 h-4" style={{ color: isActive ? 'var(--brand-green)' : 'inherit' }} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </div>
      </nav>
    </>
  )
}
