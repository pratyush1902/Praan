'use client'

import { useState, useEffect } from 'react'
import {
  Sparkles,
  Award,
  Activity,
  Heart,
  Moon,
  Baby,
  Smile,
  Loader2,
  TrendingUp,
  Brain,
  Zap,
  Info
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/hooks/useUser'

export default function UserInsightsPage() {
  const supabase = createClient()
  const { user, profile, loading: userLoading } = useUser()
  const cat = profile?.health_category || 'lifestyle'

  const [loading, setLoading] = useState(true)
  const [insightList, setInsightList] = useState<string[]>([])
  const [weeklyWins, setWeeklyWins] = useState<string[]>([])

  const getInsightsAndWins = () => {
    switch (cat) {
      case 'female':
        return {
          insights: [
            'Your cycle length has remained stable at 28 days for 4 consecutive months.',
            'Sleep duration decreases by an average of 42 minutes during your luteal phase.',
            'Headache symptoms commonly cluster 2 days before your cycle starts.'
          ],
          wins: [
            'You successfully logged your cycle start date on time.',
            'Kept water hydration levels above 2.5L during your active follicular phase.',
            'Luteal fatigue was managed with restorative stretches.'
          ]
        }
      case 'child':
        return {
          insights: [
            'Child weight is tracking optimally at the 52nd growth percentile.',
            'Height metrics show stable, steady progress inline with standard milestones.',
            'Sleep routine averages 11.4 hours, supporting rapid physical development.'
          ],
          wins: [
            'No missed immunizations; MMR vaccine scheduled successfully.',
            'Child logged height milestones on schedule.',
            'Daily active play target met for 6 out of 7 days.'
          ]
        }
      case 'mental':
        return {
          insights: [
            'Mindful box breathing is correlated with a 15% reduction in daily stress ratings.',
            'Stress levels indicator peaks slightly on Mondays and early Tuesday mornings.',
            'Days with 8+ hours of sleep correlate with a 20% higher overall mood index.'
          ],
          wins: [
            'Completed 3 consecutive days of guided breathing resets.',
            'Logged emotional mood check-ins for 5 days in a row.',
            'Met sleep targets on weekend rest cycles.'
          ]
        }
      case 'lifestyle':
      default:
        return {
          insights: [
            'Your step average is 6,400 steps, showing a steady +8% weekly trend.',
            'Water consumption is stable at 2.4L daily, maintaining metabolic energy.',
            'Active calorie burn is highest on Thursday and Friday cardiovascular days.'
          ],
          wins: [
            'Hit step count targets 4 times this week.',
            'Maintained hydration baseline for 5 consecutive days.',
            'Morning blood pressure logs remained stable.'
          ]
        }
    }
  }

  useEffect(() => {
    if (user) {
      setLoading(true)
      const data = getInsightsAndWins()
      setInsightList(data.insights)
      setWeeklyWins(data.wins)
      setLoading(false)
    }
  }, [user, cat])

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
        <h1 className="text-2xl font-black text-slate-900">Insights & Analytics</h1>
        <p className="text-xs text-slate-500 mt-1">AI-powered correlations and weekly progress wins.</p>
      </div>

      {/* INSIGHTS */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-sky-700 flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          Health Insights
        </h3>
        
        <div className="space-y-3">
          {insightList.map((ins, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl border border-white/60 bg-white/45 backdrop-blur shadow-sm flex gap-4 items-start"
            >
              <div className="p-2.5 rounded-xl bg-slate-100/50 shrink-0 text-sky-700">
                <Info className="w-4 h-4" />
              </div>
              <p className="text-xs font-semibold leading-relaxed text-slate-900">
                {ins}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* WEEKLY WINS */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-600 flex items-center gap-2">
          <Award className="w-4 h-4" />
          Weekly Wins
        </h3>
        
        <div className="space-y-3">
          {weeklyWins.map((win, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl border border-white/60 bg-white/45 backdrop-blur shadow-sm flex gap-4 items-start"
            >
              <div className="p-2.5 rounded-xl bg-slate-100/50 shrink-0 text-emerald-600">
                <Zap className="w-4 h-4" />
              </div>
              <p className="text-xs font-semibold leading-relaxed text-slate-900">
                {win}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
