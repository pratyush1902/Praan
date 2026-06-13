'use client'

import { useState, useEffect } from 'react'
import {
  Target,
  Zap,
  Flame,
  Check,
  Loader2,
  Plus,
  TrendingUp,
  Moon,
  Droplet
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/hooks/useUser'

export default function UserGoalsPage() {
  const supabase = createClient()
  const { user, profile, loading: userLoading } = useUser()

  const [loading, setLoading] = useState(true)
  const [goals, setGoals] = useState<string[]>([])
  const [newGoal, setNewGoal] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Habit Streaks state
  const [streaks, setStreaks] = useState([
    { id: 'steps', title: 'Walking Habit', icon: Flame, color: 'var(--rose)', days: [true, true, true, true, true, false, false], current: 5, target: 7 },
    { id: 'water', title: 'Hydration Habit', icon: Droplet, color: 'var(--cyan)', days: [true, true, true, false, false, false, false], current: 3, target: 7 },
    { id: 'sleep', title: 'Sleep Habit', icon: Moon, color: 'var(--purple)', days: [true, true, true, true, true, true, false], current: 6, target: 7 }
  ])

  useEffect(() => {
    if (profile) {
      setGoals(profile.health_goals || [])
      setLoading(false)
    }
  }, [profile])

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newGoal.trim() || !user) return
    setSubmitting(true)

    const updatedGoals = [...goals, newGoal.trim()]
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ health_goals: updatedGoals })
        .eq('id', user.id)

      if (error) throw error
      setGoals(updatedGoals)
      setNewGoal('')
    } catch (err) {
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  const handleRemoveGoal = async (indexToRemove: number) => {
    if (!user) return
    const updatedGoals = goals.filter((_, idx) => idx !== indexToRemove)
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ health_goals: updatedGoals })
        .eq('id', user.id)

      if (error) throw error
      setGoals(updatedGoals)
    } catch (err) {
      console.error(err)
    }
  }

  const handleToggleDay = (streakId: string, dayIdx: number) => {
    setStreaks(prev => prev.map(st => {
      if (st.id === streakId) {
        const nextDays = [...st.days]
        nextDays[dayIdx] = !nextDays[dayIdx]
        const currentStreak = nextDays.filter(Boolean).length
        return {
          ...st,
          days: nextDays,
          current: currentStreak
        }
      }
      return st
    }))
  }

  if (userLoading || loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--cyan)]" />
      </div>
    )
  }

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-black text-slate-900">Goals & Habit Streaks</h1>
        <p className="text-xs text-slate-500 mt-1">Consistency breeds results. Tap days to log your habits.</p>
      </div>

      {/* STREAKS SECTION */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-sky-700 flex items-center gap-2">
          <Flame className="w-4 h-4" />
          Active Streaks
        </h3>

        <div className="space-y-4">
          {streaks.map((streak) => {
            const Icon = streak.icon
            return (
              <div
                key={streak.id}
                className="p-5 rounded-2xl border border-white/60 bg-white/45 backdrop-blur shadow-sm space-y-4"
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-5 h-5" style={{ color: streak.color }} />
                    <span className="text-xs font-bold text-slate-900">{streak.title}</span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-500">
                    {streak.current} / {streak.target} days completed
                  </span>
                </div>

                <div className="grid grid-cols-7 gap-2">
                  {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, idx) => {
                    const isDone = streak.days[idx]
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleToggleDay(streak.id, idx)}
                        className={`py-2 rounded-lg border text-[10px] font-bold transition-all text-center flex flex-col items-center justify-center gap-1 ${
                          isDone
                            ? 'border-transparent text-white'
                            : 'border-slate-200 text-slate-500 hover:border-slate-400'
                        }`}
                        style={{
                          background: isDone ? streak.color : 'rgba(255,255,255,0.3)'
                        }}
                      >
                        <span>{day}</span>
                        {isDone && <Check className="w-3 h-3 text-white" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* TARGET GOALS LIST */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-sky-700 flex items-center gap-2">
          <Target className="w-4 h-4" />
          Health Goals
        </h3>

        <div className="space-y-3">
          {goals.map((goal, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl border border-white/60 bg-white/45 backdrop-blur shadow-sm flex justify-between items-center"
            >
              <span className="text-xs font-semibold text-slate-900">{goal}</span>
              <button
                onClick={() => handleRemoveGoal(idx)}
                className="text-xs text-slate-500 hover:text-rose-600 font-bold transition-colors"
              >
                Remove
              </button>
            </div>
          ))}

          {goals.length === 0 && (
            <p className="text-xs text-slate-500 text-center py-6">No goals defined yet.</p>
          )}

          <form onSubmit={handleAddGoal} className="flex gap-2">
            <input
              type="text"
              placeholder="Add a new custom target..."
              value={newGoal}
              onChange={(e) => setNewGoal(e.target.value)}
              className="flex-1 bg-white/50 border border-slate-200 rounded-xl px-4 py-2 text-xs text-slate-900 focus:outline-none focus:border-sky-500 placeholder:text-slate-400"
              required
            />
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white transition-all hover:opacity-90"
              style={{ background: 'var(--grad-primary)' }}
            >
              {submitting ? 'Adding...' : 'Add'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
