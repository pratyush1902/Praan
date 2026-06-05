'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Activity,
  BarChart3,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Heart,
  LayoutDashboard,
  LogOut,
  Settings,
  Shield,
  Stethoscope,
  Users,
  UserCheck,
  HeartPulse,
} from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useUser } from '@/hooks/useUser'
import { getInitials } from '@/lib/utils/helpers'
import { UserRole } from '@/lib/types'

const navConfig: Record<UserRole, { label: string; href: string; icon: React.ElementType }[]> = {
  user: [
    { label: 'Dashboard', href: '/user/dashboard', icon: LayoutDashboard },
    { label: 'Appointments', href: '/user/appointments', icon: Calendar },
    { label: 'Medical Records', href: '/user/records', icon: ClipboardList },
    { label: 'Health Metrics', href: '/user/metrics', icon: Activity },
    { label: 'Women\'s Health', href: '/user/cycle', icon: Heart },
    { label: 'Child Health', href: '/user/child', icon: Users },
    { label: 'Lifestyle Monitor', href: '/user/lifestyle', icon: HeartPulse },
    { label: 'Profile', href: '/user/profile', icon: Settings },
  ],
  doctor: [
    { label: 'Dashboard', href: '/doctor/dashboard', icon: LayoutDashboard },
    { label: 'Patients', href: '/doctor/patients', icon: Users },
    { label: 'Appointments', href: '/doctor/appointments', icon: Calendar },
    { label: 'Analytics', href: '/doctor/analytics', icon: BarChart3 },
    { label: 'Profile', href: '/doctor/profile', icon: Settings },
  ],
  admin: [
    { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Users', href: '/admin/users', icon: Users },
    { label: 'Doctors', href: '/admin/doctors', icon: UserCheck },
    { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
    { label: 'Settings', href: '/admin/settings', icon: Settings },
  ],
}

const roleConfig: Record<UserRole, { label: string; icon: React.ElementType; color: string; bg: string }> = {
  user: { label: 'Patient', icon: Heart, color: 'var(--cyan)', bg: 'var(--cyan-glow)' },
  doctor: { label: 'Doctor', icon: Stethoscope, color: 'var(--purple)', bg: 'var(--purple-glow)' },
  admin: { label: 'Admin', icon: Shield, color: 'var(--success)', bg: 'var(--success-glow)' },
}

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const pathname = usePathname()
  const { profile, loading } = useUser()
  const { signOut } = useAuth()

  const role = (profile?.role ?? 'user') as UserRole
  const rc = roleConfig[role]

  // Filter links dynamically based on role, gender, and category
  let navItems = navConfig[role]
  if (role === 'user' && profile) {
    const cat = profile.health_category || profile.medical_conditions?.find(c => c.startsWith('Category:'))?.split(': ')[1] || 'lifestyle'
    
    navItems = navItems.filter((item) => {
      if (cat === 'child') {
        return ['Dashboard', 'Appointments', 'Medical Records', 'Child Health', 'Profile'].includes(item.label)
      }
      if (cat === 'female') {
        return ['Dashboard', 'Appointments', 'Medical Records', 'Women\'s Health', 'Profile'].includes(item.label)
      }
      if (cat === 'lifestyle') {
        return ['Dashboard', 'Appointments', 'Medical Records', 'Health Metrics', 'Lifestyle Monitor', 'Profile'].includes(item.label)
      }
      if (cat === 'mental') {
        return ['Dashboard', 'Appointments', 'Medical Records', 'Profile'].includes(item.label)
      }
      return true
    })
  }

  return (
    <aside
      className="relative flex flex-col h-full transition-all duration-300"
      style={{
        width: collapsed ? '72px' : '240px',
        background: 'linear-gradient(180deg, var(--bg-surface) 0%, var(--bg-base) 100%)',
        borderRight: '1px solid var(--border)',
        minHeight: '100vh',
      }}>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        id="sidebar-toggle"
        className="absolute -right-3.5 top-6 w-7 h-7 rounded-full flex items-center justify-center z-10 transition-all hover:scale-110"
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border)',
          color: 'var(--text-muted)',
        }}>
        {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
      </button>

      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5" style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: 'var(--grad-primary)' }}>
          <Activity className="w-4 h-4 text-[#050B18]" />
        </div>
        {!collapsed && (
          <span className="font-bold text-lg tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Praan
          </span>
        )}
      </div>

      {/* Role badge */}
      {!collapsed && (
        <div className="mx-3 mt-4 px-3 py-2 rounded-lg flex items-center gap-2"
          style={{ background: rc.bg, border: `1px solid ${rc.color}33` }}>
          <rc.icon className="w-4 h-4 shrink-0" style={{ color: rc.color }} />
          <span className="text-xs font-semibold" style={{ color: rc.color }}>{rc.label} Portal</span>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-2 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              id={`nav-${item.label.toLowerCase().replace(/\s/g, '-')}`}
              className={`nav-item ${isActive ? 'active' : ''}`}
              title={collapsed ? item.label : undefined}
              style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}>
              <item.icon className="w-4.5 h-4.5 shrink-0" style={{ width: '1.1rem', height: '1.1rem' }} />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      {/* User section */}
      <div style={{ borderTop: '1px solid var(--border)' }}>
        {!loading && profile && (
          <div className="p-3 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
              style={{ background: 'var(--cyan-glow)', color: 'var(--cyan)', border: '1px solid rgba(0,212,255,0.3)' }}>
              {getInitials(profile.full_name)}
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                  {profile.full_name ?? 'User'}
                </p>
                <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                  {rc.label}
                </p>
              </div>
            )}
          </div>
        )}
        <div className="px-2 pb-3">
          <button
            onClick={signOut}
            id="btn-app-logout"
            type="button"
            className="nav-item w-full"
            style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}>
            <LogOut className="w-4.5 h-4.5 shrink-0" style={{ width: '1.1rem', height: '1.1rem' }} />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </div>
    </aside>
  )
}
