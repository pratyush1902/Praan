'use client'

import { Bell, Search, Moon } from 'lucide-react'
import { useUser } from '@/hooks/useUser'
import { getInitials } from '@/lib/utils/helpers'
import { UserRole } from '@/lib/types'

const pageTitles: Record<string, string> = {
  '/user/dashboard': 'Dashboard',
  '/user/appointments': 'My Appointments',
  '/user/records': 'Medical Records',
  '/user/metrics': 'Health Metrics',
  '/user/profile': 'My Profile',
  '/doctor/dashboard': 'Dashboard',
  '/doctor/patients': 'My Patients',
  '/doctor/appointments': 'Appointment Schedule',
  '/doctor/analytics': 'Analytics',
  '/doctor/profile': 'Doctor Profile',
  '/admin/dashboard': 'Dashboard',
  '/admin/users': 'User Management',
  '/admin/doctors': 'Doctor Management',
  '/admin/analytics': 'Analytics',
  '/admin/settings': 'Platform Settings',
}

const roleColors: Record<UserRole, string> = {
  user: 'var(--cyan)',
  doctor: 'var(--purple)',
  admin: 'var(--success)',
}

interface HeaderProps {
  pathname: string
}

export default function Header({ pathname }: HeaderProps) {
  const { profile } = useUser()
  const role = (profile?.role ?? 'user') as UserRole
  const title = pageTitles[pathname] ?? 'Praan'
  const accentColor = roleColors[role]

  return (
    <header className="flex items-center justify-between px-6 py-4 shrink-0"
      style={{
        background: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border)',
        backdropFilter: 'blur(12px)',
      }}>
      {/* Page title */}
      <div>
        <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>{title}</h2>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2">
        {/* Search */}
        <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-lg text-sm"
          style={{
            background: 'var(--bg-surface-2)',
            border: '1px solid var(--border)',
            color: 'var(--text-muted)',
            minWidth: '200px',
          }}>
          <Search className="w-4 h-4 shrink-0" />
          <span className="text-sm">Quick search...</span>
          <kbd className="ml-auto text-xs px-1.5 py-0.5 rounded"
            style={{ background: 'var(--bg-surface-3)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
            ⌘K
          </kbd>
        </div>

        {/* Notifications */}
        <button
          id="notifications-btn"
          className="relative w-9 h-9 rounded-lg flex items-center justify-center transition-all hover:scale-105"
          style={{ background: 'var(--bg-surface-2)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
            style={{ background: accentColor, boxShadow: `0 0 6px ${accentColor}` }} />
        </button>

        {/* Avatar */}
        <div className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold cursor-pointer transition-all hover:scale-105"
          style={{
            background: 'var(--cyan-glow)',
            color: accentColor,
            border: `1px solid ${accentColor}44`,
          }}>
          {getInitials(profile?.full_name ?? null)}
        </div>
      </div>
    </header>
  )
}
