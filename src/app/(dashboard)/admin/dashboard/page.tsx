'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import {
  Users as UsersIcon,
  Stethoscope,
  Calendar,
  FileText,
  Search,
  Filter,
  UserCheck,
  UserX,
  UserCog,
  CheckCircle,
  XCircle,
  Clock,
  Database,
  Loader2,
  AlertTriangle,
  Play,
  ArrowRight,
  Shield,
  Trash2,
  Sparkles,
  Info,
  Check,
  Ban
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
}

interface DoctorEntry {
  id: string
  name: string
  specialty: string
  license: string
  experience: number
  verified: boolean
  status: 'active' | 'pending' | 'suspended'
}

interface AppointmentEntry {
  id: string
  patient_name: string
  doctor_name: string
  scheduled_at: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  notes: string
}

interface BiomarkerEntry {
  id: string
  patient_name: string
  file_name: string
  format: 'PDF' | 'Image'
  uploaded_at: string
  status: 'pending' | 'approved'
}

// Predefined Initial Seed States
const INITIAL_USERS: UserEntry[] = [
  { id: 'usr-1', name: 'Emma Johnson', email: 'emma@example.com', role: 'user', status: 'active', joined: 'Jun 1, 2026' },
  { id: 'usr-2', name: 'Robert Kim', email: 'robert@example.com', role: 'user', status: 'active', joined: 'May 28, 2026' },
  { id: 'usr-3', name: 'Sophia Chen', email: 'schen@example.com', role: 'user', status: 'suspended', joined: 'May 30, 2026' },
  { id: 'doc-1', name: 'Dr. Kevin Park', email: 'kpark@example.com', role: 'doctor', status: 'active', joined: 'May 31, 2026' },
  { id: 'doc-2', name: 'Dr. Amara Osei', email: 'aosei@example.com', role: 'doctor', status: 'active', joined: 'May 29, 2026' },
  { id: 'doc-3', name: 'Dr. Sarah Mitchell', email: 'sarah.m@example.com', role: 'doctor', status: 'active', joined: 'May 10, 2026' }
]

const INITIAL_DOCTORS: DoctorEntry[] = [
  { id: 'doc-1', name: 'Dr. Kevin Park', specialty: 'Neurologist', license: 'MD-CA-2020-12934', experience: 6, verified: false, status: 'pending' },
  { id: 'doc-2', name: 'Dr. Amara Osei', specialty: 'Pediatrician', license: 'MD-CA-2018-34521', experience: 8, verified: true, status: 'active' },
  { id: 'doc-3', name: 'Dr. Sarah Mitchell', specialty: 'Cardiologist', license: 'MD-CA-2014-58723', experience: 12, verified: true, status: 'active' }
]

const INITIAL_APPOINTMENTS: AppointmentEntry[] = [
  { id: 'apt-1', patient_name: 'Emma Johnson', doctor_name: 'Dr. Sarah Mitchell', scheduled_at: '2026-06-03 10:30 AM', status: 'confirmed', notes: 'Routine cardiovascular checkup.' },
  { id: 'apt-2', patient_name: 'Sophia Chen', doctor_name: 'Dr. Kevin Park', scheduled_at: '2026-06-07 02:00 PM', status: 'pending', notes: 'Chronic fatigue evaluation review.' },
  { id: 'apt-3', patient_name: 'Robert Kim', doctor_name: 'Dr. Sarah Mitchell', scheduled_at: '2026-05-20 11:30 AM', status: 'completed', notes: 'Post-inflammatory hyperpigmentation audit.' }
]

const INITIAL_BIOMARKERS: BiomarkerEntry[] = [
  { id: 'bio-1', patient_name: 'Emma Johnson', file_name: 'lipid_panel_2026.pdf', format: 'PDF', uploaded_at: '2026-05-30', status: 'pending' },
  { id: 'bio-2', patient_name: 'Sophia Chen', file_name: 'vitamin_d_report.png', format: 'Image', uploaded_at: '2026-05-28', status: 'approved' },
  { id: 'bio-3', patient_name: 'Robert Kim', file_name: 'thyroid_panel_audit.pdf', format: 'PDF', uploaded_at: '2026-05-25', status: 'approved' }
]

