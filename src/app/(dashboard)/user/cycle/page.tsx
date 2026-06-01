'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import {
  Activity,
  Heart,
  Calendar,
  Clock,
  Sparkles,
  Droplet,
  ShieldAlert,
  Plus,
  Trash2,
  Loader2,
  TrendingUp,
  Info,
  ChevronRight,
  Sparkle,
  Database,
  Moon,
  Smile,
  AlertTriangle,
  CheckCircle
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/hooks/useUser'

export default function CycleMetricsPage() {
  const supabase = createClient()
  const { user } = useUser()

  // Dynamic state logging history
  const [cycles, setCycles] = useState<{ id: number; start_date: string; cycle_length: number; flow_intensity: 'Light' | 'Medium' | 'Heavy' }[]>([
    { id: 1, start_date: '2026-05-12', cycle_length: 28, flow_intensity: 'Medium' },
    { id: 2, start_date: '2026-04-14', cycle_length: 28, flow_intensity: 'Heavy' }
  ])

  const [symptoms, setSymptoms] = useState([
    { id: 1, log_date: 'May 30', pain: 2, mood: 'Serene', headache: 'None', fatigue: 'Low' },
    { id: 2, log_date: 'May 31', pain: 4, mood: 'Irritable', headache: 'Mild', fatigue: 'Moderate' }
  ])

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

  // Predefined Calculations: Last Period, Next Period, Ovulation, and Fertile Days
  const latestCycle = cycles[0] || { start_date: '2026-05-12', cycle_length: 28, flow_intensity: 'Medium' }
  
  // Date operations in local string parsing
  const getParsedDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-').map(Number)
    return new Date(year, month - 1, day)
  }

  const lastPeriodDate = getParsedDate(latestCycle.start_date)
  const cycleLength = latestCycle.cycle_length

  // Calculate Next Period Prediction
  const nextPeriodDate = new Date(lastPeriodDate)
  nextPeriodDate.setDate(lastPeriodDate.getDate() + cycleLength)

  // Calculate Ovulation Day
  const ovulationDate = new Date(lastPeriodDate)
  ovulationDate.setDate(lastPeriodDate.getDate() + (cycleLength - 14))

  // Calculate Fertility Window (5 days preceding ovulation + ovulation day)
  const fertileStart = new Date(ovulationDate)
  fertileStart.setDate(ovulationDate.getDate() - 5)
  const fertileEnd = new Date(ovulationDate)

  // Calculate Active Days Countdown & Progress
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  const daysUntilNext = Math.ceil((nextPeriodDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  const currentDayOfCycle = Math.ceil(((today.getTime() - lastPeriodDate.getTime()) / (1000 * 60 * 60 * 24)) % cycleLength) + 1

  // Calculate current active phase
  const getCyclePhase = (day: number) => {
    if (day >= 1 && day <= 5) return { name: 'Menstrual Phase', color: 'text-pink-400 border-pink-500/20 bg-pink-500/5', desc: 'Flow active. Energy reserves lowest. Focus on restorative care.' }
    if (day >= 6 && day <= 11) return { name: 'Follicular Phase', color: 'text-[var(--cyan)] border-cyan-500/20 bg-cyan-500/5', desc: 'Estrogen rising. Metabolic rate spikes. Optimal for active training.' }
    if (day >= 12 && day <= 16) return { name: 'Ovulatory Phase', color: 'text-amber-400 border-amber-500/20 bg-amber-500/5', desc: 'Luteinizing hormone peak. Peak fertility window active. Maximum energy.' }
    return { name: 'Luteal Phase', color: 'text-purple-400 border-purple-500/20 bg-purple-500/5', desc: 'Progesterone rising. Circadian window shifting. Transitioning to rest focus.' }
  }

  const activePhase = getCyclePhase(currentDayOfCycle)

  // Calculate fertility status for today
  const getFertilityStatus = () => {
    const todayTime = today.getTime()
    if (todayTime === ovulationDate.getTime()) return { name: 'PEAK fertility', color: 'text-amber-400 border-amber-500/30 bg-amber-500/10' }
    if (todayTime >= fertileStart.getTime() && todayTime <= fertileEnd.getTime()) return { name: 'HIGH fertility', color: 'text-pink-400 border-pink-500/30 bg-pink-500/10' }
    return { name: 'LOW fertility', color: 'text-[var(--text-muted)] border-[#1E3A5F]/40 bg-[#0A1224]/30' }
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

    await new Promise(resolve => setTimeout(resolve, 800))

    try {
      if (user) {
        await supabase
          .from('menstrual_cycles')
          .insert({
            patient_id: user.id,
            start_date: startDateInput,
            cycle_length: cycleLengthInput,
            flow_intensity: flowInput
          })
      }

      const newCycle = {
        id: Date.now(),
        start_date: startDateInput,
        cycle_length: cycleLengthInput,
        flow_intensity: flowInput
      }

      setCycles([newCycle, ...cycles])
      setCycleSuccess(true)
      setStartDateInput('')
      setSyncStatus('synced')

      setTimeout(() => {
        setCycleSuccess(false)
      }, 2000)

    } catch (err) {
      console.error('Error saving cycle:', err)
      setSyncStatus('synced')
    } finally {
      setSavingCycle(false)
    }
  }

  // Handle Symptom logging submit
  const handleSymptomSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    setSavingSymptom(true)
    setSyncStatus('syncing')

    await new Promise(resolve => setTimeout(resolve, 800))

    try {
      const todayFormatted = new Date().toLocaleDateString('default', { month: 'short', day: 'numeric' })

      if (user) {
        await supabase
          .from('menstrual_symptoms')
          .insert({
            patient_id: user.id,
            pain: symptomPain,
            mood: symptomMood,
            headache: symptomHeadache,
            fatigue: symptomFatigue
          })
      }

      const newSymptom = {
        id: Date.now(),
        log_date: todayFormatted,
        pain: symptomPain,
        mood: symptomMood,
        headache: symptomHeadache,
        fatigue: symptomFatigue
      }

      setSymptoms([...symptoms, newSymptom])
      setSymptomSuccess(true)
      setSyncStatus('synced')

      setTimeout(() => {
        setSymptomSuccess(false)
      }, 2000)

    } catch (err) {
      console.error('Error saving symptoms:', err)
      setSyncStatus('synced')
    } finally {
      setSavingSymptom(false)
    }
  }

  // Visual SVG Multi-Line Symptoms Trend Chart
  const renderSymptomsChart = () => {
    if (symptoms.length === 0) return null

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
              stroke="#1E3A5F"
              strokeWidth="0.5"
              strokeDasharray="4 4"
              className="opacity-40"
            />
          )
        })}

        {/* Shaded grids markings */}
        <text x={padding - 5} y={padding + 5} fill="var(--text-muted)" fontSize="8.5" textAnchor="end" fontFamily="monospace">MAX</text>
        <text x={padding - 5} y={height / 2 + 3} fill="var(--text-muted)" fontSize="8.5" textAnchor="end" fontFamily="monospace">MOD</text>
        <text x={padding - 5} y={height - padding + 3} fill="var(--text-muted)" fontSize="8.5" textAnchor="end" fontFamily="monospace">MIN</text>

        {/* Pain Trend Line (Pink) */}
        {symptoms.length > 1 && (
          <path
            d={painPathD}
            fill="none"
            stroke="rgb(236,72,153)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ filter: 'drop-shadow(0px 0px 4px rgba(236,72,153,0.5))' }}
          />
        )}

        {/* Fatigue Trend Line (Purple) */}
        {symptoms.length > 1 && (
          <path
            d={fatiguePathD}
            fill="none"
            stroke="var(--purple)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ filter: 'drop-shadow(0px 0px 4px rgba(108,99,255,0.5))' }}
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
                r="4"
                fill="#050B18"
                stroke="rgb(236,72,153)"
                strokeWidth="2"
              />
              {/* Fatigue plot circle */}
              <circle
                cx={x}
                cy={yFatigue}
                r="4"
                fill="#050B18"
                stroke="var(--purple)"
                strokeWidth="2"
              />
              
              {/* Date Axis Label */}
              <text
                x={x}
                y={height - 8}
                fill="var(--text-muted)"
                fontSize="9"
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
    <div className="space-y-6 animate-fade-in pb-12">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Hormonal & Cycle Calibrator
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Observe endocrine waves, fertile thresholds, and daily systemic symptom patterns.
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

      {/* Section 1: Cycle Calendar Predictions & Phase Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Cycle State circular visual panel */}
        <div className="lg:col-span-5 glass-card p-6 border border-[#1E3A5F]/50 flex flex-col items-center text-center relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--cyan-glow)] rounded-full blur-[60px] opacity-15 pointer-events-none" />
          
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-6 self-start flex items-center gap-1.5">
            <Sparkle className="w-4 h-4 text-pink-400" />
            <span>Endocrine Cycle Progress</span>
          </h3>

          {/* Glowing Circular wave */}
          <div className="relative w-40 h-40 flex items-center justify-center mb-5">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="#1E3A5F"
                strokeWidth="5"
                fill="transparent"
                className="opacity-20"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="url(#cycleGrad)"
                strokeWidth="6.5"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 40}
                strokeDashoffset={2 * Math.PI * 40 * (1 - currentDayOfCycle / cycleLength)}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
                style={{ filter: 'drop-shadow(0px 0px 6px rgba(236,72,153,0.5))' }}
              />
              <defs>
                <linearGradient id="cycleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="rgb(236,72,153)" />
                  <stop offset="100%" stopColor="var(--purple)" />
                </linearGradient>
              </defs>
            </svg>
            
            <div className="absolute flex flex-col items-center">
              <span className="text-3xl font-black text-[var(--text-primary)] font-mono tracking-tighter">
                Day {currentDayOfCycle}
              </span>
              <span className="text-[9px] uppercase tracking-widest text-[var(--text-muted)] font-semibold mt-0.5">
                OF {cycleLength} DAYS
              </span>
            </div>
          </div>

          <div className={`p-4 rounded-xl border w-full text-left space-y-1.5 ${activePhase.color}`}>
            <span className="text-xs font-bold uppercase tracking-wider block">{activePhase.name}</span>
            <p className="text-[10px] text-[var(--text-primary)] leading-normal">{activePhase.desc}</p>
          </div>
        </div>

        {/* Prediction summary details */}
        <div className="lg:col-span-7 glass-card p-6 border border-[#1E3A5F]/50 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[var(--purple)]" />
              <span>Predictions & Target Thresholds</span>
            </h3>
            
            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider ${fertilityStatus.color}`}>
              {fertilityStatus.name}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-2">
            
            {/* Days until period */}
            <div className="p-4 rounded-xl border border-[#1E3A5F]/50 bg-[#0A1224]/30">
              <p className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-wide">Days to Period</p>
              <p className="text-3xl font-black text-pink-400 font-mono mt-1.5">{daysUntilNext}</p>
              <p className="text-[9px] text-[var(--text-muted)] font-mono mt-1 uppercase">Target calibrated</p>
            </div>

            {/* Next Period Date */}
            <div className="p-4 rounded-xl border border-[#1E3A5F]/50 bg-[#0A1224]/30">
              <p className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-wide">Next Cycle Start</p>
              <p className="text-sm font-bold text-[var(--text-primary)] font-mono mt-3.5">
                {formatDateStr(nextPeriodDate)}
              </p>
              <p className="text-[9px] text-[var(--success)] font-semibold mt-1 uppercase">Predicted</p>
            </div>

            {/* Ovulation window */}
            <div className="p-4 rounded-xl border border-[#1E3A5F]/50 bg-[#0A1224]/30">
              <p className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-wide">Ovulation Window</p>
              <p className="text-sm font-bold text-[var(--text-primary)] font-mono mt-3.5">
                {formatDateStr(ovulationDate)}
              </p>
              <p className="text-[9px] text-amber-400 font-semibold mt-1 uppercase">Peak Fertility</p>
            </div>

          </div>

          <div className="bg-[#0A1224]/30 border border-[#1E3A5F]/30 p-4 rounded-xl space-y-2 mt-4">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-[var(--cyan)]" /> Circulating Fertility Window Calendar
            </h4>
            <p className="text-[10px] text-[var(--text-muted)] leading-relaxed">
              Standard fertile threshold starts on <strong className="text-[var(--text-primary)] font-mono">{formatDateStr(fertileStart)}</strong> up to the ovulation climax on <strong className="text-[var(--text-primary)] font-mono">{formatDateStr(fertileEnd)}</strong>. Health metrics recommend cardiovascular moderation during peak windows.
            </p>
          </div>
        </div>

      </div>

      {/* Logger inputs Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Logger 1: Period Flow logger */}
        <div className="glass-card p-6 border border-[#1E3A5F]/50 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-4 flex items-center gap-1.5">
              <Droplet className="w-4.5 h-4.5 text-pink-400" />
              <span>Record Cycle Menstrual Log</span>
            </h3>

            {cycleSuccess ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-pink-500/15 text-pink-400 flex items-center justify-center mx-auto shadow-[0_0_15px_rgba(236,72,153,0.3)] animate-bounce">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h4 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">Menstrual flow sync complete!</h4>
                <p className="text-[10px] text-[var(--text-muted)] font-mono">
                  CALIBRATING PREDICTIVE BIO-ALGORITHMS
                </p>
              </div>
            ) : (
              <form onSubmit={handleCycleSubmit} className="space-y-4">
                
                {/* Last period start date */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Last Period Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={startDateInput}
                    onChange={(e) => setStartDateInput(e.target.value)}
                    className="input-field cursor-pointer text-xs font-semibold"
                  />
                </div>

                {/* Cycle length slider */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                      Standard Cycle Duration
                    </label>
                    <span className="text-xs font-mono font-bold text-pink-400">
                      {cycleLengthInput} Days
                    </span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="45"
                    value={cycleLengthInput}
                    onChange={(e) => setCycleLengthInput(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-[#0D1626] border border-[#1E3A5F] rounded-lg appearance-none cursor-pointer accent-pink-500"
                  />
                </div>

                {/* Flow Intensity Selection */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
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
                              ? 'bg-[#0D1626] border-pink-500 text-pink-400 shadow-[0_0_12px_rgba(236,72,153,0.12)]'
                              : 'bg-[#0A1224]/40 border-[#1E3A5F]/60 text-[var(--text-muted)] hover:bg-[#111E35]/40 hover:border-pink-500/30'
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
                    className="btn-primary py-2.5 px-5 text-xs font-bold bg-gradient-to-r from-pink-500 to-rose-500 hover:shadow-[0_0_20px_rgba(236,72,153,0.3)] shadow-[0_0_10px_rgba(236,72,153,0.15)] flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed">
                    {savingCycle ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>SYNCHRONIZING...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>SYNCHRONIZE FLOW CYCLE</span>
                      </>
                    )}
                  </button>
                </div>

              </form>
            )}
          </div>
        </div>

        {/* Logger 2: Daily Symptoms Tracker Form */}
        <div className="glass-card p-6 border border-[#1E3A5F]/50 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-4 flex items-center gap-1.5">
              <Activity className="w-4.5 h-4.5 text-[var(--purple)]" />
              <span>Log Daily Systemic Symptoms</span>
            </h3>

            {symptomSuccess ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-purple-500/15 text-purple-400 flex items-center justify-center mx-auto shadow-[0_0_15px_rgba(108,99,255,0.3)] animate-bounce">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h4 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">Symptoms logs calibrated!</h4>
                <p className="text-[10px] text-[var(--text-muted)] font-mono">
                  UPDATING BIO-TELEMETRY TREND GRAPHS
                </p>
              </div>
            ) : (
              <form onSubmit={handleSymptomSubmit} className="space-y-4">
                
                {/* Pain Slider Scale */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                      Systemic Pain / Cramping Level
                    </label>
                    <span className="text-xs font-mono font-bold text-pink-400">
                      Scale: {symptomPain} / 5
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
                              ? 'bg-pink-500/10 border-pink-500 text-pink-400 shadow-[0_0_10px_rgba(236,72,153,0.15)]'
                              : 'bg-[#0A1224]/30 border-[#1E3A5F]/60 text-[var(--text-muted)] hover:border-pink-500/30 hover:text-pink-400'
                          }`}>
                          {level}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Mood dropdown select */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                      Daily Mood
                    </label>
                    <select
                      value={symptomMood}
                      onChange={(e: any) => setSymptomMood(e.target.value)}
                      className="input-field cursor-pointer text-xs font-semibold"
                      style={{ backgroundPosition: 'right 8px center', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%238BA3C7'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`, backgroundSize: '12px', backgroundRepeat: 'no-repeat' }}>
                      <option value="Happy" className="bg-[#0D1626]">Energetic / Happy</option>
                      <option value="Serene" className="bg-[#0D1626]">Balanced / Serene</option>
                      <option value="Irritable" className="bg-[#0D1626]">Sensitive / Irritable</option>
                      <option value="Anxious" className="bg-[#0D1626]">Restless / Anxious</option>
                      <option value="Fatigued" className="bg-[#0D1626]">Tired / Exhausted</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                      Fatigue State
                    </label>
                    <select
                      value={symptomFatigue}
                      onChange={(e: any) => setSymptomFatigue(e.target.value)}
                      className="input-field cursor-pointer text-xs font-semibold"
                      style={{ backgroundPosition: 'right 8px center', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%238BA3C7'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`, backgroundSize: '12px', backgroundRepeat: 'no-repeat' }}>
                      <option value="Low" className="bg-[#0D1626]">Low</option>
                      <option value="Moderate" className="bg-[#0D1626]">Moderate</option>
                      <option value="High" className="bg-[#0D1626]">High</option>
                    </select>
                  </div>
                </div>

                {/* Headache Select */}
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Cranial Migraine / Headache
                  </label>
                  <div className="flex gap-2">
                    {(['None', 'Mild', 'Severe'] as const).map((level) => {
                      const active = symptomHeadache === level
                      return (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setSymptomHeadache(level)}
                          className={`flex-1 py-2 px-3 rounded-lg border text-xs font-semibold transition-all duration-300 cursor-pointer active:scale-95 ${
                            active
                              ? 'bg-purple-500/10 border-[var(--purple)] text-[var(--purple)]'
                              : 'bg-[#0A1224]/40 border-[#1E3A5F]/60 text-[var(--text-muted)] hover:border-[var(--purple)]/40 hover:text-[var(--purple)]'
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
                    className="btn-primary py-2.5 px-5 text-xs font-bold bg-gradient-to-r from-[var(--purple)] to-violet-500 hover:shadow-[0_0_20px_rgba(108,99,255,0.3)] shadow-[0_0_10px_rgba(108,99,255,0.15)] flex items-center gap-1.5">
                    {savingSymptom ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>RECORDING...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>RECORD DAILY SYMPTOMS</span>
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
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Trend graph panel */}
        <div className="lg:col-span-8 glass-card p-6 border border-[#1E3A5F]/50">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-[var(--cyan)]" />
              <span>Diagnostic Symptom Trends</span>
            </h3>
            
            <div className="flex items-center gap-3.5 text-[9px] font-semibold uppercase tracking-wider font-mono">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-pink-500 shadow-[0_0_4px_rgba(236,72,153,0.5)]" /> Pain Level
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[var(--purple)] shadow-[0_0_4px_rgba(108,99,255,0.5)]" /> Fatigue
              </span>
            </div>
          </div>

          {/* Graph visual representation */}
          <div className="h-44 bg-[#050B18]/30 border border-[#1E3A5F]/40 p-2 rounded-xl flex items-center justify-center">
            {renderSymptomsChart()}
          </div>
          
          <p className="text-[10px] text-[var(--text-muted)] text-center mt-2.5 italic">
            Chronological log plotted above captures metrics over logged symptom entries.
          </p>
        </div>

        {/* Medical advisories sidebar */}
        <div className="lg:col-span-4 glass-card p-6 border border-[#1E3A5F]/50 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-4 flex items-center gap-1.5">
              <ShieldAlert className="w-4.5 h-4.5 text-pink-400" />
              <span>Bio-Endocrine Anomalies</span>
            </h3>

            <div className="space-y-3.5">
              {/* Pain notification */}
              {symptoms[symptoms.length - 1]?.pain >= 4 ? (
                <div className="p-3.5 rounded-xl border border-pink-500/30 bg-pink-500/5 flex gap-3">
                  <AlertTriangle className="w-4.5 h-4.5 text-pink-400 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="text-[10px] font-bold text-pink-400">High Pain Severity Wave</p>
                    <p className="text-[9px] text-[var(--text-muted)] leading-relaxed">
                      Pain index logged at {symptoms[symptoms.length - 1].pain}/5 matches expected Menstrual/early Luteal inflammatory thresholds. Utilize magnesium calibrations.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 flex gap-3">
                  <CheckCircle className="w-4.5 h-4.5 text-[var(--success)] shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="text-[10px] font-bold text-[var(--success)]">Cramping Baselines Normal</p>
                    <p className="text-[9px] text-[var(--text-muted)] leading-relaxed">
                      Logged systemic pain levels indicate minimal uterine cramping. Endocrine load optimal.
                    </p>
                  </div>
                </div>
              )}

              {/* Fatigue warning */}
              {symptoms[symptoms.length - 1]?.fatigue === 'High' ? (
                <div className="p-3.5 rounded-xl border border-purple-500/30 bg-purple-500/5 flex gap-3">
                  <AlertTriangle className="w-4.5 h-4.5 text-purple-400 shrink-0 mt-0.5 animate-pulse" />
                  <div className="space-y-0.5">
                    <p className="text-[10px] font-bold text-purple-400">Elevated Fatigue Telemetry</p>
                    <p className="text-[9px] text-[var(--text-muted)] leading-relaxed">
                      High fatigue spikes indicate a natural Luteal energy dip. Align sleep ranges to 8.5+ hours.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl border border-[#1E3A5F]/40 bg-[#0A1224]/30 flex gap-3">
                  <Info className="w-4.5 h-4.5 text-[var(--cyan)] shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="text-[10px] font-bold text-[var(--text-secondary)]">Circadian Window Uninhibited</p>
                    <p className="text-[9px] text-[var(--text-muted)] leading-relaxed">
                      Low to moderate fatigue logs represent healthy hormonal wave energy indexes.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#1E3A5F]/20 text-right">
            <span className="text-[9px] text-[var(--text-muted)] font-mono uppercase">
              RE-CALIBRATING ENDOCRINE LOAD
            </span>
          </div>
        </div>

      </div>

    </div>
  )
}
