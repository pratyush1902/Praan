import { TrendingDown, TrendingUp, Minus } from 'lucide-react'
import * as LucideIcons from 'lucide-react'
import { StatsCardData } from '@/lib/types'

const colorMap = {
  cyan: { text: 'var(--cyan)', bg: 'var(--cyan-glow)', border: 'rgba(0,212,255,0.2)' },
  purple: { text: 'var(--purple)', bg: 'var(--purple-glow)', border: 'rgba(108,99,255,0.2)' },
  success: { text: 'var(--success)', bg: 'var(--success-glow)', border: 'rgba(0,229,160,0.2)' },
  warning: { text: 'var(--warning)', bg: 'var(--warning-glow)', border: 'rgba(255,179,71,0.2)' },
  danger: { text: 'var(--danger)', bg: 'var(--danger-glow)', border: 'rgba(255,77,109,0.2)' },
}

export default function StatsCard({ title, value, change, changeType, icon, color }: StatsCardData) {
  const colors = colorMap[color]
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Icon = (LucideIcons as any)[icon] as React.ElementType

  return (
    <div className="stat-card">
      <div className="flex items-start justify-between mb-4">
        <div className="w-11 h-11 rounded-xl flex items-center justify-center"
          style={{ background: colors.bg, border: `1px solid ${colors.border}` }}>
          {Icon && <Icon className="w-5 h-5" style={{ color: colors.text }} />}
        </div>
        {change && (
          <div className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full"
            style={{
              background: changeType === 'positive' ? 'var(--success-glow)' :
                          changeType === 'negative' ? 'var(--danger-glow)' : 'var(--bg-surface-2)',
              color: changeType === 'positive' ? 'var(--success)' :
                     changeType === 'negative' ? 'var(--danger)' : 'var(--text-muted)',
            }}>
            {changeType === 'positive' ? <TrendingUp className="w-3 h-3" /> :
             changeType === 'negative' ? <TrendingDown className="w-3 h-3" /> :
             <Minus className="w-3 h-3" />}
            {change}
          </div>
        )}
      </div>

      <p className="text-2xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
        {value}
      </p>
      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
        {title}
      </p>
    </div>
  )
}
