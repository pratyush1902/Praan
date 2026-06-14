'use client'

import { useState, useEffect } from 'react'
import {
  Activity,
  Heart,
  Droplet,
  Moon,
  Calendar,
  AlertTriangle,
  CheckCircle,
  FileText,
  Clock,
  Sparkles,
  TrendingUp,
  Brain,
  Plus,
  Scale,
  Smile,
  ChevronRight,
  Stethoscope,
  X,
  Loader2,
  Check,
  Zap,
  ChevronLeft,
  Search,
  ClipboardList
} from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/hooks/useUser'

export default function UserDashboard() {
  const supabase = createClient()
  const { user, profile, loading: userLoading } = useUser()
  const cat = profile?.health_category || 'lifestyle'

  // Loading States
  const [loadingData, setLoadingData] = useState(true)
  const [syncingVitals, setSyncingVitals] = useState(false)

  // Physiological parameters (synced with Supabase!)
  const [water, setWater] = useState(0)
  const [weight, setWeight] = useState(0)
  const [sleep, setSleep] = useState(0)
  const [mood, setMood] = useState<'Focused' | 'Calm' | 'Energetic' | 'Tired'>('Focused')

  // Lifestyle / Metabolic Specific parameters
  const [bpSystolic, setBpSystolic] = useState(0)
  const [bpDiastolic, setBpDiastolic] = useState(0)
  const [bloodSugar, setBloodSugar] = useState(0)
  const [caloriesBurned, setCaloriesBurned] = useState(0)

  // Mental Health Specific parameters
  const [mindfulnessMins, setMindfulnessMins] = useState(0)
  const [stressRating, setStressRating] = useState(5)

  // Child Health Specific parameters
  const [childProfile, setChildProfile] = useState<any>(null)
  const [childHeight, setChildHeight] = useState(0)
  const [childWeight, setChildWeight] = useState(0)

  // Female Health Specific parameters
  const [activePhase, setActivePhase] = useState<'menstrual' | 'follicular' | 'ovulatory' | 'luteal'>('follicular')
  const [daysUntilPeriod, setDaysUntilPeriod] = useState(12)
  const [loggedSymptoms, setLoggedSymptoms] = useState<string[]>([])

  // Checklist priorities (checked state)
  const [completedPriorities, setCompletedPriorities] = useState<Record<string, boolean>>({})

  // Breathing Guide State
  const [showBreathingModal, setShowBreathingModal] = useState(false)
  const [breathingActive, setBreathingActive] = useState(false)
  const [breathingState, setBreathingState] = useState<'idle' | 'inhale' | 'hold-in' | 'exhale' | 'hold-out'>('idle')
  const [breathingSeconds, setBreathingSeconds] = useState(4)

  // Quick Log Modals
  const [activeQuickLog, setActiveQuickLog] = useState<'water' | 'weight' | 'sleep' | 'mood' | 'period' | 'child' | null>(null)
  
  // Quick Log input states
  const [logVal1, setLogVal1] = useState('')
  const [logVal2, setLogVal2] = useState('')
  const [submittingLog, setSubmittingLog] = useState(false)

  // Breathing timer effect
  useEffect(() => {
    let timer: NodeJS.Timeout
    if (breathingActive) {
      timer = setInterval(() => {
        setBreathingSeconds((prev) => {
          if (prev <= 1) {
            setBreathingState((curr) => {
              switch (curr) {
                case 'idle': return 'inhale'
                case 'inhale': return 'hold-in'
                case 'hold-in': return 'exhale'
                case 'exhale': return 'hold-out'
                case 'hold-out': return 'inhale'
                default: return 'idle'
              }
            })
            return 4
          }
          return prev - 1
        })
      }, 1000)
    } else {
      setBreathingState('idle')
      setBreathingSeconds(4)
    }
    return () => clearInterval(timer)
  }, [breathingActive])

  // Fetch Dashboard metrics on load
  const fetchDashboardData = async () => {
    if (!user) return
    setLoadingData(true)
    try {
      if (profile) {
        if (profile.weight) setWeight(Number(profile.weight))
        if (profile.sleep_hours) setSleep(Number(profile.sleep_hours))
      }

      // Base query promises
      const lifestylePromise = supabase
        .from('lifestyle_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('recorded_at', { ascending: false })
        .limit(1)

      const metricsPromise = supabase
        .from('health_metrics')
        .select('*')
        .eq('patient_id', user.id)
        .order('recorded_at', { ascending: false })
        .limit(20)

      let childPromise: any = null
      let femaleCyclePromise: any = null
      let femaleSymptomPromise: any = null

      if (cat === 'child') {
        childPromise = supabase
          .from('child_profiles')
          .select('*')
          .eq('parent_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1)
      } else if (cat === 'female') {
        femaleCyclePromise = supabase
          .from('menstrual_cycles')
          .select('*')
          .eq('patient_id', user.id)
          .order('start_date', { ascending: false })
          .limit(1)

        femaleSymptomPromise = supabase
          .from('menstrual_symptoms')
          .select('*')
          .eq('patient_id', user.id)
          .order('recorded_at', { ascending: false })
          .limit(3)
      }

      // Execute all top-level requests in parallel
      const [lfLogsRes, metricsRes, childRes, cycleRes, symptomRes] = await Promise.all([
        lifestylePromise,
        metricsPromise,
        childPromise || Promise.resolve({ data: null }),
        femaleCyclePromise || Promise.resolve({ data: null }),
        femaleSymptomPromise || Promise.resolve({ data: null })
      ])

      const lfLogs = lfLogsRes.data
      const metrics = metricsRes.data

      if (lfLogs && lfLogs.length > 0) {
        const latest = lfLogs[0]
        if (latest.blood_sugar) setBloodSugar(Number(latest.blood_sugar))
        if (latest.systolic) setBpSystolic(Number(latest.systolic))
        if (latest.diastolic) setBpDiastolic(Number(latest.diastolic))
        if (latest.weight) setWeight(Number(latest.weight))
      }

      // Process health metrics
      if (metrics && metrics.length > 0) {
        const latestMindful = metrics.find(m => m.metric_type === 'mindfulness_minutes')
        const latestStress = metrics.find(m => m.metric_type === 'stress_rating')
        const latestCalories = metrics.find(m => m.metric_type === 'active_calories')
        const latestWater = metrics.find(m => m.metric_type === 'water_intake')

        if (latestMindful) setMindfulnessMins(Number(latestMindful.value))
        if (latestStress) setStressRating(Number(latestStress.value))
        if (latestCalories) setCaloriesBurned(Number(latestCalories.value))
        if (latestWater) setWater(Number(latestWater.value))
      }

      // Process Child data and perform second level fetch if needed
      if (cat === 'child' && childRes.data && childRes.data.length > 0) {
        const child = childRes.data[0]
        setChildProfile(child)

        const { data: cgData } = await supabase
          .from('child_growth_logs')
          .select('*')
          .eq('child_id', child.id)
          .order('recorded_at', { ascending: false })
          .limit(1)

        if (cgData && cgData.length > 0) {
          setChildHeight(Number(cgData[0].height || 95))
          setChildWeight(Number(cgData[0].weight || 14))
        }
      }

      // Process Female cycle data
      if (cat === 'female') {
        const cycleData = cycleRes.data
        if (cycleData && cycleData.length > 0) {
          const latest = cycleData[0]
          const start = new Date(latest.start_date)
          const diffDays = Math.floor((Date.now() - start.getTime()) / (1000 * 60 * 60 * 24))
          const length = latest.cycle_length || 28
          const dayOfCycle = diffDays % length
          setDaysUntilPeriod(Math.max(1, length - dayOfCycle))

          if (dayOfCycle < 5) setActivePhase('menstrual')
          else if (dayOfCycle < 14) setActivePhase('follicular')
          else if (dayOfCycle < 17) setActivePhase('ovulatory')
          else setActivePhase('luteal')
        }

        const symptomData = symptomRes.data
        if (symptomData) {
          const activeSyms: string[] = []
          symptomData.forEach((item: any) => {
            if (item.pain > 2 && !activeSyms.includes('Cramps')) activeSyms.push('Cramps')
            if (item.fatigue === 'High' && !activeSyms.includes('Fatigue')) activeSyms.push('Fatigue')
            if (item.headache === 'Severe' && !activeSyms.includes('Headaches')) activeSyms.push('Headaches')
          })
          setLoggedSymptoms(activeSyms)
        }
      }

    } catch (err) {
      console.error(err)
    } finally {
      setLoadingData(false)
    }
  }

  useEffect(() => {
    if (user) {
      fetchDashboardData()
    }
  }, [user, cat])

  // Priorities list builder
  const getPriorities = () => {
    switch (cat) {
      case 'female':
        return [
          { id: 'water', text: 'Drink 2 more glasses of water', sub: 'Target: 2.5L total hydration' },
          { id: 'symptom_check', text: 'Log active cycle symptoms', sub: 'Estrogen tracking window' },
          { id: 'stretch', text: 'Daily stretching workout completed', sub: 'Maintains alignment' }
        ]
      case 'child':
        return [
          { id: 'child_sleep', text: 'Verify child’s rest cycle', sub: 'Target: 11-14 total hours daily' },
          { id: 'vaccine_check', text: 'Verify MMR vaccination deadline', sub: 'Milestones checklist' },
          { id: 'growth_log', text: 'Log child’s height & weight metrics', sub: 'Daily growth progress' }
        ]
      case 'mental':
        return [
          { id: 'breathing', text: 'Complete 2-min Box Breathing session', sub: 'Calms stress center' },
          { id: 'mood_check', text: 'Mindful mood journal check-in', sub: 'Pending entry' },
          { id: 'screen_time', text: 'Limit screen time before bed', sub: 'Improves sleep delta index' }
        ]
      case 'lifestyle':
      default:
        return [
          { id: 'water', text: 'Drink 2 more glasses of water', sub: 'Target: 2.7L total hydration' },
          { id: 'steps', text: 'Walk 2,500 more steps', sub: 'Keep daily calorie target active' },
          { id: 'weight_log', text: 'Log morning body weight parameter', sub: 'Biomarker tracking baseline' }
        ]
    }
  }

  const handlePriorityToggle = (id: string) => {
    setCompletedPriorities(prev => ({
      ...prev,
      [id]: !prev[id]
    }))
  }

  // Handle quick logs
  const handleQuickLogSubmit = async () => {
    if (!user) return
    setSubmittingLog(true)
    try {
      if (activeQuickLog === 'water') {
        const amt = parseFloat(logVal1) || 0.5
        const nextW = parseFloat((water + amt).toFixed(2))
        setWater(nextW)
        await supabase.from('health_metrics').insert({ patient_id: user.id, metric_type: 'water_intake', value: nextW, unit: 'L' })
      } 
      else if (activeQuickLog === 'weight') {
        const wt = parseFloat(logVal1) || 70
        setWeight(wt)
        await supabase.from('profiles').update({ weight: wt }).eq('id', user.id)
        await supabase.from('lifestyle_logs').insert({ user_id: user.id, weight: wt })
      } 
      else if (activeQuickLog === 'sleep') {
        const hrs = parseFloat(logVal1) || 8
        setSleep(hrs)
        await supabase.from('profiles').update({ sleep_hours: hrs }).eq('id', user.id)
        await supabase.from('health_metrics').insert({ patient_id: user.id, metric_type: 'sleep_hours', value: hrs, unit: 'hrs' })
      } 
      else if (activeQuickLog === 'mood') {
        const stress = parseInt(logVal1) || 4
        setStressRating(stress)
        await supabase.from('health_metrics').insert({ patient_id: user.id, metric_type: 'stress_rating', value: stress, unit: '1-10' })
      }
      else if (activeQuickLog === 'period') {
        const start = logVal1 || new Date().toISOString().split('T')[0]
        const cycleL = parseInt(logVal2) || 28
        await supabase.from('menstrual_cycles').insert({ patient_id: user.id, start_date: start, cycle_length: cycleL })
        setDaysUntilPeriod(cycleL)
      }
      else if (activeQuickLog === 'child') {
        const ch = parseFloat(logVal1)
        const cw = parseFloat(logVal2)
        if (childProfile && ch && cw) {
          setChildHeight(ch)
          setChildWeight(cw)
          await supabase.from('child_growth_logs').insert({ child_id: childProfile.id, height: ch, weight: cw })
        }
      }

      await fetchDashboardData()
      setActiveQuickLog(null)
      setLogVal1('')
      setLogVal2('')
    } catch (err) {
      console.error(err)
    } finally {
      setSubmittingLog(false)
    }
  }

  const priorities = getPriorities()
  const scoreValue = cat === 'mental' ? 90 - stressRating * 4 : 84
  const scoreMessage = scoreValue > 80 ? 'Your wellness is improving.' : 'Focus on sleep and hydration today.'

  if (userLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="w-10 h-10 animate-spin text-[var(--brand-green)] mb-4" />
        <span className="text-xs text-slate-500 font-medium">Gathering your fitness summary...</span>
      </div>
    )
  }

  return (
    <div className="space-y-10 relative">
      
      {/* GREETING */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Good Morning, {profile?.full_name?.split(' ')[0] || 'User'}
        </h1>
        <p className="text-sm text-slate-500 mt-1.5 font-medium">
          Today you're doing great. Let's focus on small mindful steps.
        </p>
      </div>

      {/* HEALTH SCORE HERO CARD CENTERPIECE */}
      <div 
        className="rounded-3xl p-8 border relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6"
        style={{
          background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0.15) 100%)',
          backdropFilter: 'blur(20px)',
          borderColor: 'rgba(255, 255, 255, 0.5)',
          boxShadow: '0 8px 32px 0 rgba(148, 163, 184, 0.08)'
        }}
      >
        <div className="flex items-center gap-6">
          <div className="relative w-24 h-24 rounded-full flex items-center justify-center border-4 border-[var(--brand-green)]/20 shadow-[0_8px_24px_-6px_rgba(118,185,0,0.2)]" style={{ background: 'white' }}>
            <div className="text-center w-full px-2">
              {loadingData ? (
                <div className="h-6 w-12 skeleton mx-auto" />
              ) : (
                <>
                  <span className="text-2xl font-black text-slate-900">{scoreValue}</span>
                  <span className="text-[10px] text-slate-500 block font-black">/ 100</span>
                </>
              )}
            </div>
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">Health Score</h3>
            {loadingData ? (
              <div className="h-4 w-48 skeleton mt-2" />
            ) : (
              <p className="text-sm text-slate-500 mt-1">{scoreMessage}</p>
            )}
            <div className="flex items-center gap-1.5 mt-2.5">
              <span className="text-xs font-semibold text-emerald-600 flex items-center gap-0.5">
                <TrendingUp className="w-3.5 h-3.5" />
                ↑ +4 this week
              </span>
            </div>
          </div>
        </div>

        {/* Coach Link card */}
        <div 
          className="rounded-2xl p-4 border border-white/50 bg-white/20 max-w-sm w-full md:w-80 flex items-start gap-3.5"
        >
          <div className="p-2.5 rounded-xl bg-gradient-to-r from-[var(--brand-green)] to-[var(--success)] shrink-0">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900">Consult AI Coach</h4>
            <p className="text-[11px] text-slate-500 mt-1">Get custom meal schedules, exercise plans, and biometric calculations.</p>
            <Link href="/user/ai-coach" className="text-[11px] font-bold text-[var(--brand-green)] hover:underline mt-2.5 inline-block">Start Consultation ➔</Link>
          </div>
        </div>
      </div>

      {/* TODAY'S PRIORITIES (Max 3) */}
      <div className="space-y-4">
        <h3 className="text-base font-extrabold text-slate-900">Today’s Priorities</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {priorities.map((item) => {
            const isCompleted = !!completedPriorities[item.id]
            return (
              <div
                key={item.id}
                onClick={() => handlePriorityToggle(item.id)}
                className="flex items-start gap-4 p-5 rounded-2xl border cursor-pointer select-none transition-all"
                style={{
                  background: isCompleted ? 'rgba(118, 185, 0, 0.05)' : 'rgba(255, 255, 255, 0.35)',
                  borderColor: isCompleted ? 'var(--brand-green)' : 'rgba(255, 255, 255, 0.5)',
                  boxShadow: '0 4px 16px -4px rgba(148, 163, 184, 0.08)'
                }}
              >
                <div 
                  className="w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-all"
                  style={{
                    borderColor: isCompleted ? 'var(--brand-green)' : 'rgba(148,163,184,0.4)',
                    background: isCompleted ? 'var(--brand-green)' : 'transparent'
                  }}
                >
                  {isCompleted && <Check className="w-3.5 h-3.5 text-white" />}
                </div>
                <div>
                  <p 
                    className="text-xs font-bold transition-all"
                    style={{
                      color: isCompleted ? 'var(--text-muted)' : 'var(--text-primary)',
                      textDecoration: isCompleted ? 'line-through' : 'none'
                    }}
                  >
                    {item.text}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-1">{item.sub}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* QUICK ACTIONS BUTTONS */}
      <div className="space-y-4">
        <h3 className="text-base font-extrabold text-slate-900">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {[
            { label: 'Log Mood', type: 'mood', icon: Smile, color: 'var(--purple)' },
            { label: 'Log Weight', type: 'weight', icon: Scale, color: 'var(--success)' },
            { label: 'Log Sleep', type: 'sleep', icon: Moon, color: 'var(--purple)' },
            { label: 'Start Breathing', type: 'breathing', icon: Activity, color: 'var(--rose)' },
            { label: 'Log Period', type: 'period', icon: Heart, color: 'var(--rose)' },
            { label: 'Child Log', type: 'child', icon: Smile, color: 'var(--cyan)' }
          ].map((action, idx) => {
            const Icon = action.icon
            return (
              <button 
                key={idx}
                onClick={() => {
                  if (action.type === 'breathing') {
                    setBreathingActive(false)
                    setBreathingState('idle')
                    setBreathingSeconds(4)
                    setShowBreathingModal(true)
                  } else {
                    setActiveQuickLog(action.type as any)
                    setLogVal1('')
                    setLogVal2('')
                  }
                }}
                className="flex flex-col items-center justify-center p-4 rounded-2xl border bg-white/45 border-white/60 hover:border-slate-400 transition-all text-center gap-2 group shadow-sm"
              >
                <Icon className="w-5 h-5 transition-transform group-hover:scale-110" style={{ color: action.color }} />
                <span className="text-xs font-bold text-slate-900">{action.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* CATEGORY DETAILED SECTIONS */}
      <div className="pt-4 border-t border-slate-200/50">
        
        {/* WOMEN'S HEALTH DASHBOARD */}
        {cat === 'female' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Cycle progress loop */}
              <div className="rounded-3xl p-6 border border-white/50 bg-white/20">
                <h4 className="text-xs font-black text-rose-600 uppercase tracking-wider mb-4">Cycle Phase</h4>
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <div>
                      {loadingData ? (
                        <div className="h-9 w-16 skeleton" />
                      ) : (
                        <span className="text-3xl font-black text-slate-900">{daysUntilPeriod}</span>
                      )}
                      <span className="text-xs text-slate-500 ml-1.5 font-bold">days until period</span>
                    </div>
                    {loadingData ? (
                      <div className="h-6 w-24 skeleton" />
                    ) : (
                      <span className="text-xs font-bold uppercase tracking-wider text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
                        {activePhase} phase
                      </span>
                    )}
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div 
                      className="h-full bg-[var(--rose)] rounded-full transition-all duration-500"
                      style={{ width: `${Math.round(((28 - (loadingData ? 12 : daysUntilPeriod)) / 28) * 100)}%` }}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div className="p-3.5 rounded-xl border border-white/40 bg-white/30">
                      <span className="text-[9px] text-slate-500 font-black block uppercase">Fertility Window</span>
                      {loadingData ? (
                        <div className="h-4 w-20 skeleton mt-1" />
                      ) : (
                        <span className="text-xs font-bold text-slate-900 mt-0.5 block">
                          {activePhase === 'ovulatory' ? 'Peak fertility' : 'Low chance'}
                        </span>
                      )}
                    </div>
                    <div className="p-3.5 rounded-xl border border-white/40 bg-white/30">
                      <span className="text-[9px] text-slate-500 font-black block uppercase">Cycle Health Score</span>
                      {loadingData ? (
                        <div className="h-4 w-20 skeleton mt-1" />
                      ) : (
                        <span className="text-xs font-bold text-emerald-600 mt-0.5 block">94% Regular</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Cycle Insights cards */}
              <div className="rounded-3xl p-6 border border-white/50 bg-white/20 space-y-4">
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[var(--brand-green)]" />
                  Insights Section
                </h4>
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl border border-white/40 bg-white/30">
                    <p className="text-xs font-bold text-slate-900">Your cycle has remained consistent for 4 months.</p>
                  </div>
                  <div className="p-3.5 rounded-xl border border-white/40 bg-white/30">
                    <p className="text-xs font-bold text-slate-900">You usually experience headaches 2 days before your period.</p>
                  </div>
                  <div className="p-3.5 rounded-xl border border-white/40 bg-white/30">
                    <p className="text-xs font-bold text-slate-900">Sleep quality drops during your luteal phase.</p>
                  </div>
                </div>
              </div>

            </div>

            {/* Symptoms Overview */}
            <div className="space-y-4">
              <h4 className="text-sm font-extrabold text-slate-900">Symptoms Overview</h4>
              <div className="grid grid-cols-3 gap-3 text-center">
                {['Cramps', 'Headaches', 'Fatigue'].map((sym) => {
                  const hasS = loggedSymptoms.includes(sym)
                  return (
                    <div 
                      key={sym} 
                      className={`p-4 rounded-2xl border transition-all ${
                        loadingData ? 'border-white/50 bg-white/20' :
                        hasS 
                          ? 'border-[var(--rose)] bg-rose-50 text-rose-600' 
                          : 'border-white/50 bg-white/20 text-slate-500'
                      }`}
                    >
                      <span className="text-xs font-bold block">{sym}</span>
                      {loadingData ? (
                        <div className="h-3 w-16 skeleton mx-auto mt-1" />
                      ) : (
                        <span className="text-[10px] block mt-1">{hasS ? 'Logged' : 'None reported'}</span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* PEDIATRIC HEALTH DASHBOARD */}
        {cat === 'child' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Snapshot card */}
              <div className="rounded-3xl p-6 border border-white/50 bg-white/20">
                <h4 className="text-xs font-black text-sky-700 uppercase tracking-wider mb-4">Child Snapshot</h4>
                <div className="space-y-4">
                  <div>
                    {loadingData ? (
                      <div className="h-7 w-32 skeleton" />
                    ) : (
                      <h5 className="text-lg font-black text-slate-900">{childProfile?.name || 'Oliver'}</h5>
                    )}
                    <p className="text-xs text-slate-500 mt-0.5">Age: 12 months</p>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl border border-white/40 bg-white/30 text-center">
                      <span className="text-[9px] text-slate-500 font-black block uppercase">Height</span>
                      {loadingData ? (
                        <div className="h-4 w-12 skeleton mx-auto mt-1" />
                      ) : (
                        <span className="text-xs font-bold text-slate-900 mt-1 block">{childHeight || 95} cm</span>
                      )}
                    </div>
                    <div className="p-3.5 rounded-xl border border-white/40 bg-white/30 text-center">
                      <span className="text-[9px] text-slate-500 font-black block uppercase">Weight</span>
                      {loadingData ? (
                        <div className="h-4 w-12 skeleton mx-auto mt-1" />
                      ) : (
                        <span className="text-xs font-bold text-slate-900 mt-1 block">{childWeight || 14} kg</span>
                      )}
                    </div>
                    <div className="p-3.5 rounded-xl border border-white/40 bg-white/30 text-center">
                      <span className="text-[9px] text-slate-500 font-black block uppercase">Growth Status</span>
                      {loadingData ? (
                        <div className="h-4 w-16 skeleton mx-auto mt-1" />
                      ) : (
                        <span className="text-xs font-bold text-emerald-600 mt-1 block">Optimal</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Growth Insights */}
              <div className="rounded-3xl p-6 border border-white/50 bg-white/20 space-y-4">
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[var(--brand-green)]" />
                  Growth Insights
                </h4>
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl border border-white/40 bg-white/30">
                    <p className="text-xs font-bold text-slate-900">Growth Normal (50th Percentile)</p>
                  </div>
                  <div className="p-3.5 rounded-xl border border-white/40 bg-white/30">
                    <p className="text-xs font-bold text-slate-900">Weight Tracking Well</p>
                  </div>
                  <div className="p-3.5 rounded-xl border border-white/40 bg-white/30">
                    <p className="text-xs font-bold text-slate-900">Height Progress Stable</p>
                  </div>
                </div>
              </div>

            </div>

            {/* Vaccination timeline */}
            <div className="space-y-4">
              <h4 className="text-sm font-extrabold text-slate-900">Vaccination Center</h4>
              <div className="relative border-l border-slate-200 ml-3 pl-6 space-y-4">
                <div className="relative">
                  <div className="absolute -left-[30px] w-2.5 h-2.5 rounded-full bg-[var(--cyan)] shadow-[0_0_8px_var(--cyan)] mt-1" />
                  <span className="text-[9px] font-bold text-sky-700 uppercase tracking-wider block">Upcoming</span>
                  <span className="text-xs font-bold text-slate-900 block mt-0.5">MMR Dose 1 (Measles, Mumps, Rubella)</span>
                  <span className="text-[10px] text-slate-500">Target: Month 12 milestone</span>
                </div>
                <div className="relative">
                  <div className="absolute -left-[30px] w-2.5 h-2.5 rounded-full bg-[var(--success)] mt-1" />
                  <span className="text-[9px] font-bold text-emerald-600 uppercase tracking-wider block">Completed</span>
                  <span className="text-xs font-bold text-slate-900 block mt-0.5">DTaP Vaccine Dose 3</span>
                </div>
              </div>
            </div>

            {/* Development Milestones progress */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="text-sm font-extrabold text-slate-900">Developmental Milestones</h4>
                <span className="text-xs font-bold text-sky-700">75% Complete</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Language: Responds to name', done: true },
                  { label: 'Social: Waves goodbye', done: true },
                  { label: 'Motor Skills: Pulls up to stand', done: true },
                  { label: 'Learning: Points to objects', done: false }
                ].map((item, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl border border-white/50 bg-white/20 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-900">{item.label}</span>
                    <span className={`text-[10px] font-bold ${item.done ? 'text-emerald-600' : 'text-slate-500'}`}>
                      {item.done ? 'Achieved' : 'In Progress'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* MENTAL WELLNESS DASHBOARD */}
        {cat === 'mental' && (
          <div className="space-y-8 animate-fadeIn">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Mood indicators */}
              <div className="rounded-3xl p-6 border border-white/50 bg-white/20">
                <h4 className="text-xs font-black text-purple-600 uppercase tracking-wider mb-4">Current Emotional State</h4>
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl border border-white/40 bg-white/30 text-center">
                    <span className="text-[10px] text-slate-500 font-black block uppercase">Mood Score</span>
                    {loadingData ? (
                      <div className="h-4 w-12 skeleton mx-auto mt-1" />
                    ) : (
                      <span className="text-sm font-bold text-slate-900 mt-1 block">8.5 / 10</span>
                    )}
                  </div>
                  <div className="p-3.5 rounded-xl border border-white/40 bg-white/30 text-center">
                    <span className="text-[10px] text-slate-500 font-black block uppercase">Stress Index</span>
                    {loadingData ? (
                      <div className="h-4 w-12 skeleton mx-auto mt-1" />
                    ) : (
                      <span className="text-sm font-bold text-purple-600 mt-1 block">{stressRating} / 10</span>
                    )}
                  </div>
                  <div className="p-3.5 rounded-xl border border-white/40 bg-white/30 text-center">
                    <span className="text-[10px] text-slate-500 font-black block uppercase">Sleep Impact</span>
                    {loadingData ? (
                      <div className="h-4 w-12 skeleton mx-auto mt-1" />
                    ) : (
                      <span className="text-sm font-bold text-emerald-600 mt-1 block">Low</span>
                    )}
                  </div>
                </div>
              </div>

              {/* AI reflections */}
              <div className="rounded-3xl p-6 border border-white/50 bg-white/20 space-y-4">
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <Brain className="w-4 h-4 text-purple-600" />
                  AI Reflection Cards
                </h4>
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl border border-white/40 bg-white/30">
                    <p className="text-xs font-bold text-slate-900">Your mood improves on days with more than 7.5 hours of sleep.</p>
                  </div>
                  <div className="p-3.5 rounded-xl border border-white/40 bg-white/30">
                    <p className="text-xs font-bold text-slate-900">Stress rating index is highest on Mondays.</p>
                  </div>
                  <div className="p-3.5 rounded-xl border border-white/40 bg-white/30">
                    <p className="text-xs font-bold text-slate-900">Mindfulness Box Breathing session correlates with lower evening anxiety.</p>
                  </div>
                </div>
              </div>

            </div>

            {/* Mood trends */}
            <div className="space-y-4">
              <h4 className="text-sm font-extrabold text-slate-900">Last 7 Days Mood Trend</h4>
              <div className="grid grid-cols-7 gap-2">
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, idx) => {
                  const stressVals = [3, 4, 2, 5, 3, 2, 1]
                  const rating = stressVals[idx]
                  return (
                    <div key={idx} className="p-3 rounded-xl border border-white/50 bg-white/20 text-center flex flex-col justify-between h-20">
                      <span className="text-[10px] text-slate-500 font-bold">{day}</span>
                      <div className="w-full h-8 flex items-end justify-center">
                        <div 
                          className="w-2.5 rounded-full" 
                          style={{
                            height: `${(rating / 10) * 100}%`,
                            background: rating > 4 ? 'var(--purple)' : 'var(--cyan)'
                          }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Guided Wellness Tools */}
            <div className="space-y-4">
              <h4 className="text-sm font-extrabold text-slate-900">Guided Wellness Tools</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { title: 'Box Breathing', desc: 'Calm stress instantly', action: () => setShowBreathingModal(true) },
                  { title: '5 Minute Reset', desc: 'Quick grounding exercise', action: () => alert('Loading 5 Minute Reset...') },
                  { title: 'Journal Entry', desc: 'Write down thoughts', action: () => alert('Opening mindful journal...') },
                  { title: 'Meditation', desc: 'Deep rest simulation', action: () => alert('Loading meditation sequence...') }
                ].map((tool, idx) => (
                  <button 
                    key={idx}
                    onClick={tool.action}
                    className="p-5 rounded-2xl border border-white/50 bg-white/20 hover:border-slate-400 text-left transition-all"
                  >
                    <span className="text-xs font-bold text-slate-900 block">{tool.title}</span>
                    <span className="text-[10px] text-slate-500 mt-1 block">{tool.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* GENERAL LIFESTYLE DASHBOARD */}
        {cat === 'lifestyle' && (
          <div className="space-y-8 animate-fadeIn">
            
            {/* Today's metrics grid */}
            <div className="space-y-4">
              <h4 className="text-sm font-extrabold text-slate-900">Today’s Metrics</h4>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {[
                  { label: 'Steps', val: '6,200', sub: 'Target: 8k', icon: Activity, color: 'var(--success)' },
                  { label: 'Sleep', val: `${sleep || 7.5} hrs`, sub: 'Target: 8h', icon: Moon, color: 'var(--purple)' },
                  { label: 'Water', val: `${water || 1.8} L`, sub: 'Target: 2.7L', icon: Droplet, color: 'var(--cyan)' },
                  { label: 'Weight', val: `${weight || 70} kg`, sub: 'Stable', icon: Scale, color: 'var(--success)' },
                  { label: 'Calories', val: `${caloriesBurned || 320} kcal`, sub: 'Active burn', icon: Zap, color: 'var(--rose)' }
                ].map((metric, idx) => {
                  const Icon = metric.icon
                  return (
                    <div 
                      key={idx} 
                      className="p-5 rounded-2xl border border-white/50 bg-white/20 flex flex-col justify-between gap-3 shadow-sm"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-slate-500 font-black block uppercase">{metric.label}</span>
                        <Icon className="w-4 h-4" style={{ color: metric.color }} />
                      </div>
                      <div>
                        {loadingData ? (
                          <div className="h-6 w-20 skeleton mb-1" />
                        ) : (
                          <span className="text-lg font-black text-slate-900 block">{metric.val}</span>
                        )}
                        <span className="text-[9px] text-slate-500 font-bold mt-0.5 block">{metric.sub}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Streak & Weekly wins */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Streak */}
              <div className="rounded-3xl p-6 border border-white/50 bg-white/20 space-y-4">
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">Habit Streak Section</h4>
                <div className="space-y-4">
                  {[
                    { label: 'Walking Streak', current: 5, target: 7 },
                    { label: 'Hydration Streak', current: 3, target: 7 },
                    { label: 'Sleep Streak', current: 6, target: 7 }
                  ].map((streak, idx) => (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-900">{streak.label}</span>
                        <span className="text-slate-500">{streak.current} / {streak.target} days</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
                        <div 
                          className="h-full bg-[var(--brand-green)] rounded-full transition-all duration-300"
                          style={{ width: `${Math.round((streak.current / streak.target) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Weekly Wins */}
              <div className="rounded-3xl p-6 border border-white/50 bg-white/20 space-y-4">
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[var(--brand-green)]" />
                  Weekly Wins
                </h4>
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl border border-white/40 bg-white/30">
                    <p className="text-xs font-bold text-slate-900">You hit your step goal 5 times this week.</p>
                  </div>
                  <div className="p-3.5 rounded-xl border border-white/40 bg-white/30">
                    <p className="text-xs font-bold text-slate-900">Sleep quality improved by 12%.</p>
                  </div>
                  <div className="p-3.5 rounded-xl border border-white/40 bg-white/30">
                    <p className="text-xs font-bold text-slate-900">Average hydration baseline remained stable.</p>
                  </div>
                </div>
              </div>

            </div>

          </div>
        )}
      </div>

      {/* QUICK LOG MODAL */}
      {activeQuickLog && (
        <div className="fixed inset-0 z-50 bg-[#050B18]/70 backdrop-blur-md flex items-center justify-center p-6">
          <div className="w-full max-w-sm rounded-3xl border border-white/50 p-6 bg-white shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
                Log {activeQuickLog}
              </h4>
              <button onClick={() => {
                setActiveQuickLog(null)
                setLogVal1('')
                setLogVal2('')
              }}>
                <X className="w-5 h-5 text-slate-500 hover:text-black" />
              </button>
            </div>

            <div className="space-y-4">
              {activeQuickLog === 'water' && (
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Amount (Liters)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="e.g. 0.5"
                    value={logVal1}
                    onChange={(e) => setLogVal1(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-[var(--brand-green)]"
                  />
                </div>
              )}
              {activeQuickLog === 'weight' && (
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="e.g. 68.5"
                    value={logVal1}
                    onChange={(e) => setLogVal1(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-[var(--brand-green)]"
                  />
                </div>
              )}
              {activeQuickLog === 'sleep' && (
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Sleep Hours</label>
                  <input
                    type="number"
                    step="0.5"
                    placeholder="e.g. 8"
                    value={logVal1}
                    onChange={(e) => setLogVal1(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-[var(--brand-green)]"
                  />
                </div>
              )}
              {activeQuickLog === 'mood' && (
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Stress rating (1 - 10)</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    placeholder="Stress rating (1 to 10)"
                    value={logVal1}
                    onChange={(e) => setLogVal1(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-[var(--brand-green)]"
                  />
                </div>
              )}
              {activeQuickLog === 'period' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Start Date</label>
                    <input
                      type="date"
                      value={logVal1}
                      onChange={(e) => setLogVal1(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-[var(--brand-green)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Cycle Length (Days)</label>
                    <input
                      type="number"
                      placeholder="28"
                      value={logVal2}
                      onChange={(e) => setLogVal2(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-[var(--brand-green)]"
                    />
                  </div>
                </div>
              )}
              {activeQuickLog === 'child' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Child Height (cm)</label>
                    <input
                      type="number"
                      placeholder="e.g. 96"
                      value={logVal1}
                      onChange={(e) => setLogVal1(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-[var(--brand-green)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Child Weight (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      placeholder="e.g. 14.2"
                      value={logVal2}
                      onChange={(e) => setLogVal2(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-[var(--brand-green)]"
                    />
                  </div>
                </div>
              )}
            </div>

            <button 
              onClick={handleQuickLogSubmit}
              disabled={submittingLog}
              className="w-full mt-6 py-3.5 rounded-xl text-xs font-bold text-white transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 text-center flex items-center justify-center gap-1.5"
              style={{ background: 'var(--grad-primary)' }}
            >
              {submittingLog ? (
                <Loader2 className="w-4 h-4 animate-spin text-white" />
              ) : (
                'Save Entry'
              )}
            </button>
          </div>
        </div>
      )}

      {/* BOX BREATHING TIMEOUT SCREEN */}
      {showBreathingModal && (
        <div className="fixed inset-0 z-50 bg-[#050B18]/90 backdrop-blur-xl flex flex-col items-center justify-center p-6">
          <div className="relative max-w-sm w-full text-center flex flex-col items-center">
            <button 
              onClick={() => {
                setBreathingActive(false)
                setShowBreathingModal(false)
              }}
              className="absolute top-0 right-0 p-2 rounded-full border border-white/20 text-white/70 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <span className="text-xs uppercase tracking-widest text-purple-600 font-bold mb-8">Guided Breathing</span>
            
            <div 
              className={`w-48 h-48 rounded-full border-4 flex items-center justify-center mb-10 transition-all duration-[4000ms] ${
                breathingState === 'inhale' ? 'scale-110 border-[var(--purple)] bg-purple-50 shadow-[0_0_35px_var(--purple)]' :
                breathingState === 'hold-in' ? 'scale-115 border-[var(--cyan)] bg-sky-50 shadow-[0_0_35px_var(--cyan)]' :
                breathingState === 'exhale' ? 'scale-95 border-[var(--rose)] bg-rose-50 shadow-[0_0_35px_var(--rose)]' :
                'scale-90 border-white/60'
              }`}
            >
              <div className="text-center">
                <span className="text-xs font-black uppercase tracking-wider text-white block">
                  {breathingState === 'idle' ? 'Ready' : breathingState}
                </span>
                {breathingActive && (
                  <span className="text-2xl font-black text-white mt-1 block">{breathingSeconds}</span>
                )}
              </div>
            </div>

            <p className="text-xs text-white/60 max-w-xs mb-8">
              A simple 4-7-8 breathing sequence to calm stress center.
            </p>

            <button
              onClick={() => setBreathingActive(!breathingActive)}
              className="px-8 py-3.5 rounded-full text-xs font-bold text-[#050B18] transition-all bg-white"
            >
              {breathingActive ? 'Pause Sequence' : 'Start Sequence'}
            </button>
          </div>
        </div>
      )}

    </div>
  )
}
