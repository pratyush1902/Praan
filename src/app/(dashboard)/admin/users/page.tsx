'use client'

import { useState, useEffect } from 'react'
import {
  Filter,
  Search,
  Trash2,
  UserCog,
  UserX,
  UserCheck,
  Loader2,
  Shield,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Database,
  Users as UsersIcon,
  CheckCircle,
  AlertTriangle
} from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/hooks/useUser'

// Interfaces
interface UserEntry {
  id: string
  name: string
  email: string
  role: 'user' | 'doctor' | 'admin'
  status: 'active' | 'suspended'
  joined: string
  appointments_count: number
}

const roleClass: Record<string, string> = {
  user: 'text-[var(--cyan)] border-cyan-500/20 bg-cyan-500/5',
  doctor: 'text-purple-400 border-purple-500/20 bg-purple-500/5',
  admin: 'text-red-400 border-red-500/20 bg-red-500/5',
}

const statusClass: Record<string, string> = {
  active: 'text-[var(--success)] bg-emerald-500/5 border-emerald-500/20',
  suspended: 'text-red-400 bg-red-500/5 border-red-500/20',
}

export default function AdminUsersPage() {
  const supabase = createClient()
  const { profile, loading: authLoading } = useUser()

  // Dynamic user data states
  const [usersList, setUsersList] = useState<UserEntry[]>([])
  const [dbLoading, setDbLoading] = useState<boolean>(true)
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing'>('synced')
  const [consoleNotice, setConsoleNotice] = useState<string | null>(null)

  // Filters & Searching
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('All Roles')
  const [statusFilter, setStatusFilter] = useState('All Status')

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 8

  // Hydrate data from Supabase on mount/auth load
  useEffect(() => {
    if (!profile || profile.role !== 'admin') return

    const fetchUserTelemetry = async () => {
      setDbLoading(true)
      try {
        // Fetch all profile details
        const { data: dbProfiles, error: profileErr } = await supabase
          .from('profiles')
          .select('*')
          .order('created_at', { ascending: false })

        if (profileErr) throw profileErr

        // Fetch appointment aggregations to show real counts
        const { data: dbAppointments } = await supabase
          .from('appointments')
          .select('id, user_id')

        const appointmentMap: Record<string, number> = {}
        if (dbAppointments) {
          dbAppointments.forEach((apt: any) => {
            if (apt.user_id) {
              appointmentMap[apt.user_id] = (appointmentMap[apt.user_id] || 0) + 1
            }
          })
        }

        if (dbProfiles) {
          const formatted: UserEntry[] = dbProfiles.map((p: any) => ({
            id: p.id,
            name: p.full_name || 'Anonymous User',
            email: p.phone ? `Phone: ${p.phone}` : 'No Channel Synced',
            role: p.role || 'user',
            status: p.onboarding_completed ? 'active' : 'suspended',
            joined: new Date(p.created_at).toLocaleDateString('default', { month: 'short', day: 'numeric', year: 'numeric' }),
            appointments_count: appointmentMap[p.id] || 0
          }))
          setUsersList(formatted)
        }
      } catch (err) {
        console.error('Failed to load user database:', err)
        triggerNotice('Failed to sync database logs.')
      } finally {
        setDbLoading(false)
      }
    }

    fetchUserTelemetry()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile])

  const triggerNotice = (msg: string) => {
    setConsoleNotice(msg)
    setTimeout(() => setConsoleNotice(null), 2500)
  }

  // Administrative Actions
  // 1. Cycle user role
  const handleCycleRole = async (userId: string, currentRole: 'user' | 'doctor' | 'admin') => {
    setSyncStatus('syncing')
    const roleCycleMap: Record<string, 'user' | 'doctor' | 'admin'> = {
      user: 'doctor',
      doctor: 'admin',
      admin: 'user'
    }
    const nextRole = roleCycleMap[currentRole]

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: nextRole })
        .eq('id', userId)

      if (error) throw error

      setUsersList(prev =>
        prev.map(u => (u.id === userId ? { ...u, role: nextRole } : u))
      )
      triggerNotice(`Role modified: User upgraded to ${nextRole.toUpperCase()}`)
    } catch (err) {
      console.error(err)
      triggerNotice('Role transition blocked by database constraints.')
    } finally {
      setSyncStatus('synced')
    }
  }

  // 2. Toggle suspend
  const handleToggleSuspend = async (userId: string, currentStatus: 'active' | 'suspended') => {
    setSyncStatus('syncing')
    const nextStatus = currentStatus === 'active' ? 'suspended' : 'active'

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ onboarding_completed: nextStatus === 'active' })
        .eq('id', userId)

      if (error) throw error

      setUsersList(prev =>
        prev.map(u => (u.id === userId ? { ...u, status: nextStatus } : u))
      )
      triggerNotice(nextStatus === 'suspended' ? 'Profile status set to SUSPENDED' : 'Profile status set to ACTIVE')
    } catch (err) {
      console.error(err)
      triggerNotice('Suspension toggle failed.')
    } finally {
      setSyncStatus('synced')
    }
  }

  // 3. Purge user account
  const handlePurgeUser = async (userId: string, userName: string) => {
    const doubleCheck = confirm(`[CRITICAL ACTION] Are you absolutely sure you want to completely purge user "${userName}" from the database? This action is permanent and destroys all clinical timelines.`)
    if (!doubleCheck) return

    setSyncStatus('syncing')
    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', userId)

      if (error) throw error

      setUsersList(prev => prev.filter(u => u.id !== userId))
      triggerNotice('User timeline purged from active platform register.')
    } catch (err) {
      console.error(err)
      triggerNotice('Purge block: Active medical tables reference this user.')
    } finally {
      setSyncStatus('synced')
    }
  }

  // Filter listings based on Search & Selects
  const getFilteredUsers = () => {
    const query = searchQuery.toLowerCase().trim()
    return usersList.filter(u => {
      const matchesSearch = u.name.toLowerCase().includes(query) || u.email.toLowerCase().includes(query)
      const matchesRole = roleFilter === 'All Roles' || u.role.toLowerCase() === roleFilter.toLowerCase()
      const matchesStatus = statusFilter === 'All Status' || u.status.toLowerCase() === statusFilter.toLowerCase()
      return matchesSearch && matchesRole && matchesStatus
    })
  }

  const filteredUsers = getFilteredUsers()

  // Calculate dynamic paginated slices
  const totalItems = filteredUsers.length
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems)
  const paginatedUsers = filteredUsers.slice(startIndex, endIndex)

  // Reset page to 1 when filters shift
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, roleFilter, statusFilter])

  // Authentication & Access Control Render
  if (authLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-[var(--cyan)]/20 animate-pulse" />
          <div className="absolute inset-0 rounded-full border-4 border-t-[var(--cyan)] border-r-[var(--purple)] animate-spin" />
        </div>
        <p className="text-xs text-[var(--cyan)] font-mono uppercase tracking-widest animate-pulse">
          INTERFACING CELLULAR ADMIN PRIVILEGES...
        </p>
      </div>
    )
  }

  if (!profile || profile.role !== 'admin') {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <div className="w-full max-w-lg glass-card border border-red-500/80 p-8 text-center space-y-6 relative overflow-hidden shadow-[0_0_50px_rgba(239,68,68,0.15)] rounded-2xl">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-1 bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.8)]" />
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 border-2 border-red-500 text-red-500 flex items-center justify-center mx-auto animate-pulse">
            <AlertTriangle className="w-8 h-8 stroke-[2.5]" />
          </div>
          <div className="space-y-2">
            <h2 className="text-lg font-black text-white tracking-widest font-mono uppercase">
              SHIELD ACCESS BLOCK — CODE 403
            </h2>
            <p className="text-xs text-red-400 font-mono font-bold uppercase tracking-wider">
              UNAUTHORIZED ROLE TELEMETRY DETECTED
            </p>
            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed max-w-sm mx-auto">
              Your credentials do not match the Admin Role requirement. Secure communication routes require immediate redirection.
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/user/dashboard"
              className="py-2.5 px-6 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-bold uppercase tracking-widest transition-all inline-flex items-center gap-1.5 active:scale-95 cursor-pointer">
              <span>RETURN TO PATENT DECK</span>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      
      {/* Top Banner and Navigation Back */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              href="/admin/dashboard"
              className="text-xs font-mono font-bold text-[var(--cyan)] hover:text-cyan-300 flex items-center gap-1 uppercase transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Admin Console</span>
            </Link>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Patient & Account Registry
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Audit patient profiles, promote clinician credentials, and revoke security authorization parameters.
          </p>
        </div>

        {/* Sync Indicator */}
        <div className="flex items-center gap-2">
          {syncStatus === 'syncing' ? (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1E3A5F] bg-[#0D1626]/40 text-xs font-mono text-[var(--cyan)] uppercase animate-pulse">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>SYNCING PLATFORM DATA...</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1E3A5F]/45 bg-[#0A1224]/30 text-[10px] font-mono text-[var(--text-muted)] uppercase tracking-widest">
              <Database className="w-3.5 h-3.5 text-[var(--success)]" />
              <span>SUPABASE LIVE CONNECTED</span>
            </div>
          )}
        </div>
      </div>

      {/* Floating Success Notice Banner */}
      {consoleNotice && (
        <div className="p-3.5 rounded-xl border border-cyan-500 bg-cyan-500/10 text-cyan-400 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 animate-scale-in">
          <CheckCircle className="w-4.5 h-4.5 animate-pulse" />
          <span>{consoleNotice}</span>
        </div>
      )}

      {/* Search & Filter Deck */}
      <div className="glass-card p-4 flex flex-col md:flex-row gap-3 border border-[#1E3A5F]/40 shadow-[0_0_15px_rgba(0,212,255,0.02)]">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search patient registry by name or contact channels..."
            className="input-field pl-9 py-2 text-xs font-mono"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="bg-[#050B18] border border-[#1E3A5F]/50 rounded-xl px-3 py-2 text-[10px] font-bold text-[var(--text-secondary)] cursor-pointer outline-none hover:border-[var(--cyan)]/40 transition-colors uppercase font-mono tracking-wider">
            <option value="All Roles">All Roles</option>
            <option value="user">Patient</option>
            <option value="doctor">Doctor</option>
            <option value="admin">Admin</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#050B18] border border-[#1E3A5F]/50 rounded-xl px-3 py-2 text-[10px] font-bold text-[var(--text-secondary)] cursor-pointer outline-none hover:border-[var(--cyan)]/40 transition-colors uppercase font-mono tracking-wider">
            <option value="All Status">All Status</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Database Registry Table */}
      <div className="glass-card overflow-hidden border border-[#1E3A5F]/50 relative">
        {dbLoading ? (
          <div className="py-24 text-center space-y-4">
            <Loader2 className="w-8 h-8 animate-spin text-[var(--cyan)] mx-auto" />
            <p className="text-[10px] font-mono text-[var(--text-muted)] uppercase tracking-widest animate-pulse">
              HYDRATING SYSTEM PATIENT BIO-LOGS...
            </p>
          </div>
        ) : paginatedUsers.length === 0 ? (
          <div className="py-20 text-center text-xs text-[var(--text-muted)] font-mono uppercase tracking-wider">
            NO RECORDS ENCOUNTERED MATCHING SELECTION VECTORS
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table text-left w-full">
              <thead>
                <tr className="border-b border-[#1E3A5F]/60 text-[9px] uppercase tracking-wider text-[var(--text-secondary)] font-mono bg-[#070D1C]/50">
                  <th className="p-4 font-bold">User Details</th>
                  <th className="p-4 font-bold">Role Parameter</th>
                  <th className="p-4 font-bold">Telemetry Channel</th>
                  <th className="p-4 font-bold">Integrity Status</th>
                  <th className="p-4 font-bold">Joined On</th>
                  <th className="p-4 font-bold text-center">Consults</th>
                  <th className="p-4 font-bold text-right">Administrative Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.map((u) => (
                  <tr key={u.id} className="border-b border-[#1E3A5F]/40 text-xs hover:bg-[#0D1626]/20 transition-colors">
                    
                    {/* Monogram + Details */}
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-[var(--cyan)] flex items-center justify-center font-bold text-[10px] font-mono shadow-[0_0_8px_rgba(0,212,255,0.08)]">
                          {u.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-[var(--text-primary)]">{u.name}</p>
                          <p className="text-[9px] text-[var(--text-muted)] font-mono mt-0.5 uppercase tracking-widest">{u.id.substring(0, 15)}...</p>
                        </div>
                      </div>
                    </td>

                    {/* Role badge */}
                    <td className="p-4">
                      <span className={`text-[8.5px] font-bold px-2 py-0.5 rounded border font-mono uppercase tracking-wider ${roleClass[u.role]}`}>
                        {u.role === 'user' ? 'patient' : u.role}
                      </span>
                    </td>

                    {/* Contact channel */}
                    <td className="p-4 text-[var(--text-muted)] font-mono text-[10.5px]">
                      {u.email}
                    </td>

                    {/* Status badge */}
                    <td className="p-4">
                      <span className={`text-[8.5px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider font-mono ${statusClass[u.status]}`}>
                        {u.status}
                      </span>
                    </td>

                    {/* Joined date */}
                    <td className="p-4 text-[var(--text-muted)] font-mono text-[10.5px]">
                      {u.joined}
                    </td>

                    {/* Appointments count */}
                    <td className="p-4 text-center font-mono font-bold text-[var(--text-primary)]">
                      {u.appointments_count}
                    </td>

                    {/* Action buttons */}
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* Cycle Role */}
                        <button
                          onClick={() => handleCycleRole(u.id, u.role)}
                          className="p-1.5 rounded-lg bg-[#0D1626] hover:bg-[#1E3A5F]/35 border border-[#1E3A5F]/55 text-[var(--text-muted)] hover:text-cyan-400 cursor-pointer transition-colors active:scale-95"
                          title="Cycle Account Role (Patient -> Doctor -> Admin)">
                          <UserCog className="w-3.5 h-3.5" />
                        </button>

                        {/* Toggle Suspend */}
                        <button
                          onClick={() => handleToggleSuspend(u.id, u.status)}
                          className={`p-1.5 rounded-lg border cursor-pointer transition-colors active:scale-95 ${
                            u.status === 'active'
                              ? 'bg-[#0D1626] border-[#1E3A5F]/55 text-[var(--text-muted)] hover:text-red-400 hover:border-red-500/40'
                              : 'bg-red-500/10 border-red-500/35 text-red-400 hover:bg-emerald-500/10 hover:border-emerald-500/30 hover:text-[var(--success)]'
                          }`}
                          title={u.status === 'active' ? 'Suspend Telemetry Access' : 'Reactivate Telemetry Access'}>
                          {u.status === 'active' ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                        </button>

                        {/* Purge user timeline */}
                        <button
                          onClick={() => handlePurgeUser(u.id, u.name)}
                          className="p-1.5 rounded-lg bg-red-500/5 hover:bg-red-500/15 border border-red-500/20 hover:border-red-500/40 text-red-400 cursor-pointer transition-colors active:scale-95"
                          title="Purge Profile Register">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Dynamic Pagination Controls Footer */}
        {!dbLoading && filteredUsers.length > 0 && (
          <div className="flex items-center justify-between p-4 bg-[#070D1C]/35 border-t border-[#1E3A5F]/40">
            <p className="text-xs text-[var(--text-muted)] font-mono">
              SHOWING <strong className="text-[var(--text-primary)]">{startIndex + 1}–{endIndex}</strong> OF <strong className="text-[var(--cyan)]">{totalItems}</strong> PLATFORM REGISTERED ACCOUNTS
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="btn-ghost py-1.5 px-3 text-xs tracking-wider flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed">
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>PREV</span>
              </button>
              <span className="text-xs font-mono text-[var(--text-muted)] px-2">
                PAGE {currentPage} / {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="btn-primary py-1.5 px-3 text-xs tracking-wider flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed">
                <span>NEXT</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  )
}
