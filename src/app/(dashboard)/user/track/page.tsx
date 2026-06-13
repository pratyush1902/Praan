'use client'

import { useState, useEffect } from 'react'
import {
  Activity,
  Droplet,
  Moon,
  Scale,
  Heart,
  Smile,
  Plus,
  Loader2,
  ChevronRight,
  Sparkles,
  Zap,
  Check
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/hooks/useUser'

export default function UserTrackPage() {
  const supabase = createClient()
  const { user, profile, loading: userLoading } = useUser()
  const cat = profile?.health_category || 'lifestyle'

  const [submitting, setSubmitting] = useState(false)
  const [activeLog, setActiveLog] = useState<string | null>(null)
  
  // Input fields
  const [val1, setVal1] = useState('')
  const [val2, setVal2] = useState('')
  const [feedback, setFeedback] = useState('')

  // Logging categories
  const loggers = [
    { id: 'steps', title: 'Steps Count', desc: 'Log your daily step counts.', icon: Activity, color: 'var(--success)', placeholder: 'e.g. 8000 steps' },
    { id: 'sleep', title: 'Sleep Duration', desc: 'Track your rest hours.', icon: Moon, color: 'var(--purple)', placeholder: 'e.g. 7.5 hours' },
    { id: 'water', title: 'Water Intake', desc: 'Keep up with hydration.', icon: Droplet, color: 'var(--cyan)', placeholder: 'e.g. 0.5 Liters' },
    { id: 'weight', title: 'Body Weight', desc: 'Log your weight metrics.', icon: Scale, color: 'var(--success)', placeholder: 'e.g. 70.5 kg' },
    { id: 'vitals', title: 'BP & Glucose', desc: 'Biomarkers check.', icon: Zap, color: 'var(--rose)', placeholder1: 'Systolic (mmHg)', placeholder2: 'Diastolic (mmHg)' },
    { id: 'mood', title: 'Mental Mood', desc: 'Record daily stress rating.', icon: Smile, color: 'var(--purple)', placeholder: 'Stress rating (1 - 10)' }
  ]

  // Add specific loggers based on category focus
  if (cat === 'female') {
    loggers.push({ id: 'period', title: 'Period Cycle', desc: 'Log menstrual start.', icon: Heart, color: 'var(--rose)', placeholder1: 'Start date (YYYY-MM-DD)', placeholder2: 'Cycle Length (Days)' })
  } else if (cat === 'child') {
    loggers.push({ id: 'child', title: 'Child growth', desc: 'Log height & weight.', icon: Smile, color: 'var(--cyan)', placeholder1: 'Height (cm)', placeholder2: 'Weight (kg)' })
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    setSubmitting(true)
    setFeedback('')

    try {
      if (activeLog === 'steps') {
        const stepsVal = parseInt(val1)
        if (isNaN(stepsVal)) throw new Error('Please enter a valid steps number')
        await supabase.from('lifestyle_logs').insert({
          user_id: user.id,
          steps: stepsVal
        })
      } 
      else if (activeLog === 'sleep') {
        const sleepVal = parseFloat(val1)
        if (isNaN(sleepVal)) throw new Error('Please enter valid sleep hours')
        await supabase.from('health_metrics').insert({
          patient_id: user.id,
          metric_type: 'sleep_hours',
          value: sleepVal,
          unit: 'hrs'
        })
      } 
      else if (activeLog === 'water') {
        const waterVal = parseFloat(val1)
        if (isNaN(waterVal)) throw new Error('Please enter water volume')
        await supabase.from('health_metrics').insert({
          patient_id: user.id,
          metric_type: 'water_intake',
          value: waterVal,
          unit: 'L'
        })
      } 
      else if (activeLog === 'weight') {
        const wtVal = parseFloat(val1)
        if (isNaN(wtVal)) throw new Error('Please enter weight')
        await supabase.from('profiles').update({ weight: wtVal }).eq('id', user.id)
        await supabase.from('lifestyle_logs').insert({ user_id: user.id, weight: wtVal })
      } 
      else if (activeLog === 'vitals') {
        const sys = parseInt(val1)
        const dia = parseInt(val2)
        const sugar = parseFloat(val2) // Use placeholder fields
        await supabase.from('lifestyle_logs').insert({
          user_id: user.id,
          systolic: isNaN(sys) ? null : sys,
          diastolic: isNaN(dia) ? null : dia,
          blood_sugar: isNaN(sugar) ? null : sugar
        })
      } 
      else if (activeLog === 'mood') {
        const stress = parseInt(val1)
        if (isNaN(stress) || stress < 1 || stress > 10) throw new Error('Rating must be between 1 and 10')
        await supabase.from('health_metrics').insert({
          patient_id: user.id,
          metric_type: 'stress_rating',
          value: stress,
          unit: '1-10'
        })
      } 
      else if (activeLog === 'period') {
        const start = val1 || new Date().toISOString().split('T')[0]
        const cycle = parseInt(val2) || 28
        await supabase.from('menstrual_cycles').insert({
          patient_id: user.id,
          start_date: start,
          cycle_length: cycle
        })
      } 
      else if (activeLog === 'child') {
        const ch = parseFloat(val1)
        const cw = parseFloat(val2)
        const { data: childData } = await supabase
          .from('child_profiles')
          .select('id')
          .eq('parent_id', user.id)
          .limit(1)
          .single()

        if (childData && ch && cw) {
          await supabase.from('child_growth_logs').insert({
            child_id: childData.id,
            height: ch,
            weight: cw
          })
        } else {
          throw new Error('No child profile configured')
        }
      }

      setFeedback('Entry saved successfully!')
      setVal1('')
      setVal2('')
      setTimeout(() => {
        setActiveLog(null)
        setFeedback('')
      }, 1000)
    } catch (err: any) {
      setFeedback(err.message || 'Error saving log')
    } finally {
      setSubmitting(false)
    }
  }

  if (userLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--cyan)]" />
      </div>
    )
  }

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-black text-slate-900">Log Metrics</h1>
        <p className="text-xs text-slate-500 mt-1">Check-in daily to improve your overall Health Score.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {loggers.map((logger) => {
          const Icon = logger.icon
          const isSelected = activeLog === logger.id

          return (
            <div
              key={logger.id}
              onClick={() => {
                if (!isSelected) {
                  setActiveLog(logger.id)
                  setVal1('')
                  setVal2('')
                  setFeedback('')
                }
              }}
              className="rounded-2xl p-5 border cursor-pointer select-none transition-all flex flex-col justify-between min-h-36 relative overflow-hidden shadow-sm"
              style={{
                background: isSelected ? 'rgba(118, 185, 0, 0.06)' : 'rgba(255, 255, 255, 0.45)',
                borderColor: isSelected ? 'var(--brand-green)' : 'rgba(255, 255, 255, 0.6)',
                backdropFilter: 'blur(20px)'
              }}
            >
              <div className="flex justify-between items-start">
                <div 
                  className="p-2.5 rounded-xl flex items-center justify-center bg-white/40 border border-white/50"
                  style={{ color: logger.color }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                {!isSelected && <Plus className="w-4 h-4 text-slate-500" />}
              </div>

              {!isSelected ? (
                <div className="mt-4">
                  <h4 className="text-sm font-bold text-slate-900">{logger.title}</h4>
                  <p className="text-[11px] text-slate-500 mt-1">{logger.desc}</p>
                </div>
              ) : (
                <form onSubmit={handleSave} onClick={(e) => e.stopPropagation()} className="mt-4 space-y-3">
                  {logger.id === 'vitals' || logger.id === 'period' || logger.id === 'child' ? (
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type={logger.id === 'period' ? 'date' : 'number'}
                        step="any"
                        placeholder={logger.placeholder1 || 'Value 1'}
                        value={val1}
                        onChange={(e) => setVal1(e.target.value)}
                        className="w-full bg-white/50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                        required
                      />
                      <input
                        type="number"
                        step="any"
                        placeholder={logger.placeholder2 || 'Value 2'}
                        value={val2}
                        onChange={(e) => setVal2(e.target.value)}
                        className="w-full bg-white/50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  ) : (
                    <input
                      type="number"
                      step="any"
                      placeholder={logger.placeholder || 'Enter value'}
                      value={val1}
                      onChange={(e) => setVal1(e.target.value)}
                      className="w-full bg-white/50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                      required
                    />
                  )}

                  <div className="flex items-center justify-between gap-2">
                    {feedback ? (
                      <span className="text-[10px] font-bold text-emerald-600">{feedback}</span>
                    ) : (
                      <span />
                    )}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveLog(null)}
                        className="px-2.5 py-1 rounded bg-slate-100 text-[10px] font-bold text-slate-500 hover:text-black"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="px-3 py-1 rounded text-[10px] font-bold text-white"
                        style={{ background: 'var(--grad-primary)' }}
                      >
                        {submitting ? 'Saving...' : 'Save'}
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
