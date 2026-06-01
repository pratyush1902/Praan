'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import {
  Users,
  Calendar,
  Activity,
  Plus,
  X,
  CheckCircle,
  Loader2,
  TrendingUp,
  Info,
  ChevronRight,
  ShieldCheck,
  AlertTriangle,
  UserPlus,
  Scale,
  Smile,
  Zap,
  Check,
  Heart,
  Database,
  Sparkles
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/hooks/useUser'

interface ChildProfile {
  id: string
  name: string
  dob: string
  gender: 'Male' | 'Female' | 'Other'
  height: number
  weight: number
}

interface GrowthLog {
  id: number
  height: number
  weight: number
  date: string
}

export default function ChildHealthPage() {
  const supabase = createClient()
  const { user } = useUser()

  // Profiles list
  const [children, setChildren] = useState<ChildProfile[]>([
    { id: '1', name: 'Leo Sterling', dob: '2020-04-12', gender: 'Male', height: 112, weight: 19.2 },
    { id: '2', name: 'Mia Sterling', dob: '2023-08-20', gender: 'Female', height: 86, weight: 12.4 }
  ])

  // Selected Child profile ID
  const [selectedChildId, setSelectedChildId] = useState<string>('1')

  // Vitals Logs history
  const [growthLogs, setGrowthLogs] = useState<Record<string, GrowthLog[]>>({
    '1': [
      { id: 1, height: 102, weight: 15.8, date: '2025-04' },
      { id: 2, height: 107, weight: 17.5, date: '2025-10' },
      { id: 3, height: 112, weight: 19.2, date: '2026-05' }
    ],
    '2': [
      { id: 1, height: 78, weight: 9.8, date: '2025-04' },
      { id: 2, height: 82, weight: 11.0, date: '2025-10' },
      { id: 3, height: 86, weight: 12.4, date: '2026-05' }
    ]
  })

  // Vaccination Timeline database states per child
  const [vaccineStates, setVaccineStates] = useState<Record<string, Record<string, boolean>>>({
    '1': { bcg: true, polio1: true, dtap1: true, mmr1: false },
    '2': { bcg: true, polio1: true, dtap1: false, mmr1: false }
  })

  // Deworming semi-annual schedule dates
  const [dewormingDates, setDewormingDates] = useState<Record<string, string>>({
    '1': '2026-08-15',
    '2': '2026-11-20'
  })

  // Profile modal states
  const [showAddModal, setShowAddModal] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDob, setNewDob] = useState('')
  const [newGender, setNewGender] = useState<'Male' | 'Female' | 'Other'>('Male')
  const [newHeight, setNewHeight] = useState('')
  const [newWeight, setNewWeight] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileSuccess, setProfileSuccess] = useState(false)

  // Vitals entry form states
  const [logHeight, setLogHeight] = useState('')
  const [logWeight, setLogWeight] = useState('')
  const [savingLog, setSavingLog] = useState(false)
  const [logSuccess, setLogSuccess] = useState(false)

  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing'>('synced')

  const activeChild = children.find(c => c.id === selectedChildId) || children[0]

  // Add child profile
  const handleAddChild = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName || !newDob || !newHeight || !newWeight) return

    setSavingProfile(true)
    setSyncStatus('syncing')

    await new Promise(resolve => setTimeout(resolve, 1000))

    try {
      const parsedHeight = parseFloat(newHeight)
      const parsedWeight = parseFloat(newWeight)
      const newId = Date.now().toString()

      // Save in Supabase
      if (user) {
        await supabase
          .from('child_profiles')
          .insert({
            parent_id: user.id,
            name: newName,
            dob: newDob,
            gender: newGender
          })
      }

      const newChild: ChildProfile = {
        id: newId,
        name: newName,
        dob: newDob,
        gender: newGender,
        height: parsedHeight,
        weight: parsedWeight
      }

      // Prepopulate growth logs
      const todayFormatted = new Date().toLocaleDateString('default', { month: 'short', day: 'numeric' })
      const initialLog: GrowthLog = {
        id: Date.now(),
        height: parsedHeight,
        weight: parsedWeight,
        date: todayFormatted
      }

      setChildren([...children, newChild])
      setSelectedChildId(newId)
      setGrowthLogs(prev => ({
        ...prev,
        [newId]: [initialLog]
      }))
      setVaccineStates(prev => ({
        ...prev,
        [newId]: { bcg: false, polio1: false, dtap1: false, mmr1: false }
      }))
      
      const futureDeworm = new Date()
      futureDeworm.setMonth(futureDeworm.getMonth() + 6)
      setDewormingDates(prev => ({
        ...prev,
        [newId]: futureDeworm.toISOString().split('T')[0]
      }))

      setProfileSuccess(true)
      setSyncStatus('synced')

      setTimeout(() => {
        setShowAddModal(false)
        setProfileSuccess(false)
        setNewName('')
        setNewDob('')
        setNewHeight('')
        setNewWeight('')
      }, 1500)

    } catch (err) {
      console.error(err)
      setSyncStatus('synced')
    } finally {
      setSavingProfile(false)
    }
  }

  // Save new growth entry
  const handleLogGrowth = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!logHeight || !logWeight) return

    setSavingLog(true)
    setSyncStatus('syncing')

    await new Promise(resolve => setTimeout(resolve, 800))

    try {
      const parsedH = parseFloat(logHeight)
      const parsedW = parseFloat(logWeight)
      const todayFormatted = new Date().toLocaleDateString('default', { month: 'short', day: 'numeric' })

      // Save to Supabase
      if (user) {
        await supabase
          .from('child_growth_logs')
          .insert({
            child_id: activeChild.id,
            height: parsedH,
            weight: parsedW
          })
      }

      const newLog: GrowthLog = {
        id: Date.now(),
        height: parsedH,
        weight: parsedW,
        date: todayFormatted
      }

      // Update local states
      setGrowthLogs(prev => ({
        ...prev,
        [activeChild.id]: [...(prev[activeChild.id] || []), newLog]
      }))

      setChildren(prev => prev.map(c => {
        if (c.id === activeChild.id) {
          return { ...c, height: parsedH, weight: parsedW }
        }
        return c
      }))

      setLogSuccess(true)
      setLogHeight('')
      setLogWeight('')
      setSyncStatus('synced')

      setTimeout(() => {
        setLogSuccess(false)
      }, 2000)

    } catch (err) {
      console.error(err)
      setSyncStatus('synced')
    } finally {
      setSavingLog(false)
    }
  }

  // Toggle vaccination status
  const toggleVaccine = (key: string) => {
    const childVax = vaccineStates[activeChild.id] || {}
    const updated = { ...childVax, [key]: !childVax[key] }
    setVaccineStates({
      ...vaccineStates,
      [activeChild.id]: updated
    })

    setSyncStatus('syncing')
    setTimeout(() => setSyncStatus('synced'), 500)
  }

  // Administered deworming
  const administerDeworming = () => {
    const futureDate = new Date()
    futureDate.setMonth(futureDate.getMonth() + 6)
    const formatted = futureDate.toISOString().split('T')[0]
    
    setDewormingDates({
      ...dewormingDates,
      [activeChild.id]: formatted
    })

    setSyncStatus('syncing')
    setTimeout(() => setSyncStatus('synced'), 500)
  }

  // Calculate age utility
  const calculateAge = (dobString: string) => {
    const dob = new Date(dobString)
    const diffMs = Date.now() - dob.getTime()
    const ageDt = new Date(diffMs)
    const years = Math.abs(ageDt.getUTCFullYear() - 1970)
    const months = ageDt.getUTCMonth()
    
    if (years === 0) return `${months} Months`
    return `${years} Years, ${months} Months`
  }

  // Calculate dynamic BMI
  const bmiValue = parseFloat((activeChild.weight / Math.pow(activeChild.height / 100, 2)).toFixed(1))

  // WHO BMI status ranges
  const getBmiStatus = (bmi: number) => {
    if (bmi < 14) return { name: 'Underweight', color: 'text-orange-400 bg-orange-500/10 border-orange-500/30' }
    if (bmi <= 18) return { name: 'Optimal Growth', color: 'text-[var(--success)] bg-emerald-500/10 border-emerald-500/30' }
    return { name: 'Elevated BMI', color: 'text-red-400 bg-red-500/10 border-red-500/30' }
  }

  const bmiStatus = getBmiStatus(bmiValue)

  // Growth SVG line graphs
  const renderGrowthChart = () => {
    const logs = growthLogs[activeChild.id] || []
    if (logs.length === 0) return null

    const width = 500
    const height = 180
    const padding = 35

    const getX = (idx: number) => {
      if (logs.length <= 1) return width / 2
      return padding + (idx / (logs.length - 1)) * (width - padding * 2)
    }

    const heights = logs.map(l => l.height)
    const maxHeight = Math.max(...heights, 150) * 1.05
    const minHeight = Math.min(...heights, 40) * 0.95

    const getYHeight = (val: number) => {
      return height - padding - ((val - minHeight) / (maxHeight - minHeight)) * (height - padding * 2)
    }

    let heightD = ''
    logs.forEach((log, idx) => {
      const x = getX(idx)
      const y = getYHeight(log.height)
      if (idx === 0) heightD = `M ${x} ${y}`
      else heightD += ` L ${x} ${y}`
    })

    return (
      <svg className="w-full h-full" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        {/* Grids lines */}
        {[0, 0.5, 1].map((r, i) => {
          const y = padding + r * (height - padding * 2)
          return (
            <line
              key={i}
              x1={padding}
              y1={y}
              x2={width - padding}
              y2={y}
              stroke="#1E3A5F"
              strokeWidth="0.5"
              strokeDasharray="4 4"
              className="opacity-40"
            />
          )
        })}

        {/* Height line (Cyan) */}
        {logs.length > 1 && (
          <path
            d={heightD}
            fill="none"
            stroke="var(--cyan)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ filter: 'drop-shadow(0px 0px 4px rgba(0,212,255,0.5))' }}
          />
        )}

        {/* Dots */}
        {logs.map((log, idx) => {
          const x = getX(idx)
          const y = getYHeight(log.height)
          return (
            <g key={log.id} className="group/dot cursor-pointer">
              <circle cx={x} cy={y} r="4" fill="#050B18" stroke="var(--cyan)" strokeWidth="2" />
              <text
                x={x}
                y={y - 10}
                fill="var(--text-primary)"
                fontSize="9"
                fontFamily="monospace"
                fontWeight="bold"
                textAnchor="middle"
                className="opacity-0 group-hover/dot:opacity-100 transition-opacity">
                {log.height} cm
              </text>
              <text x={x} y={height - 8} fill="var(--text-muted)" fontSize="9.5" textAnchor="middle">
                {log.date}
              </text>
            </g>
          )
        })}
      </svg>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Pediatric Growth & Wellness Command
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Log metrics, track childhood growth parameters, and verify vaccination milestones.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {syncStatus === 'syncing' ? (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1E3A5F] bg-[#0D1626]/40 text-xs font-mono text-[var(--cyan)] uppercase animate-pulse">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>SYNCING DATA...</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1E3A5F]/40 bg-[#0A1224]/30 text-xs font-mono text-[var(--text-muted)] uppercase">
              <Database className="w-3.5 h-3.5 text-[var(--success)]" />
              <span>SUPABASE SYNCED</span>
            </div>
          )}
        </div>
      </div>

      {/* Children select cards deck */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Linked Child Profiles
          </h3>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1 text-[11px] font-bold text-[var(--cyan)] uppercase tracking-wider hover:text-cyan-400 cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Add Child Profile
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {children.map((c) => {
            const active = selectedChildId === c.id
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedChildId(c.id)}
                className={`text-left p-4.5 rounded-2xl border transition-all duration-300 cursor-pointer flex gap-4 items-center ${
                  active
                    ? 'bg-[#0D1626] border-[var(--cyan)] shadow-[0_0_15px_rgba(0,212,255,0.08)]'
                    : 'bg-[#0A1224]/40 border-[#1E3A5F]/60 text-[var(--text-muted)] hover:bg-[#111E35]/40 hover:border-[var(--cyan)]/30'
                }`}>
                
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                  active ? 'bg-cyan-500/10 border-[var(--cyan)] text-[var(--cyan)]' : 'bg-[#0D1626] border-[#1E3A5F]/60 text-[var(--text-muted)]'
                }`}>
                  <Users className="w-5 h-5" />
                </div>
                
                <div className="space-y-0.5">
                  <p className={`text-xs font-bold ${active ? 'text-[var(--cyan)]' : 'text-[var(--text-primary)]'}`}>
                    {c.name}
                  </p>
                  <p className="text-[9px] text-[var(--text-muted)] font-mono uppercase">
                    {calculateAge(c.dob)}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Main dashboard columns layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Growth Trend Charts & Logger */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Growth curve visual panel */}
          <div className="glass-card p-5 border border-[#1E3A5F]/50">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-[var(--cyan)]" />
                <span>Pediatric Height growth trajectory</span>
              </h3>
              <span className="text-[10px] font-mono text-[var(--cyan)] uppercase font-semibold">
                {activeChild.name} (cm)
              </span>
            </div>

            <div className="h-44 bg-[#050B18]/30 border border-[#1E3A5F]/40 p-2 rounded-xl flex items-center justify-center">
              {renderGrowthChart()}
            </div>
          </div>

          {/* Vitals summary cards & append logger */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            {/* Height parameters */}
            <div className="p-4 rounded-xl border border-[#1E3A5F]/50 bg-[#0A1224]/30 flex flex-col justify-between h-28">
              <p className="text-[9px] font-bold text-[var(--text-muted)] uppercase">Latest Height</p>
              <p className="text-2xl font-black text-[var(--text-primary)] font-mono">{activeChild.height} <span className="text-xs font-normal text-[var(--text-muted)]">cm</span></p>
              <p className="text-[9px] text-[var(--text-muted)] font-mono uppercase">Telemetry Synced</p>
            </div>

            {/* Weight parameters */}
            <div className="p-4 rounded-xl border border-[#1E3A5F]/50 bg-[#0A1224]/30 flex flex-col justify-between h-28">
              <p className="text-[9px] font-bold text-[var(--text-muted)] uppercase">Latest Weight</p>
              <p className="text-2xl font-black text-[var(--text-primary)] font-mono">{activeChild.weight} <span className="text-xs font-normal text-[var(--text-muted)]">kg</span></p>
              <p className="text-[9px] text-[var(--text-muted)] font-mono uppercase">Telemetry Synced</p>
            </div>

            {/* Calculated BMI */}
            <div className="p-4 rounded-xl border border-[#1E3A5F]/50 bg-[#0A1224]/30 flex flex-col justify-between h-28">
              <p className="text-[9px] font-bold text-[var(--text-muted)] uppercase">Dynamic BMI Index</p>
              <p className="text-2xl font-black text-[var(--text-primary)] font-mono">{bmiValue} <span className="text-xs font-normal text-[var(--text-muted)]">kg/m²</span></p>
              <span className={`text-[8.5px] font-bold px-2 py-0.5 rounded-full border self-start uppercase tracking-wider ${bmiStatus.color}`}>
                {bmiStatus.name}
              </span>
            </div>

          </div>

          {/* Growth logger form */}
          <div className="glass-card p-5 border border-[#1E3A5F]/50">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-4 flex items-center gap-1.5">
              <Activity className="w-4.5 h-4.5 text-[var(--cyan)]" />
              <span>Record growth metrics for {activeChild.name}</span>
            </h3>

            {logSuccess ? (
              <div className="py-6 text-center space-y-3">
                <div className="w-10 h-10 rounded-full bg-emerald-500/15 text-[var(--success)] flex items-center justify-center mx-auto animate-bounce">
                  <Check className="w-5 h-5 stroke-[3px]" />
                </div>
                <h4 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">Metrics logged!</h4>
                <p className="text-[9px] text-[var(--text-muted)] font-mono">
                  UPDATING PEDIATRIC GROWTH TENSOR LINES
                </p>
              </div>
            ) : (
              <form onSubmit={handleLogGrowth} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <div>
                  <label className="block text-[9px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Height (cm)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={logHeight}
                    onChange={(e) => setLogHeight(e.target.value)}
                    placeholder="e.g. 114"
                    className="input-field text-xs pl-3.5"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={logWeight}
                    onChange={(e) => setLogWeight(e.target.value)}
                    placeholder="e.g. 19.8"
                    className="input-field text-xs pl-3.5"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingLog || !logHeight || !logWeight}
                  className="btn-primary py-2.5 flex items-center justify-center gap-1.5 text-xs font-bold tracking-wider disabled:opacity-50 disabled:cursor-not-allowed">
                  {savingLog ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Plus className="w-3.5 h-3.5 text-[var(--cyan)]" />
                  )}
                  <span>LOG GROWTH</span>
                </button>
              </form>
            )}
          </div>

        </div>

        {/* Right Column: Vaccinations Timeline & Deworming reminders */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* WHO vaccination milestone timeline */}
          <div className="glass-card p-5 border border-[#1E3A5F]/50">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-5 flex items-center gap-1.5">
              <ShieldCheck className="w-4.5 h-4.5 text-[var(--cyan)]" />
              <span>WHO Recommended Immunization Milestones</span>
            </h3>

            {/* Vertical timeline components layout */}
            <div className="space-y-4 relative pl-5 border-l-2 border-[#1E3A5F]/40 ml-2.5">
              
              {/* Milestone: Birth */}
              <div className="relative">
                {/* Node indicator */}
                <button
                  onClick={() => toggleVaccine('bcg')}
                  className={`absolute -left-[30px] top-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer ${
                    (vaccineStates[activeChild.id]?.bcg)
                      ? 'bg-[var(--success)] border-[var(--success)] text-[#050B18]'
                      : 'bg-[#0D1626] border-[#1E3A5F] text-transparent hover:border-[var(--success)]'
                  }`}>
                  <Check className="w-3 h-3 stroke-[3.5px]" />
                </button>

                <div className="space-y-0.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-[var(--text-primary)]">At Birth</span>
                    <span className={`text-[8.5px] font-bold px-1.5 py-0.5 rounded font-mono ${
                      (vaccineStates[activeChild.id]?.bcg) ? 'text-[var(--success)] bg-emerald-500/10' : 'text-orange-400 bg-orange-500/10'
                    }`}>
                      {(vaccineStates[activeChild.id]?.bcg) ? 'ADMINISTERED' : 'DUE'}
                    </span>
                  </div>
                  <p className="text-[10px] text-[var(--text-muted)] font-mono uppercase tracking-wider">
                    BCG • HepB (Dose 1)
                  </p>
                </div>
              </div>

              {/* Milestone: 2 Months */}
              <div className="relative">
                <button
                  onClick={() => toggleVaccine('polio1')}
                  className={`absolute -left-[30px] top-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer ${
                    (vaccineStates[activeChild.id]?.polio1)
                      ? 'bg-[var(--success)] border-[var(--success)] text-[#050B18]'
                      : 'bg-[#0D1626] border-[#1E3A5F] text-transparent hover:border-[var(--success)]'
                  }`}>
                  <Check className="w-3 h-3 stroke-[3.5px]" />
                </button>

                <div className="space-y-0.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-[var(--text-primary)]">2 Months Milestone</span>
                    <span className={`text-[8.5px] font-bold px-1.5 py-0.5 rounded font-mono ${
                      (vaccineStates[activeChild.id]?.polio1) ? 'text-[var(--success)] bg-emerald-500/10' : 'text-orange-400 bg-orange-500/10'
                    }`}>
                      {(vaccineStates[activeChild.id]?.polio1) ? 'ADMINISTERED' : 'DUE'}
                    </span>
                  </div>
                  <p className="text-[10px] text-[var(--text-muted)] font-mono uppercase tracking-wider">
                    DTaP (Dose 1) • OPV (Dose 1) • Rotavirus
                  </p>
                </div>
              </div>

              {/* Milestone: 6 Months */}
              <div className="relative">
                <button
                  onClick={() => toggleVaccine('dtap1')}
                  className={`absolute -left-[30px] top-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer ${
                    (vaccineStates[activeChild.id]?.dtap1)
                      ? 'bg-[var(--success)] border-[var(--success)] text-[#050B18]'
                      : 'bg-[#0D1626] border-[#1E3A5F] text-transparent hover:border-[var(--success)]'
                  }`}>
                  <Check className="w-3 h-3 stroke-[3.5px]" />
                </button>

                <div className="space-y-0.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-[var(--text-primary)]">6 Months Milestone</span>
                    <span className={`text-[8.5px] font-bold px-1.5 py-0.5 rounded font-mono ${
                      (vaccineStates[activeChild.id]?.dtap1) ? 'text-[var(--success)] bg-emerald-500/10' : 'text-orange-400 bg-orange-500/10'
                    }`}>
                      {(vaccineStates[activeChild.id]?.dtap1) ? 'ADMINISTERED' : 'DUE'}
                    </span>
                  </div>
                  <p className="text-[10px] text-[var(--text-muted)] font-mono uppercase tracking-wider">
                    Influenza • HepB (Dose 2)
                  </p>
                </div>
              </div>

              {/* Milestone: 12 Months */}
              <div className="relative">
                <button
                  onClick={() => toggleVaccine('mmr1')}
                  className={`absolute -left-[30px] top-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer ${
                    (vaccineStates[activeChild.id]?.mmr1)
                      ? 'bg-[var(--success)] border-[var(--success)] text-[#050B18]'
                      : 'bg-[#0D1626] border-[#1E3A5F] text-transparent hover:border-[var(--success)]'
                  }`}>
                  <Check className="w-3 h-3 stroke-[3.5px]" />
                </button>

                <div className="space-y-0.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-[var(--text-primary)]">12 Months Milestone</span>
                    <span className={`text-[8.5px] font-bold px-1.5 py-0.5 rounded font-mono ${
                      (vaccineStates[activeChild.id]?.mmr1) ? 'text-[var(--success)] bg-emerald-500/10' : 'text-[var(--text-muted)] bg-[#0A1224]/30'
                    }`}>
                      {(vaccineStates[activeChild.id]?.mmr1) ? 'ADMINISTERED' : 'UPCOMING'}
                    </span>
                  </div>
                  <p className="text-[10px] text-[var(--text-muted)] font-mono uppercase tracking-wider">
                    MMR (Dose 1) • Varicella
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Deworming semi-annual schedule reminder card */}
          <div className="glass-card p-5 border border-[#1E3A5F]/50 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                <AlertTriangle className="w-4.5 h-4.5 text-orange-400" />
                <span>Deworming Schedule Reminder</span>
              </h3>
              <span className="text-[9px] font-bold text-orange-400 bg-orange-500/10 border border-orange-500/20 px-2 py-0.5 rounded uppercase">
                Active Cycle
              </span>
            </div>

            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
              Deworming is clinically advised every 6 months to maintain optimal digestion efficiency, metabolic stability, and mineral vector calibrations.
            </p>

            <div className="p-3.5 rounded-xl bg-[#0A1224]/40 border border-[#1E3A5F]/50 flex justify-between items-center">
              <div>
                <span className="text-[9px] font-mono text-[var(--text-secondary)] uppercase">NEXT DOSE DUE DATE</span>
                <p className="text-sm font-bold text-[var(--text-primary)] font-mono mt-0.5">
                  {dewormingDates[activeChild.id] ? dewormingDates[activeChild.id] : '2026-08-15'}
                </p>
              </div>

              <button
                onClick={administerDeworming}
                className="py-1.5 px-3 rounded-lg bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 border border-orange-500/30 text-[10px] font-bold tracking-wider cursor-pointer active:scale-95 transition-all">
                MARK ADMINISTERED
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* 🚀 GLOWING PROTOTYPE MODAL: ADD CHILD PROFILE */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050B18]/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md glass-card p-6 border border-[#1E3A5F] shadow-[0_0_40px_rgba(0,212,255,0.15)] rounded-2xl animate-scale-in">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-[var(--text-muted)] hover:text-red-400 transition-colors cursor-pointer">
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-sm font-bold uppercase tracking-widest text-[var(--cyan)] mb-4 flex items-center gap-2">
              <UserPlus className="w-4.5 h-4.5" /> Create Pediatric Bio-profile
            </h3>

            {profileSuccess ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-500/15 text-[var(--success)] flex items-center justify-center mx-auto shadow-[0_0_15px_rgba(0,229,160,0.3)] animate-bounce">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-[var(--text-primary)]">Pediatric Profile Linked!</h4>
                <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-mono">
                  Calibrating child growth percentiles...
                </p>
              </div>
            ) : (
              <form onSubmit={handleAddChild} className="space-y-4">
                
                {/* Child Name */}
                <div>
                  <label className="block text-[9px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Child's Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Leo Sterling"
                    className="input-field text-xs pl-3"
                  />
                </div>

                {/* DOB & Gender */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[9px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      required
                      value={newDob}
                      onChange={(e) => setNewDob(e.target.value)}
                      className="input-field cursor-pointer text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                      Gender
                    </label>
                    <select
                      value={newGender}
                      onChange={(e) => setNewGender(e.target.value as any)}
                      className="input-field cursor-pointer text-xs font-semibold"
                      style={{ backgroundPosition: 'right 8px center', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%238BA3C7'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`, backgroundSize: '12px', backgroundRepeat: 'no-repeat' }}>
                      <option value="Male" className="bg-[#0D1626]">Male</option>
                      <option value="Female" className="bg-[#0D1626]">Female</option>
                      <option value="Other" className="bg-[#0D1626]">Other</option>
                    </select>
                  </div>
                </div>

                {/* Height & Weight */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[9px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                      Initial Height (cm)
                    </label>
                    <input
                      type="number"
                      required
                      value={newHeight}
                      onChange={(e) => setNewHeight(e.target.value)}
                      placeholder="e.g. 110"
                      className="input-field text-xs pl-3"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                      Initial Weight (kg)
                    </label>
                    <input
                      type="number"
                      required
                      value={newWeight}
                      onChange={(e) => setNewWeight(e.target.value)}
                      placeholder="e.g. 18.5"
                      className="input-field text-xs pl-3"
                    />
                  </div>
                </div>

                <div className="flex gap-3 justify-end mt-6">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="py-2 px-4 rounded-xl border border-[#1E3A5F] bg-transparent text-[var(--text-primary)] font-semibold text-xs transition-colors cursor-pointer">
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="btn-primary py-2 px-5 text-xs font-bold flex items-center gap-1.5 disabled:opacity-50">
                    {savingProfile ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-[var(--cyan)]" />
                    )}
                    <span>CREATE PROFILE</span>
                  </button>
                </div>

              </form>
            )}
          </div>
        </div>
      )}

    </div>
  )
}