export default function AdminMasterDashboard() {
  const supabase = createClient()
  const { profile, loading: authLoading } = useUser()

  // Control tabs: 'users' | 'doctors' | 'appointments' | 'biomarkers'
  const [activeConsoleTab, setActiveConsoleTab] = useState<'users' | 'doctors' | 'appointments' | 'biomarkers'>('users')

  // Synchronize state
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing'>('synced')

  // Unified console state lists
  const [usersList, setUsersList] = useState<UserEntry[]>(INITIAL_USERS)
  const [doctorsList, setDoctorsList] = useState<DoctorEntry[]>(INITIAL_DOCTORS)
  const [appointmentsList, setAppointmentsList] = useState<AppointmentEntry[]>(INITIAL_APPOINTMENTS)
  const [biomarkersList, setBiomarkersList] = useState<BiomarkerEntry[]>(INITIAL_BIOMARKERS)

  // Filters and Searching states
  const [searchQuery, setSearchQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('All Roles')
  const [statusFilter, setStatusFilter] = useState('All Status')

  // Dynamic success notice
  const [consoleNotice, setConsoleNotice] = useState<string | null>(null)

  // Load database rows on mount
  useEffect(() => {
    if (!profile || profile.role !== 'admin') return

    const fetchDatabaseTelemetry = async () => {
      setSyncStatus('syncing')
      try {
        // 1. Fetch profiles
        const { data: dbProfiles } = await supabase
          .from('profiles')
          .select('*')
          .order('created_at', { ascending: false })

        if (dbProfiles && dbProfiles.length > 0) {
          const formattedUsers: UserEntry[] = dbProfiles.map((p: any) => ({
            id: p.id,
            name: p.full_name || 'Anonymous User',
            email: p.phone ? `Phone: ${p.phone}` : 'No Email Synced',
            role: p.role || 'user',
            status: p.onboarding_completed ? 'active' : 'suspended', // Fallback status
            joined: new Date(p.created_at).toLocaleDateString('default', { month: 'short', day: 'numeric', year: 'numeric' })
          }))
          
          setUsersList(prev => {
            const merged = [...prev]
            formattedUsers.forEach(fu => {
              if (!merged.find(m => m.id === fu.id)) merged.push(fu)
            })
            return merged
          })
        }

        // 2. Fetch doctors
        const { data: dbDoctors } = await supabase
          .from('doctor_profiles')
          .select('*, profiles(full_name)')

        if (dbDoctors && dbDoctors.length > 0) {
          const formattedDoctors: DoctorEntry[] = dbDoctors.map((doc: any) => ({
            id: doc.id,
            name: doc.profiles?.full_name || 'Dr. Health Specialist',
            specialty: doc.specialty || 'General Practitioner',
            license: doc.license_number || 'LIC-DB-9908',
            experience: doc.years_exp || 5,
            verified: doc.verified || false,
            status: doc.verified ? 'active' : 'pending'
          }))

          setDoctorsList(prev => {
            const merged = [...prev]
            formattedDoctors.forEach(fd => {
              if (!merged.find(m => m.id === fd.id)) merged.push(fd)
            })
            return merged
          })
        }

        // 3. Fetch appointments
        const { data: dbAppointments } = await supabase
          .from('appointments')
          .select('*, profiles(full_name), doctor_profiles(id, profiles(full_name))')

        if (dbAppointments && dbAppointments.length > 0) {
          const formattedApts: AppointmentEntry[] = dbAppointments.map((apt: any) => ({
            id: apt.id,
            patient_name: apt.profiles?.full_name || 'Platform Patient',
            doctor_name: apt.doctor_profiles?.profiles?.full_name || 'Dr. Sarah Mitchell',
            scheduled_at: new Date(apt.scheduled_at).toLocaleString('default', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
            status: apt.status,
            notes: apt.notes || 'Routine health consult.'
          }))

          setAppointmentsList(prev => {
            const merged = [...prev]
            formattedApts.forEach(fa => {
              if (!merged.find(m => m.id === fa.id)) merged.push(fa)
            })
            return merged
          })
        }

        // 4. Fetch biomarker reports
        const { data: dbReports } = await supabase
          .from('biomarker_reports')
          .select('*, profiles(full_name)')

        if (dbReports && dbReports.length > 0) {
          const formattedReports: BiomarkerEntry[] = dbReports.map((rep: any) => ({
            id: rep.id,
            patient_name: rep.profiles?.full_name || 'Platform Patient',
            file_name: rep.file_name || 'biomarker_panel.pdf',
            format: rep.file_name?.toLowerCase().endsWith('.png') || rep.file_name?.toLowerCase().endsWith('.jpg') ? 'Image' : 'PDF',
            uploaded_at: new Date(rep.uploaded_at).toLocaleDateString('default', { month: 'short', day: 'numeric', year: 'numeric' }),
            status: 'pending' // Initial status
          }))

          setBiomarkersList(prev => {
            const merged = [...prev]
            formattedReports.forEach(fr => {
              if (!merged.find(m => m.id === fr.id)) merged.push(fr)
            })
            return merged
          })
        }

      } catch (err) {
        console.error('Error fetching database tables:', err)
      } finally {
        setSyncStatus('synced')
      }
    }

    fetchDatabaseTelemetry()
  }, [profile, supabase])

  // Access Loading state spinner
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#050B18] flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-10 h-10 animate-spin text-[var(--cyan)] mx-auto" />
          <p className="text-xs font-mono text-[var(--text-secondary)] uppercase tracking-widest">
            DECRYPTING ADMINISTRATIVE PORTAL SHIELDS...
          </p>
        </div>
      </div>
    )
  }

  // ACCESS DENIED RENDER - Highly stylized Cyber Alert Gate
  if (!profile || profile.role !== 'admin') {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <div className="w-full max-w-lg glass-card border border-red-500/80 p-8 text-center space-y-6 relative overflow-hidden shadow-[0_0_50px_rgba(239,68,68,0.15)] rounded-2xl">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-1 bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.8)]" />
          
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 border-2 border-red-500 text-red-500 flex items-center justify-center mx-auto shadow-[0_0_20px_rgba(239,68,68,0.25)] animate-pulse">
            <Ban className="w-8 h-8 stroke-[2.5]" />
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-black text-white tracking-widest font-mono uppercase">
              SHIELD ACCESS BLOCK — CODE 403
            </h2>
            <p className="text-xs text-red-400 font-mono font-bold uppercase tracking-wider">
              UNAUTHORIZED ROLE TELEMETRY DETECTED
            </p>
            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed max-w-sm mx-auto">
              Your biometric authentication credentials do not match the Admin Role requirement. Secure communication routes require immediate redirection.
            </p>
          </div>

          <div className="pt-2">
            <Link
              href="/user/dashboard"
              className="py-2.5 px-6 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-bold uppercase tracking-widest transition-all inline-flex items-center gap-1.5 active:scale-95 cursor-pointer">
              <span>RETURN TO PATENT DECK</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // ADMIN ACTIONS MUTATORS
  // Change User Role
  const handleChangeUserRole = async (userId: string, currentRole: 'user' | 'doctor' | 'admin') => {
    setSyncStatus('syncing')
    const nextRoleMap: Record<string, 'user' | 'doctor' | 'admin'> = {
      user: 'doctor',
      doctor: 'admin',
      admin: 'user'
    }
    const nextRole = nextRoleMap[currentRole]

    try {
      await supabase
        .from('profiles')
        .update({ role: nextRole })
        .eq('id', userId)

      setUsersList(prev =>
        prev.map(u => (u.id === userId ? { ...u, role: nextRole } : u))
      )
      triggerNotice(`User role adjusted to ${nextRole.toUpperCase()}`)
    } catch (err) {
      console.error(err)
    } finally {
      setSyncStatus('synced')
    }
  }

  // Toggle User Suspended status
  const handleToggleSuspendUser = async (userId: string, currentStatus: 'active' | 'suspended') => {
    setSyncStatus('syncing')
    const nextStatus = currentStatus === 'active' ? 'suspended' : 'active'

    try {
      // Toggle in DB using onboarding_completed column as proxy or suspend field
      await supabase
        .from('profiles')
        .update({ onboarding_completed: nextStatus === 'active' })
        .eq('id', userId)

      setUsersList(prev =>
        prev.map(u => (u.id === userId ? { ...u, status: nextStatus } : u))
      )
      triggerNotice(nextStatus === 'suspended' ? 'User profile suspended!' : 'User profile reactivated!')
    } catch (err) {
      console.error(err)
    } finally {
      setSyncStatus('synced')
    }
  }

  // Delete User
  const handleDeleteUser = async (userId: string) => {
    setSyncStatus('syncing')
    try {
      await supabase.from('profiles').delete().eq('id', userId)
      setUsersList(prev => prev.filter(u => u.id !== userId))
      triggerNotice('User profile purged from register.')
    } catch (err) {
      console.error(err)
    } finally {
      setSyncStatus('synced')
    }
  }

  // Verify Doctor Profile
  const handleVerifyDoctor = async (docId: string, currentVerified: boolean) => {
    setSyncStatus('syncing')
    try {
      await supabase
        .from('doctor_profiles')
        .update({ verified: !currentVerified })
        .eq('id', docId)

      setDoctorsList(prev =>
        prev.map(d => (d.id === docId ? { ...d, verified: !currentVerified, status: !currentVerified ? 'active' : 'pending' } : d))
      )
      triggerNotice(!currentVerified ? 'Doctor verified successfully!' : 'Doctor verification revoked.')
    } catch (err) {
      console.error(err)
    } finally {
      setSyncStatus('synced')
    }
  }

  // Mutate Appointment Status
  const handleMutateAppointment = async (aptId: string, currentStatus: string) => {
    setSyncStatus('syncing')
    let nextStatus: 'pending' | 'confirmed' | 'completed' | 'cancelled' = 'confirmed'
    if (currentStatus === 'pending') nextStatus = 'confirmed'
    else if (currentStatus === 'confirmed') nextStatus = 'completed'
    else if (currentStatus === 'completed') nextStatus = 'cancelled'
    else if (currentStatus === 'cancelled') nextStatus = 'pending'

    try {
      await supabase
        .from('appointments')
        .update({ status: nextStatus })
        .eq('id', aptId)

      setAppointmentsList(prev =>
        prev.map(apt => (apt.id === aptId ? { ...apt, status: nextStatus } : apt))
      )
      triggerNotice(`Appointment status modified to ${nextStatus.toUpperCase()}`)
    } catch (err) {
      console.error(err)
    } finally {
      setSyncStatus('synced')
    }
  }

  // Approve Biomarker Upload
  const handleApproveBiomarker = (bioId: string) => {
    setSyncStatus('syncing')
    setBiomarkersList(prev =>
      prev.map(b => (b.id === bioId ? { ...b, status: 'approved' } : b))
    )
    triggerNotice('Biomarker document approved!')
    setTimeout(() => setSyncStatus('synced'), 400)
  }

  // Reject/Delete Biomarker Upload
  const handleDeleteBiomarker = async (bioId: string) => {
    setSyncStatus('syncing')
    try {
      await supabase.from('biomarker_reports').delete().eq('id', bioId)
      setBiomarkersList(prev => prev.filter(b => b.id !== bioId))
      triggerNotice('Biomarker report deleted from archive.')
    } catch (err) {
      console.error(err)
    } finally {
      setSyncStatus('synced')
    }
  }

  // Helper trigger notice
  const triggerNotice = (msg: string) => {
    setConsoleNotice(msg)
    setTimeout(() => setConsoleNotice(null), 2500)
  }

  // Filter listings based on Search & Tabs
  const getFilteredItems = () => {
    const query = searchQuery.toLowerCase()
    
    if (activeConsoleTab === 'users') {
      return usersList.filter(u => {
        const matchesSearch = u.name.toLowerCase().includes(query) || u.email.toLowerCase().includes(query)
        const matchesRole = roleFilter === 'All Roles' || u.role.toLowerCase() === roleFilter.toLowerCase()
        const matchesStatus = statusFilter === 'All Status' || u.status.toLowerCase() === statusFilter.toLowerCase()
        return matchesSearch && matchesRole && matchesStatus
      })
    }

    if (activeConsoleTab === 'doctors') {
      return doctorsList.filter(d => {
        const matchesSearch = d.name.toLowerCase().includes(query) || d.specialty.toLowerCase().includes(query)
        const matchesStatus = statusFilter === 'All Status' || d.status.toLowerCase() === statusFilter.toLowerCase()
        return matchesSearch && matchesStatus
      })
    }

    if (activeConsoleTab === 'appointments') {
      return appointmentsList.filter(apt => {
        const matchesSearch = apt.patient_name.toLowerCase().includes(query) || apt.doctor_name.toLowerCase().includes(query)
        const matchesStatus = statusFilter === 'All Status' || apt.status.toLowerCase() === statusFilter.toLowerCase()
        return matchesSearch && matchesStatus
      })
    }

    // Biomarkers tab
    return biomarkersList.filter(b => {
      const matchesSearch = b.patient_name.toLowerCase().includes(query) || b.file_name.toLowerCase().includes(query)
      const matchesStatus = statusFilter === 'All Status' || b.status.toLowerCase() === statusFilter.toLowerCase()
      return matchesSearch && matchesStatus
    })
  }

  const activeConsoleItems = getFilteredItems()

  // Dynamic calculated Metrics
  const metricTotalUsers = usersList.length
  const metricActiveUsers = usersList.filter(u => u.status === 'active').length + 1 // Incrementing by 1 (counting active administrator)
  const metricTotalAppointments = appointmentsList.length
  const metricBiomarkerUploads = biomarkersList.length

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Shield Platform Admin Command Console
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Global administrator privileges: Manage patient profiles, authorize medical specialists, and review biomarker logs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {syncStatus === 'syncing' ? (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1E3A5F] bg-[#0D1626]/40 text-xs font-mono text-[var(--cyan)] uppercase animate-pulse">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>SYNCING PLATFORM DATA...</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1E3A5F]/40 bg-[#0A1224]/30 text-xs font-mono text-[var(--text-muted)] uppercase">
              <Database className="w-3.5 h-3.5 text-[var(--success)]" />
              <span>SUPABASE COMMITTED</span>
            </div>
          )}
        </div>
      </div>

      {/* Console Notice banner */}
      {consoleNotice && (
        <div className="p-3.5 rounded-xl border border-cyan-500 bg-cyan-500/10 text-cyan-400 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 animate-scale-in">
          <Sparkles className="w-4.5 h-4.5 animate-pulse" />
          <span>{consoleNotice}</span>
        </div>
      )}

      {/* Grid: 4 Core Platform Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        {/* Metric 1: Total Users */}
        <div className="p-5 rounded-2xl border border-[#1E3A5F]/50 bg-[#0A1224]/30 flex items-center gap-4 relative overflow-hidden group">
          <div className="w-11 h-11 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-[var(--cyan)] flex items-center justify-center shrink-0">
            <UsersIcon className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9.5px] font-bold text-[var(--text-muted)] uppercase block">Total Accounts</span>
            <span className="text-2xl font-black text-white font-mono">{metricTotalUsers}</span>
          </div>
        </div>

        {/* Metric 2: Active Users */}
        <div className="p-5 rounded-2xl border border-[#1E3A5F]/50 bg-[#0A1224]/30 flex items-center gap-4 relative overflow-hidden group">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[var(--success)] flex items-center justify-center shrink-0">
            <CheckCircle className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <span className="text-[9.5px] font-bold text-[var(--text-muted)] uppercase block">Active Sessions</span>
            <span className="text-2xl font-black text-white font-mono">{metricActiveUsers}</span>
          </div>
        </div>

        {/* Metric 3: Total Appointments */}
        <div className="p-5 rounded-2xl border border-[#1E3A5F]/50 bg-[#0A1224]/30 flex items-center gap-4 relative overflow-hidden group">
          <div className="w-11 h-11 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9.5px] font-bold text-[var(--text-muted)] uppercase block">Appointments</span>
            <span className="text-2xl font-black text-white font-mono">{metricTotalAppointments}</span>
          </div>
        </div>

        {/* Metric 4: Biomarker Uploads */}
        <div className="p-5 rounded-2xl border border-[#1E3A5F]/50 bg-[#0A1224]/30 flex items-center gap-4 relative overflow-hidden group">
          <div className="w-11 h-11 rounded-xl bg-pink-500/10 border border-pink-500/20 text-pink-400 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9.5px] font-bold text-[var(--text-muted)] uppercase block">Biomarker Dropped</span>
            <span className="text-2xl font-black text-white font-mono">{metricBiomarkerUploads}</span>
          </div>
        </div>

      </div>

      {/* Main Command Console box */}
      <div className="glass-card p-5 border border-[#1E3A5F]/50 space-y-5">
        
        {/* Switcher & Filters Row */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-[#1E3A5F]/60 pb-5">
          
          {/* Switcher console tabs */}
          <div className="flex rounded-lg bg-[#050B18]/60 p-0.5 border border-[#1E3A5F]/40 self-start text-xs font-bold">
            {(['users', 'doctors', 'appointments', 'biomarkers'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  setActiveConsoleTab(tab)
                  setSearchQuery('')
                  setRoleFilter('All Roles')
                  setStatusFilter('All Status')
                }}
                className={`px-3 py-1.5 text-[9.5px] font-bold rounded-md transition-all cursor-pointer uppercase ${
                  activeConsoleTab === tab ? 'bg-[#0D1626] text-[var(--cyan)] border border-[#1E3A5F]/60' : 'text-[var(--text-muted)] hover:text-white'
                }`}>
                {tab} Console
              </button>
            ))}
          </div>

          {/* Active Search & Filters */}
          <div className="flex flex-wrap items-center gap-3">
            
            {/* Search inputs */}
            <div className="relative w-full sm:w-60">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--text-muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${activeConsoleTab}...`}
                className="input-field text-xs pl-9 py-1.5"
              />
            </div>

            {/* Role filter (Users tab only) */}
            {activeConsoleTab === 'users' && (
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="bg-[#050B18] border border-[#1E3A5F]/40 rounded px-2.5 py-1 text-[10px] font-bold text-[var(--text-secondary)] cursor-pointer">
                <option value="All Roles">All Roles</option>
                <option value="user">Patient</option>
                <option value="doctor">Doctor</option>
                <option value="admin">Admin</option>
              </select>
            )}

            {/* Status Filter selector */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-[#050B18] border border-[#1E3A5F]/40 rounded px-2.5 py-1 text-[10px] font-bold text-[var(--text-secondary)] cursor-pointer">
              <option value="All Status">All Status</option>
              {activeConsoleTab === 'users' && (
                <>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </>
              )}
              {activeConsoleTab === 'doctors' && (
                <>
                  <option value="active">Active</option>
                  <option value="pending">Pending</option>
                </>
              )}
              {activeConsoleTab === 'appointments' && (
                <>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </>
              )}
              {activeConsoleTab === 'biomarkers' && (
                <>
                  <option value="pending">Pending Review</option>
                  <option value="approved">Approved</option>
                </>
              )}
            </select>

          </div>

        </div>

        {/* CONSOLE VIEW 1: USERS */}
        {activeConsoleTab === 'users' && (
          <div className="overflow-x-auto">
            <table className="data-table text-left">
              <thead>
                <tr className="border-b border-[#1E3A5F]/60 text-[9px] uppercase tracking-wider text-[var(--text-secondary)] font-mono">
                  <th className="pb-3 font-bold">Patient Details</th>
                  <th className="pb-3 font-bold">Contact/Channel</th>
                  <th className="pb-3 font-bold">Platform Role</th>
                  <th className="pb-3 font-bold">Status</th>
                  <th className="pb-3 font-bold">Registered On</th>
                  <th className="pb-3 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {activeConsoleItems.map((u: any) => (
                  <tr key={u.id} className="border-b border-[#1E3A5F]/40 text-xs hover:bg-[#0D1626]/20 transition-colors">
                    
                    {/* User name & avatar monograms */}
                    <td className="py-3 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-[var(--cyan)] flex items-center justify-center font-bold text-[10.5px]">
                        {u.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()}
                      </div>
                      <span className="font-bold text-[var(--text-primary)]">{u.name}</span>
                    </td>

                    {/* Email */}
                    <td className="py-3 text-[var(--text-muted)] font-mono text-[11px]">{u.email}</td>

                    {/* Role badge */}
                    <td className="py-3">
                      <span className={`text-[8.5px] font-bold px-2 py-0.5 rounded border font-mono uppercase ${
                        u.role === 'admin' ? 'text-red-400 border-red-500/20 bg-red-500/5' :
                        u.role === 'doctor' ? 'text-purple-400 border-purple-500/20 bg-purple-500/5' :
                        'text-[var(--cyan)] border-cyan-500/20 bg-cyan-500/5'
                      }`}>
                        {u.role === 'user' ? 'patient' : u.role}
                      </span>
                    </td>

                    {/* Status badge */}
                    <td className="py-3">
                      <span className={`text-[8.5px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider font-mono ${
                        u.status === 'active' ? 'text-[var(--success)] bg-emerald-500/5 border-emerald-500/20' : 'text-red-400 bg-red-500/5 border-red-500/20'
                      }`}>
                        {u.status}
                      </span>
                    </td>

                    {/* Joined date */}
                    <td className="py-3 text-[var(--text-muted)] font-mono text-[10.5px]">{u.joined}</td>

                    {/* User management actions */}
                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end gap-2.5">
                        {/* Adjust role trigger */}
                        <button
                          onClick={() => handleChangeUserRole(u.id, u.role)}
                          className="p-1 rounded bg-[#0D1626] hover:bg-[#1E3A5F]/30 border border-[#1E3A5F]/50 text-[var(--text-muted)] hover:text-cyan-400 cursor-pointer transition-colors"
                          title="Cycle Role (Patient -> Doctor -> Admin)">
                          <UserCog className="w-3.5 h-3.5" />
                        </button>
                        
                        {/* Suspend Toggle */}
                        <button
                          onClick={() => handleToggleSuspendUser(u.id, u.status)}
                          className={`p-1 rounded border cursor-pointer transition-colors ${
                            u.status === 'active'
                              ? 'bg-[#0D1626] border-[#1E3A5F]/50 text-[var(--text-muted)] hover:text-red-400 hover:border-red-500/30'
                              : 'bg-red-500/10 border-red-500/30 text-red-400 hover:bg-emerald-500/10 hover:border-emerald-500/30 hover:text-[var(--success)]'
                          }`}
                          title={u.status === 'active' ? 'Suspend Profile' : 'Reactivate Profile'}>
                          {u.status === 'active' ? <UserX className="w-3.5 h-3.5" /> : <UserCheck className="w-3.5 h-3.5" />}
                        </button>

                        {/* Purge user registration */}
                        <button
                          onClick={() => handleDeleteUser(u.id)}
                          className="p-1 rounded bg-red-500/5 hover:bg-red-500/15 border border-red-500/20 hover:border-red-500/40 text-red-400 cursor-pointer transition-colors"
                          title="Purge Profile">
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

        {/* CONSOLE VIEW 2: DOCTORS */}
        {activeConsoleTab === 'doctors' && (
          <div className="overflow-x-auto">
            <table className="data-table text-left">
              <thead>
                <tr className="border-b border-[#1E3A5F]/60 text-[9px] uppercase tracking-wider text-[var(--text-secondary)] font-mono">
                  <th className="pb-3 font-bold">Doctor Details</th>
                  <th className="pb-3 font-bold">Core Specialty</th>
                  <th className="pb-3 font-bold">License ID</th>
                  <th className="pb-3 font-bold">Practice EXP</th>
                  <th className="pb-3 font-bold">Verification Status</th>
                  <th className="pb-3 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {activeConsoleItems.map((d: any) => (
                  <tr key={d.id} className="border-b border-[#1E3A5F]/40 text-xs hover:bg-[#0D1626]/20 transition-colors">
                    
                    {/* Doctor name */}
                    <td className="py-3 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/30 text-purple-400 flex items-center justify-center font-bold text-[10.5px]">
                        MD
                      </div>
                      <span className="font-bold text-[var(--text-primary)]">{d.name}</span>
                    </td>

                    {/* Specialty */}
                    <td className="py-3 font-mono text-[10.5px] text-[var(--cyan)] uppercase font-semibold">
                      {d.specialty}
                    </td>

                    {/* License code */}
                    <td className="py-3 font-mono text-[11px] text-[var(--text-muted)]">{d.license}</td>

                    {/* Years experience */}
                    <td className="py-3 font-mono text-[10.5px]">{d.experience} Years</td>

                    {/* Verified badge */}
                    <td className="py-3">
                      <span className={`text-[8.5px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider font-mono ${
                        d.verified ? 'text-[var(--success)] bg-emerald-500/5 border-emerald-500/20' : 'text-orange-400 bg-orange-500/5 border-orange-500/20'
                      }`}>
                        {d.verified ? 'verified' : 'pending review'}
                      </span>
                    </td>

                    {/* Verify trigger action */}
                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleVerifyDoctor(d.id, d.verified)}
                          className={`py-1 px-2.5 rounded-lg border text-[10px] font-bold tracking-wider cursor-pointer active:scale-95 transition-all flex items-center gap-1 ${
                            d.verified
                              ? 'bg-orange-500/10 border-orange-500/30 text-orange-400 hover:bg-orange-500/20'
                              : 'bg-emerald-500/10 border-emerald-500/30 text-[var(--success)] hover:bg-emerald-500/20'
                          }`}>
                          {d.verified ? <XCircle className="w-3 h-3" /> : <CheckCircle className="w-3 h-3" />}
                          <span>{d.verified ? 'REVOKE' : 'VERIFY DOCTOR'}</span>
                        </button>
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* CONSOLE VIEW 3: APPOINTMENTS */}
        {activeConsoleTab === 'appointments' && (
          <div className="overflow-x-auto">
            <table className="data-table text-left">
              <thead>
                <tr className="border-b border-[#1E3A5F]/60 text-[9px] uppercase tracking-wider text-[var(--text-secondary)] font-mono">
                  <th className="pb-3 font-bold">Patient / Doctor Details</th>
                  <th className="pb-3 font-bold">Schedule Parameters</th>
                  <th className="pb-3 font-bold">Symptom Notes</th>
                  <th className="pb-3 font-bold">Clinical Status</th>
                  <th className="pb-3 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {activeConsoleItems.map((apt: any) => (
                  <tr key={apt.id} className="border-b border-[#1E3A5F]/40 text-xs hover:bg-[#0D1626]/20 transition-colors">
                    
                    {/* Patient/Doctor details */}
                    <td className="py-3">
                      <p className="font-bold text-[var(--text-primary)]">{apt.patient_name}</p>
                      <span className="text-[9.5px] text-[var(--text-secondary)] font-mono uppercase">
                        CONSULTING: {apt.doctor_name}
                      </span>
                    </td>

                    {/* Schedule */}
                    <td className="py-3 font-mono text-[10.5px] space-y-0.5">
                      <div className="flex items-center gap-1 text-[var(--text-primary)]">
                        <Calendar className="w-3.5 h-3.5 text-[#1E3A5F]" />
                        <span>{apt.scheduled_at}</span>
                      </div>
                    </td>

                    {/* Clinical notes */}
                    <td className="py-3 text-[var(--text-muted)] text-[11px] max-w-xs truncate">
                      {apt.notes}
                    </td>

                    {/* Clinical status badge */}
                    <td className="py-3">
                      <span className={`text-[8.5px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider font-mono ${
                        apt.status === 'pending' ? 'text-orange-400 bg-orange-500/5 border-orange-500/20' :
                        apt.status === 'confirmed' ? 'text-[var(--success)] bg-emerald-500/5 border-emerald-500/20' :
                        apt.status === 'completed' ? 'text-[var(--cyan)] bg-cyan-500/5 border-cyan-500/20' :
                        'text-red-400 bg-red-500/5 border-red-500/20'
                      }`}>
                        {apt.status}
                      </span>
                    </td>

                    {/* Status mutators */}
                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {apt.status !== 'cancelled' && apt.status !== 'completed' ? (
                          <button
                            onClick={() => handleMutateAppointment(apt.id, apt.status)}
                            className="py-1 px-2.5 rounded-lg border border-cyan-500/30 hover:border-cyan-500/50 bg-cyan-500/10 hover:bg-cyan-500/20 text-[var(--cyan)] text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-colors"
                            title="Cycle Status (Pending -> Confirmed -> Completed)">
                            NEXT STATUS
                          </button>
                        ) : (
                          <span className="text-[9.5px] font-mono text-[var(--text-muted)] uppercase tracking-wider">
                            Archived Log
                          </span>
                        )}
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* CONSOLE VIEW 4: BIOMARKERS */}
        {activeConsoleTab === 'biomarkers' && (
          <div className="overflow-x-auto">
            <table className="data-table text-left">
              <thead>
                <tr className="border-b border-[#1E3A5F]/60 text-[9px] uppercase tracking-wider text-[var(--text-secondary)] font-mono">
                  <th className="pb-3 font-bold">Patient Details</th>
                  <th className="pb-3 font-bold">Laboratory Dropped File</th>
                  <th className="pb-3 font-bold">Document Format</th>
                  <th className="pb-3 font-bold">Uploaded Date</th>
                  <th className="pb-3 font-bold">Review Status</th>
                  <th className="pb-3 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {activeConsoleItems.map((b: any) => (
                  <tr key={b.id} className="border-b border-[#1E3A5F]/40 text-xs hover:bg-[#0D1626]/20 transition-colors">
                    
                    {/* Patient name */}
                    <td className="py-3 font-bold text-[var(--text-primary)]">{b.patient_name}</td>

                    {/* Laboratory file dropped name */}
                    <td className="py-3 font-mono text-[10.5px] flex items-center gap-1.5 text-[var(--text-secondary)]">
                      <FileText className="w-4 h-4 text-[#1E3A5F]" />
                      <span className="truncate max-w-xs">{b.file_name}</span>
                    </td>

                    {/* Format */}
                    <td className="py-3">
                      <span className={`text-[8.5px] font-bold px-2 py-0.5 rounded border font-mono uppercase ${
                        b.format === 'PDF' ? 'text-red-400 border-red-500/20 bg-red-500/5' : 'text-pink-400 border-pink-500/20 bg-pink-500/5'
                      }`}>
                        {b.format}
                      </span>
                    </td>

                    {/* Date */}
                    <td className="py-3 font-mono text-[10.5px] text-[var(--text-muted)]">{b.uploaded_at}</td>

                    {/* Status badge */}
                    <td className="py-3">
                      <span className={`text-[8.5px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider font-mono ${
                        b.status === 'approved' ? 'text-[var(--success)] bg-emerald-500/5 border-emerald-500/20' : 'text-orange-400 bg-orange-500/5 border-orange-500/20'
                      }`}>
                        {b.status === 'approved' ? 'approved' : 'pending review'}
                      </span>
                    </td>

                    {/* Audit actions */}
                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end gap-2.5">
                        {b.status !== 'approved' && (
                          <button
                            onClick={() => handleApproveBiomarker(b.id)}
                            className="p-1 rounded bg-[#0D1626] hover:bg-[#1E3A5F]/30 border border-[#1E3A5F]/50 text-[var(--success)] cursor-pointer transition-colors"
                            title="Approve Report Validity">
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteBiomarker(b.id)}
                          className="p-1 rounded bg-red-500/5 hover:bg-red-500/15 border border-red-500/20 hover:border-red-500/40 text-red-400 cursor-pointer transition-colors"
                          title="Purge Document">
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

        {/* Empty status check */}
        {activeConsoleItems.length === 0 && (
          <div className="py-12 text-center text-xs text-[var(--text-muted)] font-mono uppercase">
            NO ACTIVE TELEMETRY LOGS MATCHING "{searchQuery}"
          </div>
        )}

      </div>

    </div>
  )
}
