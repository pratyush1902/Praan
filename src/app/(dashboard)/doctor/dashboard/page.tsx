import type { Metadata } from 'next'
import StatsCard from '@/components/dashboard/StatsCard'
import { ArrowRight, Calendar, CheckCircle, Clock, User } from 'lucide-react'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Doctor Dashboard' }

const stats = [
  { title: 'Total Patients', value: 284, change: '+12 this month', changeType: 'positive' as const, icon: 'Users', color: 'cyan' as const },
  { title: "Today's Appointments", value: 8, change: '3 remaining', changeType: 'neutral' as const, icon: 'Calendar', color: 'purple' as const },
  { title: 'Completed Today', value: 5, change: '62% done', changeType: 'positive' as const, icon: 'CheckCircle', color: 'success' as const },
  { title: 'Avg. Consult Time', value: '18 min', change: '-2 min', changeType: 'positive' as const, icon: 'Clock', color: 'warning' as const },
]

const todaySchedule = [
  { time: '9:00 AM', patient: 'Alice Thompson', reason: 'Annual Checkup', status: 'completed', duration: '20 min' },
  { time: '10:00 AM', patient: 'Robert Kim', reason: 'Follow-up', status: 'completed', duration: '15 min' },
  { time: '11:00 AM', patient: 'Maria Garcia', reason: 'Blood Pressure Review', status: 'completed', duration: '18 min' },
  { time: '12:00 PM', patient: 'David Lee', reason: 'New Patient Consult', status: 'completed', duration: '30 min' },
  { time: '1:00 PM', patient: 'Sara Wilson', reason: 'Lab Results Review', status: 'completed', duration: '20 min' },
  { time: '2:30 PM', patient: 'James Brown', reason: 'Prescription Renewal', status: 'in-progress', duration: '15 min' },
  { time: '3:30 PM', patient: 'Olivia Davis', reason: 'Follow-up', status: 'upcoming', duration: '20 min' },
  { time: '4:30 PM', patient: 'Ethan Martinez', reason: 'New Patient Consult', status: 'upcoming', duration: '30 min' },
]

const statusConfig: Record<string, { class: string; label: string }> = {
  'completed': { class: 'badge badge-success', label: 'Completed' },
  'in-progress': { class: 'badge badge-cyan', label: 'In Progress' },
  'upcoming': { class: 'badge badge-warning', label: 'Upcoming' },
}

export default function DoctorDashboard() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Good morning, Doctor 👨‍⚕️</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>You have 3 more appointments scheduled today</p>
        </div>
        <Link href="/doctor/appointments" id="view-schedule-btn"
          className="btn-primary px-4 py-2.5 text-sm flex items-center gap-2">
          <span>Full Schedule</span>
          <ArrowRight className="w-4 h-4" style={{ position: 'relative', zIndex: 1 }} />
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <div key={s.title} className={`animate-fade-in-up delay-${(i + 1) * 100}`}>
            <StatsCard {...s} />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule */}
        <div className="lg:col-span-2 glass-card p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Today&apos;s Schedule</h3>
            <span className="badge badge-cyan">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
            </span>
          </div>
          <div className="space-y-2">
            {todaySchedule.map((apt, i) => (
              <div key={i} className="flex items-center gap-4 p-3 rounded-xl transition-all hover:translate-x-1"
                style={{ background: 'var(--bg-surface-2)', border: '1px solid var(--border)' }}>
                <div className="text-xs font-mono font-semibold w-16 shrink-0" style={{ color: 'var(--cyan)' }}>
                  {apt.time}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
                    <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{apt.patient}</p>
                  </div>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{apt.reason}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs hidden md:block" style={{ color: 'var(--text-muted)' }}>
                    <Clock className="w-3 h-3 inline mr-0.5" />{apt.duration}
                  </span>
                  <span className={statusConfig[apt.status].class}>{statusConfig[apt.status].label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Stats Panel */}
        <div className="space-y-4">
          {/* Patient Summary */}
          <div className="glass-card p-5">
            <h3 className="font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>Patient Overview</h3>
            <div className="space-y-3">
              {[
                { label: 'New this month', value: 12, color: 'var(--cyan)' },
                { label: 'Follow-ups due', value: 8, color: 'var(--warning)' },
                { label: 'Critical cases', value: 2, color: 'var(--danger)' },
                { label: 'Discharged', value: 45, color: 'var(--success)' },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <span className="text-sm" style={{ color: 'var(--text-muted)' }}>{item.label}</span>
                  <span className="font-bold text-sm" style={{ color: item.color }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Completion */}
          <div className="glass-card p-5">
            <h3 className="font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>Today&apos;s Progress</h3>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm" style={{ color: 'var(--text-muted)' }}>Appointments</span>
              <span className="text-sm font-bold" style={{ color: 'var(--success)' }}>5/8</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: '62.5%' }} />
            </div>
            <div className="flex items-center gap-2 mt-4 text-xs" style={{ color: 'var(--success)' }}>
              <CheckCircle className="w-4 h-4" />
              On track — great pace today!
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
