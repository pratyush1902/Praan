'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import {
  Activity,
  Calendar,
  Sparkles,
  Droplet,
  ShieldAlert,
  Loader2,
  TrendingUp,
  Info,
  Sparkle,
  Database,
  AlertTriangle,
  CheckCircle
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/hooks/useUser'

export default function CycleMetricsPage() {
  const supabase = createClient()
  const router = useRouter()
  const { user, profile, loading } = useUser()

  useEffect(() => {
    if (!loading && profile) {
      const cat = profile?.health_category || profile?.medical_conditions?.find(c => c.startsWith('Category:'))?.split(': ')[1] || 'lifestyle'
      if (cat !== 'female') {
        router.replace('/user/dashboard')
      }
    }
  }, [profile, loading, router])

  // Dynamic state logging history
  const [cycles, setCycles] = useState<{ id: string; start_date: string; cycle_length: number; flow_intensity: 'Light' | 'Medium' | 'Heavy' }[]>([])
  const [symptoms, setSymptoms] = useState<{ id: string; log_date: string; pain: number; mood: 'Happy' | 'Serene' | 'Irritable' | 'Anxious' | 'Fatigued'; headache: 'None' | 'Mild' | 'Severe'; fatigue: 'Low' | 'Moderate' | 'High' }[]>([])

  // Log Period entry states
  const [startDateInput, setStartDateInput] = useState('')
  const [cycleLengthInput, setCycleLengthInput] = useState(28)
  const [flowInput, setFlowInput] = useState<'Light' | 'Medium' | 'Heavy'>('Medium')
  const [savingCycle, setSavingCycle] = useState(false)
  const [cycleSuccess, setCycleSuccess] = useState(false)

  // Log Symptoms entry states
  const [symptomPain, setSymptomPain] = useState(3)
  const [symptomMood, setSymptomMood] = useState<'Happy' | 'Serene' | 'Irritable' | 'Anxious' | 'Fatigued'>('Serene')
  const [symptomHeadache, setSymptomHeadache] = useState<'None' | 'Mild' | 'Severe'>('None')
  const [symptomFatigue, setSymptomFatigue] = useState<'Low' | 'Moderate' | 'High'>('Moderate')
  const [savingSymptom, setSavingSymptom] = useState(false)
  const [symptomSuccess, setSymptomSuccess] = useState(false)

  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing'>('synced')

  // Fetch cycles and symptoms from Supabase
  const fetchData = async () => {
    if (!user) return
    setSyncStatus('syncing')
    try {
      const { data: cycleData, error: cycleError } = await supabase
        .from('menstrual_cycles')
        .select('*')
        .order('start_date', { ascending: false })

      if (cycleError) throw cycleError

      const formattedCycles = (cycleData || []).map(c => ({
        id: c.id,
        start_date: c.start_date,
        cycle_length: c.cycle_length,
        flow_intensity: c.flow_intensity as 'Light' | 'Medium' | 'Heavy'
      }))
      setCycles(formattedCycles)

      const { data: symptomData, error: symptomError } = await supabase
        .from('menstrual_symptoms')
        .select('*')
        .order('recorded_at', { ascending: true })

      if (symptomError) throw symptomError

      const formattedSymptoms = (symptomData || []).map(s => {
        const dateObj = new Date(s.log_date || s.recorded_at)
        return {
          id: s.id,
          log_date: dateObj.toLocaleDateString('default', { month: 'short', day: 'numeric' }),
          pain: s.pain,
          mood: s.mood as any,
          headache: s.headache as any,
          fatigue: s.fatigue as any
        }
      })
      setSymptoms(formattedSymptoms)
    } catch (err) {
      console.error('Error fetching cycle/symptoms:', err)
    } finally {
      setSyncStatus('synced')
    }
  }

  useEffect(() => {
    if (user) {
      fetchData()
    }
  }, [user])

  // Predefined Calculations: Last Period, Next Period, Ovulation, and Fertile Days
  const latestCycle = cycles[0] || null
  
  // Date operations in local string parsing
  const getParsedDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-').map(Number)
    return new Date(year, month - 1, day)
  }

  const lastPeriodDate = latestCycle ? getParsedDate(latestCycle.start_date) : null
  const cycleLength = latestCycle ? latestCycle.cycle_length : 28

  // Calculate Next Period Prediction
  const nextPeriodDate = lastPeriodDate ? new Date(lastPeriodDate) : null
  if (nextPeriodDate && lastPeriodDate) {
    nextPeriodDate.setDate(lastPeriodDate.getDate() + cycleLength)
  }

  // Calculate Ovulation Day
  const ovulationDate = lastPeriodDate ? new Date(lastPeriodDate) : null
  if (ovulationDate && lastPeriodDate) {
    ovulationDate.setDate(lastPeriodDate.getDate() + (cycleLength - 14))
  }

  // Calculate Fertility Window (5 days preceding ovulation + ovulation day)
  const fertileStart = ovulationDate ? new Date(ovulationDate) : null
  if (fertileStart && ovulationDate) {
    fertileStart.setDate(ovulationDate.getDate() - 5)
  }
  const fertileEnd = ovulationDate ? new Date(ovulationDate) : null

  // Calculate Active Days Countdown & Progress
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  const daysUntilNext = nextPeriodDate ? Math.ceil((nextPeriodDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)) : null
  const currentDayOfCycle = lastPeriodDate ? Math.ceil(((today.getTime() - lastPeriodDate.getTime()) / (1000 * 60 * 60 * 24)) % cycleLength) + 1 : null

  // Calculate current active phase
  const getCyclePhase = (day: number) => {
    if (day >= 1 && day <= 5) return { name: 'Menstrual Phase', color: 'text-pink-400 border-pink-950/30 bg-pink-950/20', desc: 'Flow active. Rest and take it easy.' }
    if (day >= 6 && day <= 11) return { name: 'Follicular Phase', color: 'text-sky-400 border-sky-950/30 bg-sky-950/20', desc: 'Estrogen rising. Energy levels increasing.' }
    if (day >= 12 && day <= 16) return { name: 'Ovulatory Phase', color: 'text-amber-400 border-amber-950/30 bg-amber-950/20', desc: 'Peak fertility window. High energy.' }
    return { name: 'Luteal Phase', color: 'text-purple-400 border-purple-950/30 bg-purple-950/20', desc: 'Progesterone rising. Time to rest and unwind.' }
  }

  const activePhase = currentDayOfCycle ? getCyclePhase(currentDayOfCycle) : null

  // Calculate fertility status for today
  const getFertilityStatus = () => {
    if (!ovulationDate || !fertileStart || !fertileEnd) return { name: 'No Data', color: 'text-text-muted border-border bg-bg-surface-2' }
    const todayTime = today.getTime()
    if (todayTime === ovulationDate.getTime()) return { name: 'Peak Fertility', color: 'text-amber-400 border-amber-950/30 bg-amber-950/20' }
    if (todayTime >= fertileStart.getTime() && todayTime <= fertileEnd.getTime()) return { name: 'High Fertility', color: 'text-pink-400 border-pink-950/30 bg-pink-950/20' }
    return { name: 'Low Fertility', color: 'text-text-secondary border-border bg-bg-surface-2' }
  }

  const fertilityStatus = getFertilityStatus()

  // Format Date utility
  const formatDateStr = (date: Date) => {
    return date.toLocaleDateString('default', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  // Handle Cycle logging submit
  const handleCycleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!startDateInput) return

    setSavingCycle(true)
    setSyncStatus('syncing')

    try {
      if (user) {
        const { error } = await supabase
          .from('menstrual_cycles')
          .insert({
            patient_id: user.id,
            start_date: startDateInput,
            cycle_length: cycleLengthInput,
            flow_intensity: flowInput
          })

        if (error) throw error
        await fetchData()
      }

      setCycleSuccess(true)
      setStartDateInput('')
      
      setTimeout(() => {
        setCycleSuccess(false)
      }, 2000)

    } catch (err) {
      console.error('Error saving cycle:', err)
    } finally {
      setSavingCycle(false)
      setSyncStatus('synced')
    }
  }

  // Handle Symptom logging submit
  const handleSymptomSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    setSavingSymptom(true)
    setSyncStatus('syncing')

    try {
      if (user) {
        const { error } = await supabase
          .from('menstrual_symptoms')
          .insert({
            patient_id: user.id,
            pain: symptomPain,
            mood: symptomMood,
            headache: symptomHeadache,
            fatigue: symptomFatigue
          })

        if (error) throw error
        await fetchData()
      }

      setSymptomSuccess(true)
      
      setTimeout(() => {
        setSymptomSuccess(false)
      }, 2000)

    } catch (err) {
      console.error('Error saving symptoms:', err)
    } finally {
      setSavingSymptom(false)
      setSyncStatus('synced')
    }
  }

  // Visual SVG Multi-Line Symptoms Trend Chart
  const renderSymptomsChart = () => {
    if (symptoms.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-text-muted py-12">
          <p className="text-sm">No symptoms logged yet.</p>
        </div>
      )
    }

    const width = 500
    const height = 180
    const padding = 35

    const getX = (index: number) => {
      if (symptoms.length <= 1) return width / 2
      return padding + (index / (symptoms.length - 1)) * (width - padding * 2)
    }

    // Pain scale matches 1 to 5
    const getYPain = (val: number) => {
      return height - padding - ((val - 1) / 4) * (height - padding * 2)
    }

    // Fatigue scale matches: Low = 1, Moderate = 3, High = 5
    const getYFatigue = (fatigueStr: string) => {
      const val = fatigueStr === 'High' ? 5 : fatigueStr === 'Moderate' ? 3 : 1
      return height - padding - ((val - 1) / 4) * (height - padding * 2)
    }

    // Generate Path points
    let painPathD = ''
    let fatiguePathD = ''

    symptoms.forEach((sym, idx) => {
      const x = getX(idx)
      const yPain = getYPain(sym.pain)
      const yFatigue = getYFatigue(sym.fatigue)

      if (idx === 0) {
        painPathD = `M ${x} ${yPain}`
        fatiguePathD = `M ${x} ${yFatigue}`
      } else {
        painPathD += ` L ${x} ${yPain}`
        fatiguePathD += ` L ${x} ${yFatigue}`
      }
    })

    return (
      <svg className="w-full h-full" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        {/* Horizontal grid lines */}
        {[0, 0.5, 1].map((r, i) => {
          const y = padding + r * (height - padding * 2)
          return (
            <line
              key={i}
              x1={padding}
              y1={y}
              x2={width - padding}
              y2={y}
              stroke="var(--border)"
              strokeWidth="1"
              strokeDasharray="4 4"
              className="opacity-60"
            />
          )
        })}

        {/* Shaded grids markings */}
        <text x={padding - 5} y={padding + 5} fill="var(--text-secondary)" fontSize="9" textAnchor="end">MAX</text>
        <text x={padding - 5} y={height / 2 + 3} fill="var(--text-secondary)" fontSize="9" textAnchor="end">MOD</text>
        <text x={padding - 5} y={height - padding + 3} fill="var(--text-secondary)" fontSize="9" textAnchor="end">MIN</text>

        {/* Pain Trend Line (Pink) */}
        {symptoms.length > 1 && (
          <path
            d={painPathD}
            fill="none"
            stroke="rgb(236,72,153)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Fatigue Trend Line (Purple) */}
        {symptoms.length > 1 && (
          <path
            d={fatiguePathD}
            fill="none"
            stroke="#9B5DE5"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Interactive node plots */}
        {symptoms.map((sym, idx) => {
          const x = getX(idx)
          const yPain = getYPain(sym.pain)
          const yFatigue = getYFatigue(sym.fatigue)
          return (
            <g key={sym.id}>
              {/* Pain plot circle */}
              <circle
                cx={x}
                cy={yPain}
                r="4.5"
                fill="var(--bg-surface)"
                stroke="rgb(236,72,153)"
                strokeWidth="2.5"
              />
              {/* Fatigue plot circle */}
              <circle
                cx={x}
                cy={yFatigue}
                r="4.5"
                fill="var(--bg-surface)"
                stroke="#9B5DE5"
                strokeWidth="2.5"
              />
              
              {/* Date Axis Label */}
              <text
                x={x}
                y={height - 8}
                fill="var(--text-secondary)"
                fontSize="10"
                fontWeight="semibold"
                textAnchor="middle">
                {sym.log_date}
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Menstrual Cycle Tracker
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            Track your periods, fertility window, and daily symptoms easily.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {syncStatus === 'syncing' ? (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-bg-surface-2 text-xs font-semibold text-text-muted uppercase animate-pulse">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Saving changes...</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-950/50 bg-emerald-950/20 text-xs font-semibold text-emerald-400 uppercase">
              <Database className="w-3.5 h-3.5 text-emerald-500" />
              <span>Saved to Database</span>
            </div>
          )}
        </div>
      </div>

      {/* Section 1: Cycle Calendar Predictions & Phase Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Cycle State circular visual panel */}
        <div className="lg:col-span-5 bg-bg-surface p-6 rounded-2xl border border-border flex flex-col items-center text-center relative overflow-hidden shadow-sm">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-6 self-start flex items-center gap-1.5">
            <Sparkle className="w-4 h-4 text-pink-500" />
            <span>Your Cycle Progress</span>
          </h3>

          {!latestCycle ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="w-16 h-16 rounded-full bg-pink-950/20 flex items-center justify-center mb-3">
                <Droplet className="w-8 h-8 text-pink-400" />
              </div>
              <p className="text-sm font-bold text-white">No periods logged yet</p>
              <p className="text-xs text-text-secondary mt-1 max-w-[200px]">Log your last period to calculate your cycle day and predictions.</p>
            </div>
          ) : (
            <>
              {/* Circular wave */}
              <div className="relative w-40 h-40 flex items-center justify-center mb-5">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="var(--border)"
                    strokeWidth="5"
                    fill="transparent"
                    className="opacity-50"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="url(#cycleGrad)"
                    strokeWidth="6.5"
                    fill="transparent"
                    strokeDasharray={2 * Math.PI * 40}
                    strokeDashoffset={2 * Math.PI * 40 * (1 - (currentDayOfCycle || 1) / cycleLength)}
                    strokeLinecap="round"
                    className="transition-all duration-1000 ease-out"
                  />
                  <defs>
                    <linearGradient id="cycleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="rgb(236,72,153)" />
                      <stop offset="100%" stopColor="#9B5DE5" />
                    </linearGradient>
                  </defs>
                </svg>
                
                <div className="absolute flex flex-col items-center">
                  <span className="text-3xl font-black text-white font-mono tracking-tighter">
                    Day {currentDayOfCycle}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-text-secondary font-semibold mt-0.5">
                    of {cycleLength} days
                  </span>
                </div>
              </div>

              {activePhase && (
                <div className={`p-4 rounded-xl border w-full text-left space-y-1.5 ${activePhase.color}`}>
                  <span className="text-xs font-bold uppercase tracking-wider block">{activePhase.name}</span>
                  <p className="text-xs leading-normal">{activePhase.desc}</p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Prediction summary details */}
        <div className="lg:col-span-7 bg-bg-surface p-6 rounded-2xl border border-border flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-text-secondary" />
              <span>predictions & Fertility</span>
            </h3>
            
            <span className={`text-xs font-bold px-3 py-1 rounded-full border uppercase tracking-wider ${fertilityStatus.color}`}>
              {fertilityStatus.name}
            </span>
          </div>

          {!latestCycle ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <p className="text-sm font-semibold text-text-primary">Predictions not available</p>
              <p className="text-xs text-text-secondary mt-1 max-w-sm">Log your last period in the form below, and we will calculate your fertility windows and predictions automatically.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-2">
                
                {/* Days until period */}
                <div className="p-4 rounded-xl border border-border bg-bg-surface-2">
                  <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide">Days until period</p>
                  <p className="text-3xl font-black text-pink-500 font-mono mt-1.5">{daysUntilNext}</p>
                  <p className="text-[10px] text-text-muted font-mono mt-1 uppercase font-semibold">Estimated</p>
                </div>

                {/* Next Period Date */}
                <div className="p-4 rounded-xl border border-border bg-bg-surface-2">
                  <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide">Next Period Start</p>
                  <p className="text-sm font-bold text-white font-mono mt-3.5">
                    {nextPeriodDate ? formatDateStr(nextPeriodDate) : 'N/A'}
                  </p>
                  <p className="text-[10px] text-emerald-400 font-semibold mt-1 uppercase">Estimated</p>
                </div>

                {/* Ovulation window */}
                <div className="p-4 rounded-xl border border-border bg-bg-surface-2">
                  <p className="text-xs font-semibold text-text-secondary uppercase tracking-wide">Ovulation Day</p>
                  <p className="text-sm font-bold text-white font-mono mt-3.5">
                    {ovulationDate ? formatDateStr(ovulationDate) : 'N/A'}
                  </p>
                  <p className="text-[10px] text-amber-400 font-semibold mt-1 uppercase">Estimated</p>
                </div>

              </div>

              <div className="bg-bg-surface-3 border border-border p-4 rounded-xl space-y-2 mt-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-text-primary flex items-center gap-1.5">
                  <Info className="w-4.5 h-4.5 text-sky-400" /> Your Fertility Window
                </h4>
                <p className="text-xs text-text-secondary leading-relaxed">
                  Your fertile window starts on <strong className="text-white font-mono">{fertileStart ? formatDateStr(fertileStart) : 'N/A'}</strong> and ends on <strong className="text-white font-mono">{fertileEnd ? formatDateStr(fertileEnd) : 'N/A'}</strong>. Keep track of these days to plan or manage your schedule.
                </p>
              </div>
            </>
          )}
        </div>

      </div>

      {/* Logger inputs Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Logger 1: Period Flow logger */}
        <div className="bg-bg-surface p-6 rounded-2xl border border-border shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-4 flex items-center gap-1.5">
              <Droplet className="w-4.5 h-4.5 text-pink-500" />
              <span>Log Your Period</span>
            </h3>

            {cycleSuccess ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-pink-950/20 text-pink-400 flex items-center justify-center mx-auto border border-pink-900/50">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Period log saved!</h4>
                <p className="text-[10px] text-text-secondary">
                  Updating your predictions
                </p>
              </div>
            ) : (
              <form onSubmit={handleCycleSubmit} className="space-y-4">
                
                {/* Last period start date */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary mb-1">
                    First Day of Last Period
                  </label>
                  <input
                    type="date"
                    required
                    value={startDateInput}
                    onChange={(e) => setStartDateInput(e.target.value)}
                    className="input-field cursor-pointer text-xs font-semibold w-full bg-bg-surface-2 border border-border rounded-lg p-2 text-white"
                  />
                </div>

                {/* Cycle length slider */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary">
                      Average Cycle Length
                    </label>
                    <span className="text-xs font-bold text-pink-500">
                      {cycleLengthInput} Days
                    </span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="45"
                    value={cycleLengthInput}
                    onChange={(e) => setCycleLengthInput(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-bg-surface-3 rounded-lg appearance-none cursor-pointer accent-pink-500 border border-border"
                  />
                </div>

                {/* Flow Intensity Selection */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary mb-2">
                    Flow Intensity Level
                  </label>
                  <div className="flex gap-3">
                    {(['Light', 'Medium', 'Heavy'] as const).map((level) => {
                      const active = flowInput === level
                      return (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setFlowInput(level)}
                          className={`flex-1 py-3 px-3 rounded-xl border text-xs font-semibold tracking-wider transition-all duration-300 cursor-pointer active:scale-95 ${
                            active
                              ? 'bg-pink-500/20 border-pink-500 text-pink-400 shadow-sm'
                              : 'bg-bg-surface-2 border-border text-text-secondary hover:bg-bg-surface-3 hover:text-white'
                          }`}>
                          {level}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={savingCycle || !startDateInput}
                    className="btn-primary py-2.5 px-5 text-xs font-bold text-white rounded-lg transition-all flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed">
                    {savingCycle ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>LOGGING...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>LOG PERIOD</span>
                      </>
                    )}
                  </button>
                </div>

              </form>
            )}
          </div>
        </div>

        {/* Logger 2: Daily Symptoms Tracker Form */}
        <div className="bg-bg-surface p-6 rounded-2xl border border-border shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-4 flex items-center gap-1.5">
              <Activity className="w-4.5 h-4.5 text-purple-500" />
              <span>Log Daily Symptoms</span>
            </h3>

            {symptomSuccess ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-purple-950/20 text-purple-400 flex items-center justify-center mx-auto border border-purple-900/50">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Symptoms logs saved!</h4>
                <p className="text-[10px] text-text-secondary">
                  Updating symptom trend chart
                </p>
              </div>
            ) : (
              <form onSubmit={handleSymptomSubmit} className="space-y-4">
                
                {/* Pain Slider Scale */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary">
                      Cramping Level
                    </label>
                    <span className="text-xs font-bold text-pink-500">
                      Pain: {symptomPain} out of 5
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-2.5">
                    {[1, 2, 3, 4, 5].map((level) => {
                      const active = symptomPain === level
                      return (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setSymptomPain(level)}
                          className={`py-2 rounded-lg border text-xs font-mono font-bold transition-all duration-300 cursor-pointer active:scale-95 ${
                            active
                              ? 'bg-pink-500/20 border-pink-500 text-pink-400 shadow-sm'
                              : 'bg-bg-surface-2 border-border text-text-secondary hover:border-pink-500/50 hover:text-white'
                          }`}>
                          {level}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Mood dropdown select */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary">
                      How do you feel today?
                    </label>
                    <select
                      value={symptomMood}
                      onChange={(e: any) => setSymptomMood(e.target.value)}
                      className="input-field cursor-pointer text-xs font-semibold w-full bg-bg-surface-2 border border-border rounded-lg p-2 text-white">
                      <option value="Happy">Energetic / Happy</option>
                      <option value="Serene">Balanced / Serene</option>
                      <option value="Irritable">Sensitive / Irritable</option>
                      <option value="Anxious">Restless / Anxious</option>
                      <option value="Fatigued">Tired / Exhausted</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary">
                      Energy Level
                    </label>
                    <select
                      value={symptomFatigue}
                      onChange={(e: any) => setSymptomFatigue(e.target.value)}
                      className="input-field cursor-pointer text-xs font-semibold w-full bg-bg-surface-2 border border-border rounded-lg p-2 text-white">
                      <option value="Low">High Energy (Low Fatigue)</option>
                      <option value="Moderate">Moderate Energy</option>
                      <option value="High">Low Energy (High Fatigue)</option>
                    </select>
                  </div>
                </div>

                {/* Headache Select */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary mb-1.5">
                    Headache Severity
                  </label>
                  <div className="flex gap-2">
                    {(['None', 'Mild', 'Severe'] as const).map((level) => {
                      const active = symptomHeadache === level
                      return (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setSymptomHeadache(level)}
                          className={`flex-1 py-2.5 px-3 rounded-lg border text-xs font-semibold transition-all duration-300 cursor-pointer active:scale-95 ${
                            active
                              ? 'bg-purple-500/20 border-purple-500 text-purple-400 shadow-sm'
                              : 'bg-bg-surface-2 border-border text-text-secondary hover:border-purple-500/50 hover:text-white'
                          }`}>
                          {level}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={savingSymptom}
                    className="btn-primary py-2.5 px-5 text-xs font-bold text-white rounded-lg transition-all flex items-center gap-1.5">
                    {savingSymptom ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>SAVING...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>SAVE SYMPTOMS</span>
                      </>
                    )}
                  </button>
                </div>

              </form>
            )}
          </div>
        </div>

      </div>

      {/* Section 3: Visual Symptom Trend Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Trend graph panel */}
        <div className="lg:col-span-8 bg-bg-surface p-6 rounded-2xl border border-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-text-secondary" />
              <span>Your Symptom History</span>
            </h3>
            
            <div className="flex items-center gap-3.5 text-xs font-bold uppercase tracking-wider">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-pink-500" /> Cramping Level
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-500" /> Fatigue Level
              </span>
            </div>
          </div>

          {/* Graph visual representation */}
          <div className="h-44 bg-bg-surface-2 border border-border p-4 rounded-xl flex items-center justify-center">
            {renderSymptomsChart()}
          </div>
          
          <p className="text-xs text-text-muted text-center mt-2.5 italic">
            This chart displays your logged pain and energy levels over time.
          </p>
        </div>

        {/* Medical advisories sidebar */}
        <div className="lg:col-span-4 bg-bg-surface p-6 rounded-2xl border border-border shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-4 flex items-center gap-1.5">
              <ShieldAlert className="w-4.5 h-4.5 text-pink-500" />
              <span>Daily Alerts</span>
            </h3>

            <div className="space-y-3.5">
              {/* Pain notification */}
              {symptoms.length > 0 && symptoms[symptoms.length - 1]?.pain >= 4 ? (
                <div className="p-3.5 rounded-xl border border-pink-900/50 bg-pink-950/20 flex gap-3">
                  <AlertTriangle className="w-4.5 h-4.5 text-pink-400 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-pink-400">High Cramping Logged</p>
                    <p className="text-xs text-pink-300 leading-relaxed">
                      You logged a high pain level. Make sure to rest, stay hydrated, and take care of yourself.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl border border-emerald-900/50 bg-emerald-950/20 flex gap-3">
                  <CheckCircle className="w-4.5 h-4.5 text-emerald-400 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-emerald-400">Mild or No Cramping</p>
                    <p className="text-xs text-emerald-300 leading-relaxed">
                      You logged minimal pain. Continue with your normal routine!
                    </p>
                  </div>
                </div>
              )}

              {/* Fatigue warning */}
              {symptoms.length > 0 && symptoms[symptoms.length - 1]?.fatigue === 'High' ? (
                <div className="p-3.5 rounded-xl border border-purple-900/50 bg-purple-950/20 flex gap-3">
                  <AlertTriangle className="w-4.5 h-4.5 text-purple-400 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-purple-400">High Fatigue Logged</p>
                    <p className="text-xs text-purple-300 leading-relaxed">
                      You logged high fatigue. Make sure to get plenty of sleep and rest today.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl border border-border bg-bg-surface-2 flex gap-3">
                  <Info className="w-4.5 h-4.5 text-sky-400 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-text-primary">Energy Levels Normal</p>
                    <p className="text-xs text-text-secondary leading-relaxed">
                      Your energy levels are looking good today!
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>

    </div>
  )
}
