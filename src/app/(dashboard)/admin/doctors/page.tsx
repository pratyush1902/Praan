'use client'

import { useState, useEffect } from 'react'
import {
  CheckCircle,
  XCircle,
  Search,
  Stethoscope,
  UserCheck,
  Loader2,
  Database,
  ArrowLeft,
  Filter,
  Users,
  Award,
  AlertTriangle,
  FileCheck
} from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/hooks/useUser'

// Interfaces
interface DoctorEntry {
  id: string
  name: string
  specialty: string
  license: string
  experience: number
  verified: boolean
  status: 'active' | 'pending'
}

export default function AdminDoctorsPage() {
  const supabase = createClient()
  const { profile, loading: authLoading } = useUser()

  // Dynamic doctor data states
  const [doctorsList, setDoctorsList] = useState<DoctorEntry[]>([])
  const [dbLoading, setDbLoading] = useState<boolean>(true)
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing'>('synced')
  const [consoleNotice, setConsoleNotice] = useState<string | null>(null)

  // Filters & Searching
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All Status')

  // Hydrate data from Supabase on mount/auth load
  useEffect(() => {
    if (!profile || profile.role !== 'admin') return

    const fetchDoctorTelemetry = async () => {
      setDbLoading(true)
      try {
        // Query doctor profiles along with the related full names
        const { data: dbDoctors, error } = await supabase
          .from('doctor_profiles')
          .select('*, profiles(full_name)')

        if (error) throw error

        if (dbDoctors) {
          const formatted: DoctorEntry[] = dbDoctors.map((doc: any) => ({
            id: doc.id,
            name: doc.profiles?.full_name || 'Dr. Health Specialist',
            specialty: doc.specialty || 'General Practitioner',
            license: doc.license_number || 'LIC-DB-9908',
            experience: doc.years_exp || 5,
            verified: doc.verified || false,
            status: doc.verified ? 'active' : 'pending'
          }))
          setDoctorsList(formatted)
        }
      } catch (err) {
        console.error('Failed to load doctors database:', err)
        triggerNotice('Failed to sync licensing logs.')
      } finally {
        setDbLoading(false)
      }
    }

    fetchDoctorTelemetry()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile])

  const triggerNotice = (msg: string) => {
    setConsoleNotice(msg)
    setTimeout(() => setConsoleNotice(null), 2500)
  }

  // Administrative Actions
  // Toggle Doctor Verification
  const handleToggleVerify = async (docId: string, currentVerified: boolean) => {
    setSyncStatus('syncing')
    const nextVerified = !currentVerified

    try {
      const { error } = await supabase
        .from('doctor_profiles')
        .update({ verified: nextVerified })
        .eq('id', docId)

      if (error) throw error

      setDoctorsList(prev =>
        prev.map(d => (d.id === docId ? { ...d, verified: nextVerified, status: nextVerified ? 'active' : 'pending' } : d))
      )
      triggerNotice(nextVerified ? 'Doctor credentials APPROVED and VERIFIED' : 'Doctor verification REVOKED')
    } catch (err) {
      console.error(err)
      triggerNotice('Credential verification toggle failed.')
    } finally {
      setSyncStatus('synced')
    }
  }

  // Filter listings based on Search & Status select
  const getFilteredDoctors = () => {
    const query = searchQuery.toLowerCase().trim()
    return doctorsList.filter(d => {
      const matchesSearch = d.name.toLowerCase().includes(query) || d.specialty.toLowerCase().includes(query) || d.license.toLowerCase().includes(query)
      const matchesStatus = statusFilter === 'All Status' || d.status.toLowerCase() === statusFilter.toLowerCase()
      return matchesSearch && matchesStatus
    })
  }

  const filteredDoctors = getFilteredDoctors()

  // Calculated KPI numbers
  const pendingCount = doctorsList.filter(d => !d.verified).length
  const verifiedCount = doctorsList.filter(d => d.verified).length

  // Authentication & Access Control Render
  if (authLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-[var(--cyan)]/20 animate-pulse" />
          <div className="absolute inset-0 rounded-full border-4 border-t-[var(--cyan)] border-r-[var(--purple)] animate-spin" />
        </div>
        <p className="text-xs text-[var(--cyan)] font-mono uppercase tracking-widest animate-pulse">
          AUDITING CLINICIAN PRIVILEGES...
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
      
      {/* Navigation and Top Headers */}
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
            Doctor & Specialist Registry
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Authenticate license validations, audit clinical practices, and regulate doctor consult directories.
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

      {/* Floating Notice */}
      {consoleNotice && (
        <div className="p-3.5 rounded-xl border border-cyan-500 bg-cyan-500/10 text-cyan-400 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 animate-scale-in">
          <FileCheck className="w-4.5 h-4.5 animate-pulse" />
          <span>{consoleNotice}</span>
        </div>
      )}

      {/* Verification Warning Alert if there are pending reviews */}
      {pendingCount > 0 && (
        <div className="p-4 rounded-xl border border-orange-500/35 bg-[#FFAF47]/5 backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-4 shadow-[0_0_20px_rgba(255,175,71,0.03)] border-l-4 border-l-orange-500">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-orange-400 animate-pulse shrink-0" />
            <div>
              <p className="text-xs font-bold text-orange-400 uppercase tracking-wide">
                Specialist Licensing Audit Queue
              </p>
              <p className="text-[10.5px] text-[var(--text-muted)] mt-0.5 leading-relaxed">
                There are currently <strong>{pendingCount}</strong> medical specialist applications awaiting licensing validation and verification key audits.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Stats KPI Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl border border-[#1E3A5F]/40 bg-[#0A1224]/20 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-[var(--cyan)] flex items-center justify-center">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] font-bold text-[var(--text-muted)] uppercase block">Total Clinicians</span>
            <span className="text-xl font-bold text-white font-mono">{doctorsList.length}</span>
          </div>
        </div>

        <div className="p-5 rounded-xl border border-[#1E3A5F]/40 bg-[#0A1224]/20 flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[var(--success)] flex items-center justify-center">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[9px] font-bold text-[var(--text-muted)] uppercase block">Verified Active</span>
            <span className="text-xl font-bold text-white font-mono">{verifiedCount}</span>
          </div>
        </div>

        <div className="p-5 rounded-xl border border-[#1E3A5F]/40 bg-[#0A1224]/20 flex items-center gap-4 col-span-2 sm:col-span-1">
          <div className="w-10 h-10 rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-400 flex items-center justify-center">
            <Award className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <span className="text-[9px] font-bold text-[var(--text-muted)] uppercase block">Pending Review</span>
            <span className="text-xl font-bold text-white font-mono">{pendingCount}</span>
          </div>
        </div>
      </div>

      {/* Filter Deck */}
      <div className="glass-card p-4 flex flex-col md:flex-row gap-3 border border-[#1E3A5F]/40 shadow-[0_0_15px_rgba(0,212,255,0.02)]">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search clinician database by name, specialty focus, or license code..."
            className="input-field pl-9 py-2 text-xs font-mono"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-[#050B18] border border-[#1E3A5F]/50 rounded-xl px-4 py-2 text-[10px] font-bold text-[var(--text-secondary)] cursor-pointer outline-none hover:border-[var(--cyan)]/40 transition-colors uppercase font-mono tracking-wider">
          <option value="All Status">All Status</option>
          <option value="active">Verified (Active)</option>
          <option value="pending">Review (Pending)</option>
        </select>
      </div>

      {/* Doctors Grid View */}
      {dbLoading ? (
        <div className="glass-card py-24 text-center border border-[#1E3A5F]/50 space-y-4">
          <Loader2 className="w-8 h-8 animate-spin text-[var(--cyan)] mx-auto" />
          <p className="text-[10px] font-mono text-[var(--text-muted)] uppercase tracking-widest animate-pulse">
            RETRIEVING REGISTERED CLINICAL LICENSES...
          </p>
        </div>
      ) : filteredDoctors.length === 0 ? (
        <div className="glass-card py-20 text-center text-xs text-[var(--text-muted)] font-mono border border-[#1E3A5F]/50 uppercase tracking-wider">
          NO MEDICAL SPECIALISTS MATCHING AUDIT SELECTION
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDoctors.map((d, i) => (
            <div
              key={d.id}
              className={`glass-card p-5 border border-[#1E3A5F]/50 flex flex-col justify-between hover:border-[var(--cyan)]/30 hover:shadow-[0_0_15px_rgba(0,212,255,0.03)] transition-all duration-300 animate-scale-in`}>
              
              <div>
                <div className="flex items-start justify-between mb-4 pb-3 border-b border-[#1E3A5F]/30">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold shadow-[0_0_10px_rgba(0,0,0,0.15)] shrink-0 ${
                      d.verified ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' : 'bg-orange-500/10 text-orange-400 border border-orange-500/20'
                    }`}>
                      <Stethoscope className="w-5 h-5 animate-pulse" />
                    </div>
                    <div>
                      <p className="font-bold text-sm text-[var(--text-primary)]">{d.name}</p>
                      <p className="text-[10px] text-[var(--cyan)] font-mono font-semibold uppercase mt-0.5 tracking-wider">{d.specialty}</p>
                    </div>
                  </div>
                  <div>
                    {d.verified ? (
                      <CheckCircle className="w-5 h-5 text-[var(--success)] shadow-glow" />
                    ) : (
                      <XCircle className="w-5 h-5 text-orange-400" />
                    )}
                  </div>
                </div>

                <div className="space-y-2.5 text-xs bg-[#0A1224]/30 border border-[#1E3A5F]/35 p-3 rounded-xl mb-4 font-mono">
                  <div className="flex justify-between items-center">
                    <span className="text-[var(--text-muted)] text-[10px]">Medical License:</span>
                    <span className="font-semibold text-white tracking-wider">{d.license}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[var(--text-muted)] text-[10px]">Experience Level:</span>
                    <span className="font-semibold text-[var(--cyan)]">{d.experience} Years Practice</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[var(--text-muted)] text-[10px]">Verification Code:</span>
                    <span className="font-semibold text-[var(--text-secondary)]">{d.id.substring(0, 10).toUpperCase()}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-2">
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider font-mono ${
                  d.status === 'active' ? 'text-[var(--success)] bg-emerald-500/5 border-emerald-500/20' : 'text-orange-400 bg-orange-500/5 border-orange-500/20'
                }`}>
                  {d.verified ? 'VERIFIED' : 'PENDING REVIEW'}
                </span>
                
                {/* Verification toggler button */}
                <button
                  onClick={() => handleToggleVerify(d.id, d.verified)}
                  className={`flex-1 py-1.5 px-3 rounded-xl border text-[10px] font-bold tracking-widest cursor-pointer active:scale-95 transition-all flex items-center justify-center gap-1.5 ${
                    d.verified
                      ? 'bg-orange-500/10 border-orange-500/35 text-orange-400 hover:bg-orange-500/20'
                      : 'bg-emerald-500/10 border-emerald-500/35 text-[var(--success)] hover:bg-emerald-500/20'
                  }`}>
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>{d.verified ? 'REVOKE STATUS' : 'AUTHORIZE LICENSE'}</span>
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  )
}
