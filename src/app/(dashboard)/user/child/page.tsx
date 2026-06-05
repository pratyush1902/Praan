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
  ShieldCheck,
  AlertTriangle,
  UserPlus,
  Scale,
  Check,
  Heart,
  Database,
  Sparkles
} from 'lucide-react'
import { useRouter } from 'next/navigation'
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
  id: string
  height: number
  weight: number
  date: string
}

export default function ChildHealthPage() {
  const supabase = createClient()
  const router = useRouter()
  const { user, profile, loading } = useUser()

  useEffect(() => {
    if (!loading && profile) {
      const cat = profile?.health_category || profile?.medical_conditions?.find(c => c.startsWith('Category:'))?.split(': ')[1] || 'lifestyle'
      if (cat !== 'child') {
        router.replace('/user/dashboard')
      }
    }
  }, [profile, loading, router])

  // Profiles list
  const [children, setChildren] = useState<ChildProfile[]>([])
  
  // Selected Child profile ID
  const [selectedChildId, setSelectedChildId] = useState<string>('')

  // Vitals Logs history
  const [growthLogs, setGrowthLogs] = useState<Record<string, GrowthLog[]>>({})

  // Persistent vaccine states and deworming schedule
  const [vaccineStates, setVaccineStates] = useState<Record<string, Record<string, boolean>>>({})
  const [dewormingDates, setDewormingDates] = useState<Record<string, string>>({})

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

  // Fetch children and logs from Supabase
  const fetchChildrenData = async () => {
    if (!user) return
    setSyncStatus('syncing')
    try {
      const { data: childData, error: childError } = await supabase
        .from('child_profiles')
        .select('*')
        .order('name', { ascending: true })

      if (childError) throw childError

      if (!childData || childData.length === 0) {
        setChildren([])
        setGrowthLogs({})
        setSyncStatus('synced')
        return
      }

      const childIds = childData.map(c => c.id)
      const { data: logsData, error: logsError } = await supabase
        .from('child_growth_logs')
        .select('*')
        .in('child_id', childIds)
        .order('recorded_at', { ascending: true })

      if (logsError) throw logsError

      const logsMap: Record<string, GrowthLog[]> = {}
      logsData?.forEach(log => {
        if (!logsMap[log.child_id]) {
          logsMap[log.child_id] = []
        }
        logsMap[log.child_id].push({
          id: log.id,
          height: Number(log.height),
          weight: Number(log.weight),
          date: new Date(log.recorded_at).toLocaleDateString('default', { month: 'short', day: 'numeric' })
        })
      })

      const childProfiles: ChildProfile[] = childData.map(c => {
        const childLogs = logsMap[c.id] || []
        const latestLog = childLogs[childLogs.length - 1] || null
        return {
          id: c.id,
          name: c.name,
          dob: c.dob,
          gender: c.gender as any,
          height: latestLog ? latestLog.height : 0,
          weight: latestLog ? latestLog.weight : 0
        }
      })

      setChildren(childProfiles)
      setGrowthLogs(logsMap)
      
      if (childProfiles.length > 0) {
        setSelectedChildId(prev => {
          const exists = childProfiles.some(c => c.id === prev)
          return exists ? prev : childProfiles[0].id
        })
      }
    } catch (err) {
      console.error('Error fetching children data:', err)
    } finally {
      setSyncStatus('synced')
    }
  }

  useEffect(() => {
    if (user) {
      fetchChildrenData()
    }
  }, [user])

  // Load vaccines and deworming from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedVax = localStorage.getItem('child_vax_states')
      const savedDeworm = localStorage.getItem('child_deworm_dates')
      if (savedVax) setVaccineStates(JSON.parse(savedVax))
      if (savedDeworm) setDewormingDates(JSON.parse(savedDeworm))
    }
  }, [])

  const activeChild = children.find(c => c.id === selectedChildId) || children[0] || null

  // Add child profile
  const handleAddChild = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName || !newDob || !newHeight || !newWeight) return

    setSavingProfile(true)
    setSyncStatus('syncing')

    try {
      const parsedHeight = parseFloat(newHeight)
      const parsedWeight = parseFloat(newWeight)

      if (user) {
        const { data: newChildData, error: childError } = await supabase
          .from('child_profiles')
          .insert({
            parent_id: user.id,
            name: newName,
            dob: newDob,
            gender: newGender
          })
          .select()
          .single()

        if (childError) throw childError

        const { error: growthError } = await supabase
          .from('child_growth_logs')
          .insert({
            child_id: newChildData.id,
            height: parsedHeight,
            weight: parsedWeight
          })

        if (growthError) throw growthError

        // Set default local states for vax & deworming
        const nextVax = { ...vaccineStates, [newChildData.id]: { bcg: false, polio1: false, dtap1: false, mmr1: false } }
        setVaccineStates(nextVax)
        localStorage.setItem('child_vax_states', JSON.stringify(nextVax))

        const futureDeworm = new Date()
        futureDeworm.setMonth(futureDeworm.getMonth() + 6)
        const dewormStr = futureDeworm.toISOString().split('T')[0]
        const nextDeworm = { ...dewormingDates, [newChildData.id]: dewormStr }
        setDewormingDates(nextDeworm)
        localStorage.setItem('child_deworm_dates', JSON.stringify(nextDeworm))

        await fetchChildrenData()
        setSelectedChildId(newChildData.id)
      }

      setProfileSuccess(true)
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
    } finally {
      setSavingProfile(false)
      setSyncStatus('synced')
    }
  }

  // Save new growth entry
  const handleLogGrowth = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!logHeight || !logWeight || !activeChild) return

    setSavingLog(true)
    setSyncStatus('syncing')

    try {
      const parsedH = parseFloat(logHeight)
      const parsedW = parseFloat(logWeight)

      if (user) {
        const { error } = await supabase
          .from('child_growth_logs')
          .insert({
            child_id: activeChild.id,
            height: parsedH,
            weight: parsedW
          })

        if (error) throw error
        await fetchChildrenData()
      }

      setLogSuccess(true)
      setLogHeight('')
      setLogWeight('')
      
      setTimeout(() => {
        setLogSuccess(false)
      }, 2000)

    } catch (err) {
      console.error(err)
    } finally {
      setSavingLog(false)
      setSyncStatus('synced')
    }
  }

  // Toggle vaccination status
  const toggleVaccine = (key: string) => {
    if (!activeChild) return
    const childVax = vaccineStates[activeChild.id] || {}
    const updated = { ...childVax, [key]: !childVax[key] }
    const nextStates = { ...vaccineStates, [activeChild.id]: updated }
    setVaccineStates(nextStates)
    localStorage.setItem('child_vax_states', JSON.stringify(nextStates))

    setSyncStatus('syncing')
    setTimeout(() => setSyncStatus('synced'), 500)
  }

  // Administered deworming
  const administerDeworming = () => {
    if (!activeChild) return
    const futureDate = new Date()
    futureDate.setMonth(futureDate.getMonth() + 6)
    const formatted = futureDate.toISOString().split('T')[0]
    
    const nextDates = { ...dewormingDates, [activeChild.id]: formatted }
    setDewormingDates(nextDates)
    localStorage.setItem('child_deworm_dates', JSON.stringify(nextDates))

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

  // BMI calculation
  const getBmi = () => {
    if (!activeChild || !activeChild.height || !activeChild.weight) return 0
    return parseFloat((activeChild.weight / Math.pow(activeChild.height / 100, 2)).toFixed(1))
  }

  const bmiValue = getBmi()

  // Simple growth status ranges
  const getBmiStatus = (bmi: number) => {
    if (bmi === 0) return { name: 'No data', color: 'text-stone-500 bg-stone-50 border-stone-200' }
    if (bmi < 14) return { name: 'Underweight', color: 'text-amber-700 bg-amber-50 border-amber-200' }
    if (bmi <= 18) return { name: 'Healthy Weight', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' }
    return { name: 'Elevated BMI', color: 'text-rose-700 bg-rose-55 border-rose-200' }
  }

  const bmiStatus = getBmiStatus(bmiValue)

  // Growth SVG line graphs
  const renderGrowthChart = () => {
    if (!activeChild) return null
    const logs = growthLogs[activeChild.id] || []
    if (logs.length === 0) {
      return (
        <div className="flex items-center justify-center h-full text-stone-500">
          <p className="text-sm">No growth records logged yet.</p>
        </div>
      )
    }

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
        {[0, 0.5, 1].map((r, i) => {
          const y = padding + r * (height - padding * 2)
          return (
            <line
              key={i}
              x1={padding}
              y1={y}
              x2={width - padding}
              y2={y}
              stroke="#E2E8F0"
              strokeWidth="1"
              strokeDasharray="4 4"
              className="opacity-70"
            />
          )
        })}

        {logs.length > 1 && (
          <path
            d={heightD}
            fill="none"
            stroke="#0EA5E9"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {logs.map((log, idx) => {
          const x = getX(idx)
          const y = getYHeight(log.height)
          return (
            <g key={log.id} className="group/dot cursor-pointer">
              <circle cx={x} cy={y} r="4.5" fill="#FFFFFF" stroke="#0EA5E9" strokeWidth="2.5" />
              <text
                x={x}
                y={y - 10}
                fill="#1E293B"
                fontSize="10"
                fontWeight="bold"
                textAnchor="middle"
                className="opacity-0 group-hover/dot:opacity-100 transition-opacity">
                {log.height} cm
              </text>
              <text x={x} y={height - 8} fill="#64748B" fontSize="10" textAnchor="middle">
                {log.date}
              </text>
            </g>
          )
        })}
      </svg>
    )
  }

  return (
    <div className="space-y-8 animate-fade-in pb-12 max-w-7xl mx-auto px-4 sm:px-6">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-stone-900">
            Child Growth & Health Profile
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Track height and weight measurements, vaccines, and pediatric milestones.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {syncStatus === 'syncing' ? (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 bg-stone-50 text-xs font-semibold text-stone-500 uppercase animate-pulse">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Saving changes...</span>
            </div>
          ) : (
            <div className="badge badge-success">
              <Database className="w-3.5 h-3.5" />
              <span>Database Connected</span>
            </div>
          )}
        </div>
      </div>

      {children.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-bg-surface rounded-2xl border border-border shadow-sm max-w-xl mx-auto text-center mt-12">
          <Users className="w-12 h-12 text-border-bright mb-4" />
          <h3 className="text-lg font-bold text-text-primary">No child profiles found</h3>
          <p className="text-sm text-text-secondary mt-1 mb-6">Create a profile for your child to start tracking their growth and wellness parameters.</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-5 py-2.5 bg-gradient-to-r from-brand-cyan to-brand-purple hover:opacity-90 text-bg-base rounded-xl font-bold text-sm transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-brand-cyan/15">
            <Plus className="w-4 h-4 stroke-[3]" /> Add Child Profile
          </button>
        </div>
      ) : (
        <>
          {/* Children select cards deck */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                Children Profiles
              </h3>
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-1 text-xs font-bold text-brand-cyan hover:underline cursor-pointer">
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" /> Add New Profile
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
                        ? 'bg-cyan-glow border-brand-cyan shadow-sm'
                        : 'bg-bg-surface-2 border-border text-text-secondary hover:bg-bg-surface-3 hover:text-white'
                    }`}>
                    
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                      active ? 'bg-cyan-glow border-brand-cyan text-brand-cyan' : 'bg-bg-surface-3 border-border text-text-muted'
                    }`}>
                      <Users className="w-5 h-5" />
                    </div>
                    
                    <div className="space-y-0.5">
                      <p className={`text-sm font-bold ${active ? 'text-brand-cyan' : 'text-text-primary'}`}>
                        {c.name}
                      </p>
                      <p className="text-[11px] text-text-muted font-semibold">
                        {calculateAge(c.dob)}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {activeChild && (
            /* Main dashboard columns layout */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6">
              
              {/* Left Column: Growth Trend Charts & Logger */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* Growth curve visual panel */}
                <div className="bg-bg-surface p-6 rounded-2xl border border-border shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4 text-brand-cyan" />
                      <span>Height Growth History</span>
                    </h3>
                    <span className="text-xs font-bold text-brand-cyan uppercase">
                      {activeChild.name} (cm)
                    </span>
                  </div>

                  <div className="h-44 bg-bg-surface-2 border border-border p-4 rounded-xl flex items-center justify-center">
                    {renderGrowthChart()}
                  </div>
                </div>

                {/* Vitals summary cards & append logger */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  
                  {/* Height parameters */}
                  <div className="p-4 rounded-xl border border-border bg-bg-surface-2 shadow-sm flex flex-col justify-between h-28 hover:border-border-bright transition-all">
                    <p className="text-xs font-bold text-text-muted uppercase">Latest Height</p>
                    <p className="text-2xl font-black text-white font-mono">
                      {activeChild.height > 0 ? `${activeChild.height} cm` : 'No logs'}
                    </p>
                    <p className="text-[10px] text-text-muted font-medium">Height Reading</p>
                  </div>

                  {/* Weight parameters */}
                  <div className="p-4 rounded-xl border border-border bg-bg-surface-2 shadow-sm flex flex-col justify-between h-28 hover:border-border-bright transition-all">
                    <p className="text-xs font-bold text-text-muted uppercase">Latest Weight</p>
                    <p className="text-2xl font-black text-white font-mono">
                      {activeChild.weight > 0 ? `${activeChild.weight} kg` : 'No logs'}
                    </p>
                    <p className="text-[10px] text-text-muted font-medium">Weight Reading</p>
                  </div>

                  {/* Calculated BMI */}
                  <div className="p-4 rounded-xl border border-border bg-bg-surface-2 shadow-sm flex flex-col justify-between h-28 hover:border-border-bright transition-all">
                    <p className="text-xs font-bold text-text-muted uppercase">Body Mass Index (BMI)</p>
                    <p className="text-2xl font-black text-white font-mono">
                      {bmiValue > 0 ? bmiValue : '—'}
                    </p>
                    {bmiValue > 0 ? (
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border self-start uppercase tracking-wider ${bmiStatus.color}`}>
                        {bmiStatus.name}
                      </span>
                    ) : (
                      <p className="text-[10px] text-text-muted font-medium">Not calculated</p>
                    )}
                  </div>

                </div>

                {/* Growth logger form */}
                <div className="bg-bg-surface p-5 rounded-2xl border border-border shadow-sm">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-4 flex items-center gap-1.5">
                    <Activity className="w-4.5 h-4.5 text-brand-cyan" />
                    <span>Record Growth Metrics for {activeChild.name}</span>
                  </h3>

                  {logSuccess ? (
                    <div className="py-6 text-center space-y-3">
                      <div className="w-10 h-10 rounded-full bg-success/20 text-success flex items-center justify-center mx-auto border border-success/40 animate-bounce">
                        <Check className="w-5 h-5 stroke-[3px]" />
                      </div>
                      <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider">Metrics saved successfully!</h4>
                    </div>
                  ) : (
                    <form onSubmit={handleLogGrowth} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                      <div className="space-y-1">
                        <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary mb-1">
                          Height (cm)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          required
                          value={logHeight}
                          onChange={(e) => setLogHeight(e.target.value)}
                          placeholder="e.g. 114"
                          className="input-field"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary mb-1">
                          Weight (kg)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          required
                          value={logWeight}
                          onChange={(e) => setLogWeight(e.target.value)}
                          placeholder="e.g. 19.8"
                          className="input-field"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={savingLog || !logHeight || !logWeight}
                        className="btn-primary py-3 flex items-center justify-center gap-1.5 text-xs font-bold rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                        {savingLog ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Plus className="w-3.5 h-3.5 stroke-[3]" />
                        )}
                        <span>LOG MEASUREMENTS</span>
                      </button>
                    </form>
                  )}
                </div>

              </div>

              {/* Right Column: Vaccinations Timeline & Deworming reminders */}
              <div className="lg:col-span-5 space-y-6">
                
                {/* WHO vaccination milestone timeline */}
                <div className="bg-bg-surface p-5 rounded-2xl border border-border shadow-sm">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-5 flex items-center gap-1.5">
                    <ShieldCheck className="w-4.5 h-4.5 text-success" />
                    <span>Immunization Schedule</span>
                  </h3>

                  {/* Vertical timeline components layout */}
                  <div className="space-y-4 relative pl-5 border-l border-border ml-2.5">
                    
                    {/* Milestone: Birth */}
                    <div className="relative">
                      <button
                        onClick={() => toggleVaccine('bcg')}
                        className={`absolute -left-[30px] top-0 w-5 h-5 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                          (vaccineStates[activeChild.id]?.bcg)
                            ? 'bg-success border-success text-bg-base'
                            : 'bg-bg-surface-2 border-border text-transparent hover:border-brand-cyan hover:bg-cyan-glow'
                        }`}>
                        <Check className="w-3 h-3 stroke-[3px]" />
                      </button>

                      <div className="space-y-0.5">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-text-primary">At Birth</span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            (vaccineStates[activeChild.id]?.bcg) ? 'badge badge-success' : 'badge badge-warning'
                          }`}>
                            {(vaccineStates[activeChild.id]?.bcg) ? 'ADMINISTERED' : 'DUE'}
                          </span>
                        </div>
                        <p className="text-xs text-text-muted font-medium">
                          BCG • HepB (Dose 1)
                        </p>
                      </div>
                    </div>

                    {/* Milestone: 2 Months */}
                    <div className="relative">
                      <button
                        onClick={() => toggleVaccine('polio1')}
                        className={`absolute -left-[30px] top-0 w-5 h-5 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                          (vaccineStates[activeChild.id]?.polio1)
                            ? 'bg-success border-success text-bg-base'
                            : 'bg-bg-surface-2 border-border text-transparent hover:border-brand-cyan hover:bg-cyan-glow'
                        }`}>
                        <Check className="w-3 h-3 stroke-[3px]" />
                      </button>

                      <div className="space-y-0.5">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-text-primary">2 Months</span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            (vaccineStates[activeChild.id]?.polio1) ? 'badge badge-success' : 'badge badge-warning'
                          }`}>
                            {(vaccineStates[activeChild.id]?.polio1) ? 'ADMINISTERED' : 'DUE'}
                          </span>
                        </div>
                        <p className="text-xs text-text-muted font-medium">
                          DTaP (Dose 1) • OPV (Dose 1) • Rotavirus
                        </p>
                      </div>
                    </div>

                    {/* Milestone: 6 Months */}
                    <div className="relative">
                      <button
                        onClick={() => toggleVaccine('dtap1')}
                        className={`absolute -left-[30px] top-0 w-5 h-5 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                          (vaccineStates[activeChild.id]?.dtap1)
                            ? 'bg-success border-success text-bg-base'
                            : 'bg-bg-surface-2 border-border text-transparent hover:border-brand-cyan hover:bg-cyan-glow'
                        }`}>
                        <Check className="w-3 h-3 stroke-[3px]" />
                      </button>

                      <div className="space-y-0.5">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-text-primary">6 Months</span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            (vaccineStates[activeChild.id]?.dtap1) ? 'badge badge-success' : 'badge badge-warning'
                          }`}>
                            {(vaccineStates[activeChild.id]?.dtap1) ? 'ADMINISTERED' : 'DUE'}
                          </span>
                        </div>
                        <p className="text-xs text-text-muted font-medium">
                          Influenza • HepB (Dose 2)
                        </p>
                      </div>
                    </div>

                    {/* Milestone: 12 Months */}
                    <div className="relative">
                      <button
                        onClick={() => toggleVaccine('mmr1')}
                        className={`absolute -left-[30px] top-0 w-5 h-5 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                          (vaccineStates[activeChild.id]?.mmr1)
                            ? 'bg-success border-success text-bg-base'
                            : 'bg-bg-surface-2 border-border text-transparent hover:border-brand-cyan hover:bg-cyan-glow'
                        }`}>
                        <Check className="w-3 h-3 stroke-[3px]" />
                      </button>

                      <div className="space-y-0.5">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-text-primary">12 Months</span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            (vaccineStates[activeChild.id]?.mmr1) ? 'badge badge-success' : 'badge bg-bg-surface-2 border border-border text-text-secondary'
                          }`}>
                            {(vaccineStates[activeChild.id]?.mmr1) ? 'ADMINISTERED' : 'UPCOMING'}
                          </span>
                        </div>
                        <p className="text-xs text-text-muted font-medium">
                          MMR (Dose 1) • Varicella
                        </p>
                      </div>
                    </div>

                  </div>
                </div>

                {/* Deworming Schedule */}
                <div className="bg-bg-surface p-5 rounded-2xl border border-border shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
                      <AlertTriangle className="w-4.5 h-4.5 text-warning" />
                      <span>Deworming Schedule</span>
                    </h3>
                  </div>

                  <p className="text-xs text-text-secondary leading-relaxed">
                    Deworming is recommended every 6 months to support healthy digestion and proper child development.
                  </p>

                  <div className="p-3.5 rounded-xl bg-bg-surface-2 border border-border flex justify-between items-center">
                    <div>
                      <span className="text-[10px] font-bold text-text-muted uppercase">NEXT DOSE DATE</span>
                      <p className="text-sm font-bold text-white font-mono mt-0.5">
                        {dewormingDates[activeChild.id] ? dewormingDates[activeChild.id] : 'Not Scheduled'}
                      </p>
                    </div>

                    <button
                      onClick={administerDeworming}
                      className="btn-primary py-2 px-4 text-[10px] font-bold tracking-wider cursor-pointer active:scale-95 transition-all rounded-lg">
                      MARK ADMINISTERED
                    </button>
                  </div>
                </div>

              </div>

            </div>
          )}
        </>
      )}

      {/* MODAL: ADD CHILD PROFILE */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md bg-bg-surface p-6 border border-border-bright shadow-lg rounded-2xl animate-scale-in">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-text-secondary hover:text-white transition-colors cursor-pointer">
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-sm font-bold uppercase tracking-widest text-text-primary mb-4 flex items-center gap-2">
              <UserPlus className="w-4.5 h-4.5 text-brand-cyan" /> Create Child Profile
            </h3>

            {profileSuccess ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-success/20 text-success flex items-center justify-center mx-auto border border-success/40 animate-bounce">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-text-primary">Child Profile Created!</h4>
              </div>
            ) : (
              <form onSubmit={handleAddChild} className="space-y-4">
                
                {/* Child Name */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary mb-1">
                    Child's Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Leo Sterling"
                    className="input-field"
                  />
                </div>

                {/* DOB & Gender */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary mb-1">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      required
                      value={newDob}
                      onChange={(e) => setNewDob(e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary mb-1">
                      Gender
                    </label>
                    <select
                      value={newGender}
                      onChange={(e) => setNewGender(e.target.value as any)}
                      className="input-field cursor-pointer font-semibold">
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Height & Weight */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary mb-1">
                      Initial Height (cm)
                    </label>
                    <input
                      type="number"
                      required
                      value={newHeight}
                      onChange={(e) => setNewHeight(e.target.value)}
                      placeholder="e.g. 110"
                      className="input-field"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary mb-1">
                      Initial Weight (kg)
                    </label>
                    <input
                      type="number"
                      required
                      value={newWeight}
                      onChange={(e) => setNewWeight(e.target.value)}
                      placeholder="e.g. 18.5"
                      className="input-field"
                    />
                  </div>
                </div>

                <div className="flex gap-3 justify-end mt-6">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="py-2 px-4 rounded-xl border border-border bg-bg-surface-2 text-text-secondary hover:text-white font-semibold text-xs transition-colors cursor-pointer">
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="btn-primary py-3 px-5 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50">
                    {savingProfile ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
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
