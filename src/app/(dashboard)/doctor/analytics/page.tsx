import type { Metadata } from 'next'
import { TrendingUp } from 'lucide-react'

export const metadata: Metadata = { title: 'Analytics' }

const monthlyData = [
  { month: 'Jan', patients: 45, revenue: 8200 },
  { month: 'Feb', patients: 52, revenue: 9400 },
  { month: 'Mar', patients: 49, revenue: 8900 },
  { month: 'Apr', patients: 61, revenue: 11000 },
  { month: 'May', patients: 58, revenue: 10600 },
  { month: 'Jun', patients: 67, revenue: 12100 },
]

const maxPatients = Math.max(...monthlyData.map((d) => d.patients))

const conditionDist = [
  { label: 'Hypertension', count: 84, pct: 29 },
  { label: 'Diabetes', count: 62, pct: 22 },
  { label: 'Cardiovascular', count: 48, pct: 17 },
  { label: 'Respiratory', count: 41, pct: 14 },
  { label: 'Other', count: 49, pct: 18 },
]

export default function DoctorAnalyticsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Analytics</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Your practice performance overview</p>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'This Month Patients', value: 67, change: '+15.5%', positive: true },
          { label: 'Satisfaction Rate', value: '4.9/5', change: '+0.2', positive: true },
          { label: 'Avg Wait Time', value: '8 min', change: '-3 min', positive: true },
          { label: 'Cancellation Rate', value: '4.2%', change: '-1.1%', positive: true },
        ].map((kpi) => (
          <div key={kpi.label} className="glass-card p-4 text-center">
            <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{kpi.value}</p>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{kpi.label}</p>
            <div className="flex items-center justify-center gap-1 mt-2 text-xs font-medium"
              style={{ color: kpi.positive ? 'var(--success)' : 'var(--danger)' }}>
              <TrendingUp className="w-3 h-3" />
              {kpi.change}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly bar chart */}
        <div className="lg:col-span-2 glass-card p-6">
          <h3 className="font-semibold mb-6" style={{ color: 'var(--text-primary)' }}>Monthly Patients</h3>
          <div className="flex items-end gap-3 h-40">
            {monthlyData.map((d) => (
              <div key={d.month} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-xs font-bold" style={{ color: 'var(--cyan)' }}>{d.patients}</span>
                <div className="w-full rounded-t-lg transition-all"
                  style={{
                    height: `${(d.patients / maxPatients) * 100}%`,
                    background: d.month === 'Jun' ? 'var(--grad-primary)' : 'var(--cyan-glow)',
                    border: '1px solid rgba(0,212,255,0.3)',
                  }} />
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{d.month}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Condition distribution */}
        <div className="glass-card p-6">
          <h3 className="font-semibold mb-5" style={{ color: 'var(--text-primary)' }}>Condition Distribution</h3>
          <div className="space-y-3">
            {conditionDist.map((c, i) => {
              const colors = ['var(--cyan)', 'var(--purple)', 'var(--success)', 'var(--warning)', 'var(--text-muted)']
              return (
                <div key={c.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span style={{ color: 'var(--text-secondary)' }}>{c.label}</span>
                    <span style={{ color: colors[i] }}>{c.pct}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${c.pct}%`, background: colors[i] }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
