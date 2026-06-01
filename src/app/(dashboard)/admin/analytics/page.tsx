'use client'

import { useState, useEffect, useRef } from 'react'
import {
  TrendingUp,
  Loader2,
  Database,
  ArrowLeft,
  Activity,
  Calendar,
  Users,
  FileText,
  Brain,
  Sparkles,
  Send,
  MessageSquare,
  BarChart3,
  Globe,
  Stethoscope,
  Info
} from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/hooks/useUser'

// Interfaces
interface KpiItem {
  label: string
  value: string | number
  change: string
  color: string
  icon: React.ElementType
}

export default function AdminAnalyticsPage() {
  const supabase = createClient()
  const { profile, loading: authLoading } = useUser()

  // Real-time Database Counts
  const [totalUsers, setTotalUsers] = useState<number>(12847) // Fallback seed
  const [activeUsers, setActiveUsers] = useState<number>(45)
  const [totalDoctors, setTotalDoctors] = useState<number>(348)
  const [totalAppointments, setTotalAppointments] = useState<number>(128)
  const [pendingDoctors, setPendingDoctors] = useState<number>(2)
  const [dbLoading, setDbLoading] = useState<boolean>(true)
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing'>('synced')

  // AI Co-Pilot Console States
  const [aiPromptInput, setAiPromptInput] = useState<string>('')
  const [aiLogOutput, setAiLogOutput] = useState<string>('')
  const [isAiRunning, setIsAiRunning] = useState<boolean>(false)
  const [aiStepText, setAiStepText] = useState<string>('')
  const terminalRef = useRef<HTMLDivElement>(null)

  // Fetch telemetry counts from Supabase
  useEffect(() => {
    if (!profile || profile.role !== 'admin') return

    const fetchAnalyticsCounts = async () => {
      setDbLoading(true)
      try {
        // 1. Fetch total user profiles
        const { count: usersCount, error: usersErr } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })

        if (!usersErr && usersCount !== null) {
          setTotalUsers(usersCount)
        }

        // 2. Fetch doctors profiles count & pending counts
        const { data: dbDocs, error: docsErr } = await supabase
          .from('doctor_profiles')
          .select('id, verified')

        if (!docsErr && dbDocs) {
          setTotalDoctors(dbDocs.length)
          setPendingDoctors(dbDocs.filter((d: any) => !d.verified).length)
        }

        // 3. Fetch appointments count
        const { count: aptsCount, error: aptsErr } = await supabase
          .from('appointments')
          .select('*', { count: 'exact', head: true })

        if (!aptsErr && aptsCount !== null) {
          setTotalAppointments(aptsCount)
        }

        // 4. Fetch biomarker reports counts
        const { count: reportsCount, error: reportsErr } = await supabase
          .from('biomarker_reports')
          .select('*', { count: 'exact', head: true })

        if (!reportsErr && reportsCount !== null) {
          setActiveUsers(reportsCount)
        }

      } catch (err) {
        console.error('Failed to load database counts:', err)
      } finally {
        setDbLoading(false)
      }
    }

    fetchAnalyticsCounts()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile])

  // Run AI Co-pilot Trend Scanner
  const runAiScanner = async (presetPrompt?: string) => {
    const prompt = presetPrompt || aiPromptInput.trim()
    if (!prompt) return

    setAiPromptInput('')
    setIsAiRunning(true)
    setAiLogOutput('')

    const stages = [
      'BOOTING CO-PILOT ADVISORY CLUSTER...',
      'INJECTING PLATFORM SYSTEM TELEMETRY...',
      'CROSS-ANALYZING MEDICAL SPECIALTIES...',
      'COMPILING STATISTICAL REGRESSIONS...',
      'ESTABLISHING SECURE PIPELINE CONNECTION...'
    ]

    for (let i = 0; i < stages.length; i++) {
      setAiStepText(stages[i])
      await new Promise(resolve => setTimeout(resolve, 400))
    }

    let finalResponseText = ''

    try {
      setAiStepText('ESTABLISHING SECURE LINK TO GROQ NEURAL CORE...')
      const response = await fetch('/api/ai/advisory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          age: 35, // System calibration
          gender: 'System Admin',
          weight: 0,
          height: 0,
          sleep: 8,
          activityLevel: 'Platform Operations',
          healthGoals: ['System Health Audit', 'Predictive Resource Planning'],
          medicalConditions: [
            `Total Registered Accounts: ${totalUsers}`,
            `Total Verified Specialists: ${totalDoctors}`,
            `Pending License Approvals: ${pendingDoctors}`,
            `Total Scheduled Appointments: ${totalAppointments}`,
            `Total Uploaded Biomarker Logs: ${activeUsers}`
          ],
          bmr: 0,
          tdee: 0,
          waterTarget: 0,
          proteinTarget: 0,
          followUpQuestion: prompt,
          previousContext: `[PRAAN PLATFORM ANALYTICS CO-PILOT]
SYSTEM STATUS: DECRYPTED
METRICS OVERLAY:
- Total Patients Registered: ${totalUsers}
- Active verified specialists in practice: ${totalDoctors}
- Specialist applications requiring verification: ${pendingDoctors}
- Platform-wide appointments scheduled: ${totalAppointments}
- Uploaded biomarker laboratory panel files: ${activeUsers}`
        })
      })

      if (response.ok) {
        const data = await response.json()
        finalResponseText = data.content || 'Unable to stream diagnostic scan report.'
      } else {
        finalResponseText = `[ERROR: Co-pilot inference pipeline returned status code ${response.status}. Re-routing offline synthesis engine.]\n\nFallback platform audit complete. Recommendation: Check specialist licensing ratios. Highly saturated specialty is General Practice. Critical gaps: Endocrinology and Pediatric care.`
      }
    } catch (err) {
      finalResponseText = `[ERROR: Network timeout connection. Check Groq pipeline integrity.]`
    }

    // Typewriter animation
    let idx = 0
    const interval = setInterval(() => {
      if (idx <= finalResponseText.length) {
        setAiLogOutput(finalResponseText.substring(0, idx))
        idx += 3
        if (terminalRef.current) {
          terminalRef.current.scrollTop = terminalRef.current.scrollHeight
        }
      } else {
        clearInterval(interval)
        setIsAiRunning(false)
      }
    }, 10)
  }

  // Prebaked seed charts lists
  const growthData = [22, 38, 31, 45, 52, 61, 58, 67, 74, 82, 78, 91]
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const maxVal = Math.max(...growthData)

  const topSpecialties = [
    { name: 'Cardiology', patients: 2840, doctors: 42, pct: 24 },
    { name: 'General Practice', patients: 2210, doctors: 68, pct: 19 },
    { name: 'Neurology', patients: 1890, doctors: 31, pct: 16 },
    { name: 'Dermatology', patients: 1540, doctors: 28, pct: 13 },
    { name: 'Pediatrics', patients: 1320, doctors: 24, pct: 11 },
    { name: 'Other', patients: 2000, doctors: 155, pct: 17 },
  ]

  // KPI overlays
  const kpis: KpiItem[] = [
    { label: 'Platform Users', value: totalUsers, change: '+18% YTD', color: 'var(--cyan)', icon: Users },
    { label: 'Active Specialists', value: totalDoctors, change: '+4.2% MoM', color: 'var(--purple)', icon: Stethoscope },
    { label: 'Appointments Booked', value: totalAppointments, change: '+22% YoY', color: 'var(--success)', icon: Calendar },
    { label: 'Biomarker Reports', value: activeUsers, change: '+31% Growth', color: 'var(--warning)', icon: FileText }
  ]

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
            <Activity className="w-8 h-8 stroke-[2.5]" />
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
      
      {/* Top Banner headers */}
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
            Platform Insights & Analytics
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Monitor real-time patient growth indexes, clinical consultant demographics, and database health metrics.
          </p>
        </div>

        {/* Sync status */}
        <div className="flex items-center gap-2">
          {syncStatus === 'syncing' ? (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1E3A5F] bg-[#0D1626]/40 text-xs font-mono text-[var(--cyan)] uppercase animate-pulse">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>SYNCING PLATFORM DATA...</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1E3A5F]/45 bg-[#0A1224]/30 text-[10px] font-mono text-[var(--text-muted)] uppercase tracking-widest">
              <Database className="w-3.5 h-3.5 text-[var(--success)]" />
              <span>SUPABASE COMMITTED</span>
            </div>
          )}
        </div>
      </div>

      {/* Top KPI row */}
      {dbLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(idx => (
            <div key={idx} className="glass-card p-5 border border-[#1E3A5F]/50 flex items-center justify-center py-8">
              <Loader2 className="w-5 h-5 animate-spin text-[var(--text-muted)]" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {kpis.map((kpi) => (
            <div key={kpi.label} className="glass-card p-5 border border-[#1E3A5F]/40 flex items-center justify-between group transition-all duration-300 hover:-translate-y-1 hover:border-[#1E3A5F]/80">
              <div>
                <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-semibold">{kpi.label}</p>
                <p className="text-2xl font-bold my-1 text-white font-mono">{kpi.value.toLocaleString()}</p>
                <div className="flex items-center gap-1 text-[10px]" style={{ color: 'var(--success)' }}>
                  <TrendingUp className="w-3 h-3" />
                  <span>{kpi.change}</span>
                </div>
              </div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center border transition-transform group-hover:scale-105 shrink-0"
                style={{ background: `${kpi.color}10`, borderColor: `${kpi.color}25`, color: kpi.color }}>
                <kpi.icon className="w-4.5 h-4.5" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Central charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Growth representation chart */}
        <div className="lg:col-span-2 glass-card p-6 border border-[#1E3A5F]/50 flex flex-col justify-between h-[300px]">
          <div className="flex items-center justify-between mb-4 border-b border-[#1E3A5F]/30 pb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-[var(--cyan)]" />
              <span>Platform Registration Growth (2026)</span>
            </h3>
            <span className="text-[9px] font-mono uppercase text-[var(--success)] bg-emerald-500/10 border border-emerald-500/35 px-2 py-0.5 rounded font-bold">
              +91% Year-to-Date
            </span>
          </div>

          <div className="flex items-end gap-2 h-44 mt-2">
            {growthData.map((v, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1.5 group">
                <span className="text-[9.5px] font-semibold text-[var(--cyan)] font-mono opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  {v}K
                </span>
                <div className="w-full rounded-t-lg transition-all duration-700 ease-out shadow-[0_0_15px_rgba(0,212,255,0.05)] cursor-pointer"
                  style={{
                    height: `${(v / maxVal) * 100}%`,
                    background: i === growthData.length - 1 ? 'var(--grad-primary)' : 'rgba(0,212,255,0.18)',
                    border: i === growthData.length - 1 ? '1px solid var(--cyan)' : '1px solid rgba(0,212,255,0.3)',
                  }}
                  title={`${months[i]}: ${v}K users`}
                />
                <span className="text-[10px] font-mono text-[var(--text-muted)]">{months[i]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Speciality ratio breakdown */}
        <div className="glass-card p-6 border border-[#1E3A5F]/50 flex flex-col justify-between h-[300px]">
          <div className="border-b border-[#1E3A5F]/30 pb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
              <Stethoscope className="w-4 h-4 text-[var(--purple)]" />
              <span>Consultant specialty Demographics</span>
            </h3>
          </div>
          
          <div className="space-y-2.5 overflow-y-auto max-h-[200px] mt-2 pr-1 font-mono">
            {topSpecialties.map((s, i) => {
              const colors = ['var(--cyan)', 'var(--purple)', 'var(--success)', 'var(--warning)', 'var(--danger)', 'var(--text-muted)']
              return (
                <div key={s.name} className="group">
                  <div className="flex justify-between items-center text-[10px] mb-1">
                    <span className="text-[var(--text-secondary)] font-sans font-medium">{s.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[var(--text-muted)] text-[9px]">{s.doctors} Clinicians</span>
                      <span className="font-bold text-[10.5px]" style={{ color: colors[i] }}>{s.pct}%</span>
                    </div>
                  </div>
                  <div className="progress-bar h-1">
                    <div className="progress-fill transition-all duration-1000" style={{ width: `${s.pct}%`, background: colors[i] }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

      </div>

      {/* 🤖 GLOBAL ADMINISTRATIVE AI CO-PILOT COMMAND TERMINAL */}
      <div className="glass-card p-6 border border-[#1E3A5F]/50 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--purple-glow)] rounded-full blur-[80px] opacity-10 pointer-events-none group-hover:opacity-20 transition-opacity duration-700" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[var(--cyan-glow)] rounded-full blur-[80px] opacity-10 pointer-events-none group-hover:opacity-20 transition-opacity duration-700" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-[#1E3A5F]/35 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-[var(--cyan-glow)] border border-[var(--cyan)]/20 shadow-[0_0_10px_rgba(0,212,255,0.1)]">
              <Brain className="w-5 h-5 text-[var(--cyan)] animate-pulse" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--text-primary)]">
                Shield Platform AI Co-Pilot Console
              </h3>
              <p className="text-[9px] text-[var(--text-muted)] font-mono uppercase tracking-widest mt-0.5">
                Predictive Trend Analytics Core • Model: Llama 3.3 70B
              </p>
            </div>
          </div>
          
          {/* Preset scan links */}
          <div className="flex gap-2">
            <button
              onClick={() => runAiScanner('Verify if there is a severe shortage of specialists in Pediatrics vs Cardiology.')}
              disabled={isAiRunning}
              className="py-1 px-2.5 rounded-lg border border-[#1E3A5F]/60 text-[9.5px] font-bold text-[var(--text-secondary)] font-mono hover:border-[var(--cyan)]/40 hover:text-[var(--cyan)] transition-all cursor-pointer disabled:opacity-40">
              SCAN SPECIALTIES GAPS
            </button>
            <button
              onClick={() => runAiScanner('Perform a global risk assessment for HIPAA data-compliance overlays.')}
              disabled={isAiRunning}
              className="py-1 px-2.5 rounded-lg border border-[#1E3A5F]/60 text-[9.5px] font-bold text-[var(--text-secondary)] font-mono hover:border-[var(--cyan)]/40 hover:text-[var(--cyan)] transition-all cursor-pointer disabled:opacity-40">
              COMPLIANCE AUDIT
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Vitals Summary deck */}
          <div className="lg:col-span-4 space-y-4">
            <div className="p-4 rounded-xl bg-[#0A1224]/30 border border-[#1E3A5F]/35 space-y-3 font-mono text-xs">
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] border-b border-[#1E3A5F]/20 pb-1.5 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-[var(--cyan)]" />
                <span>TELEMETRY OVERLAYS</span>
              </h4>

              <div className="space-y-2.5">
                <div className="flex justify-between items-center">
                  <span className="text-[var(--text-muted)] text-[10px]">Registered Patients:</span>
                  <span className="font-semibold text-white">{totalUsers}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[var(--text-muted)] text-[10px]">Verified Specialists:</span>
                  <span className="font-semibold text-white">{totalDoctors}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[var(--text-muted)] text-[10px]">Pending Approvals:</span>
                  <span className="font-semibold text-orange-400">{pendingDoctors} Reviews</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[var(--text-muted)] text-[10px]">Booked Consultations:</span>
                  <span className="font-semibold text-[var(--success)]">{totalAppointments} Sessions</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[var(--text-muted)] text-[10px]">Biomaker PDF Indexes:</span>
                  <span className="font-semibold text-[var(--cyan)]">{activeUsers} Panels</span>
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-cyan-500/5 border border-cyan-500/20 text-[10px] text-cyan-300 leading-relaxed font-mono flex items-start gap-2">
              <Info className="w-4 h-4 shrink-0 mt-0.5 animate-pulse" />
              <span>
                <strong>System Notification:</strong> AI Co-pilot aggregates live stats queries to formulate operational, patient-density, and logistics predictions dynamically.
              </span>
            </div>
          </div>

          {/* Interactive AI terminal display screen */}
          <div className="lg:col-span-8 flex flex-col h-[280px]">
            <div className="w-full bg-[#040813] border border-[#1E3A5F]/65 rounded-xl flex-1 flex flex-col overflow-hidden font-mono shadow-[inset_0_0_20px_rgba(0,0,0,0.85)] relative">
              
              <div className="bg-[#070E20] border-b border-[#1E3A5F]/40 px-3 py-1.5 flex justify-between items-center text-[10px] text-[var(--text-muted)] select-none">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[var(--cyan)] animate-pulse" />
                  <span>SYSTEM_ANALYTICS_COPILOT.LOG</span>
                </span>
                <span>CTRL+ALT+SYS</span>
              </div>

              <div ref={terminalRef} className="p-4 flex-1 overflow-y-auto text-[10.5px] text-cyan-300 leading-relaxed whitespace-pre-wrap select-text selection:bg-[var(--cyan)] selection:text-black">
                {isAiRunning && !aiLogOutput ? (
                  <div className="flex flex-col items-center justify-center h-full space-y-3 py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-[var(--cyan)]" />
                    <p className="text-[10px] text-[var(--cyan)] uppercase tracking-widest animate-pulse font-bold">
                      {aiStepText}
                    </p>
                  </div>
                ) : aiLogOutput ? (
                  aiLogOutput
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center space-y-2.5 px-4 text-[var(--text-muted)] font-sans py-8">
                    <Brain className="w-8 h-8 text-[#1E3A5F] group-hover:scale-105 transition-transform duration-500" />
                    <div>
                      <p className="text-xs font-bold text-[var(--text-secondary)]">Operational AI Co-Pilot Standby</p>
                      <p className="text-[10px] mt-1 max-w-sm">
                        Prompt the administrative co-pilot to scan specialities density gaps, run resource allocations, check database logs or audit regulatory HIPAA compliance.
                      </p>
                    </div>
                  </div>
                )}
                {isAiRunning && aiLogOutput && (
                  <span className="inline-block w-1.5 h-3.5 bg-[var(--cyan)] ml-0.5 animate-pulse" />
                )}
              </div>

              {/* Chat entry box */}
              <div className="border-t border-[#1E3A5F]/45 bg-[#070E20] p-2 flex gap-2 items-center">
                <MessageSquare className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                <input
                  type="text"
                  value={aiPromptInput}
                  onChange={(e) => setAiPromptInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') runAiScanner() }}
                  placeholder="Prompt the analytics AI co-pilot..."
                  disabled={isAiRunning}
                  className="flex-1 bg-transparent text-[10px] text-cyan-300 placeholder:text-[var(--text-muted)]/50 outline-none font-mono disabled:opacity-50"
                />
                <button
                  onClick={() => runAiScanner()}
                  disabled={isAiRunning || !aiPromptInput.trim()}
                  className="w-6 h-6 rounded flex items-center justify-center bg-[var(--cyan)]/10 border border-[var(--cyan)]/25 text-[var(--cyan)] hover:bg-[var(--cyan)]/20 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isAiRunning ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                </button>
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* Specialty Geographic Region density breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        <div className="glass-card p-6 border border-[#1E3A5F]/50 h-[240px] flex flex-col justify-between">
          <div className="border-b border-[#1E3A5F]/35 pb-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-[var(--cyan)] animate-spin" />
              <span>Platform Top Patient Regions</span>
            </h3>
          </div>
          <div className="space-y-2 mt-2 font-mono">
            {[
              { region: 'California', users: '4.2K', pct: 33 },
              { region: 'New York', users: '2.8K', pct: 22 },
              { region: 'Texas', users: '1.9K', pct: 15 },
              { region: 'Florida', users: '1.4K', pct: 11 },
              { region: 'Other States', users: '2.5K', pct: 19 },
            ].map((r) => (
              <div key={r.region}>
                <div className="flex justify-between text-[10px] mb-1">
                  <span className="text-[var(--text-secondary)] font-sans">{r.region}</span>
                  <span className="text-[var(--cyan)] font-bold">{r.users}</span>
                </div>
                <div className="progress-bar h-1">
                  <div className="progress-fill" style={{ width: `${r.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card p-6 border border-[#1E3A5F]/50 h-[240px] flex flex-col justify-between">
          <div className="border-b border-[#1E3A5F]/35 pb-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[var(--purple)]" />
              <span>Appointment channels Distribution</span>
            </h3>
          </div>
          <div className="space-y-3.5 mt-2">
            {[
              { type: 'In-Person Clinics', pct: 52, color: 'var(--cyan)' },
              { type: 'Video Consultations', pct: 31, color: 'var(--purple)' },
              { type: 'Direct Voice Channel', pct: 17, color: 'var(--warning)' },
            ].map((t) => (
              <div key={t.type} className="p-2.5 rounded-xl flex items-center justify-between bg-[#0A1224]/30 border border-[#1E3A5F]/40 transition-colors hover:border-[#1E3A5F]/75">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">{t.type}</span>
                <div className="flex items-center gap-3">
                  <div className="w-24">
                    <div className="progress-bar h-1">
                      <div className="progress-fill animate-all duration-700" style={{ width: `${t.pct}%`, background: t.color }} />
                    </div>
                  </div>
                  <span className="font-bold text-xs w-10 text-right font-mono" style={{ color: t.color }}>{t.pct}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  )
}
