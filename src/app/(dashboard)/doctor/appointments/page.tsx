import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Appointment Schedule' }

const hours = ['8 AM', '9 AM', '10 AM', '11 AM', '12 PM', '1 PM', '2 PM', '3 PM', '4 PM', '5 PM']
const days = ['Mon Jun 2', 'Tue Jun 3', 'Wed Jun 4', 'Thu Jun 5', 'Fri Jun 6']

const appointments: Record<string, { patient: string; type: string; color: string }> = {
  'Mon Jun 2-9 AM':  { patient: 'Alice Thompson', type: 'Follow-up', color: 'var(--cyan)' },
  'Mon Jun 2-11 AM': { patient: 'Robert Kim', type: 'Consult', color: 'var(--purple)' },
  'Mon Jun 2-2 PM':  { patient: 'Sara Wilson', type: 'Check-up', color: 'var(--success)' },
  'Tue Jun 3-10 AM': { patient: 'David Lee', type: 'Critical', color: 'var(--danger)' },
  'Tue Jun 3-2 PM':  { patient: 'James Brown', type: 'Follow-up', color: 'var(--cyan)' },
  'Wed Jun 4-9 AM':  { patient: 'Maria Garcia', type: 'Consult', color: 'var(--purple)' },
  'Wed Jun 4-1 PM':  { patient: 'Olivia Davis', type: 'Check-up', color: 'var(--success)' },
  'Thu Jun 5-10 AM': { patient: 'Ethan Martin', type: 'New Patient', color: 'var(--warning)' },
  'Thu Jun 5-3 PM':  { patient: 'Lisa Chen', type: 'Follow-up', color: 'var(--cyan)' },
  'Fri Jun 6-9 AM':  { patient: 'Mark Johnson', type: 'Consult', color: 'var(--purple)' },
  'Fri Jun 6-11 AM': { patient: 'Amy Williams', type: 'Check-up', color: 'var(--success)' },
}

export default function DoctorAppointmentsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Appointment Schedule</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Week of June 2 – 6, 2026</p>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3">
        {[
          { label: 'Follow-up', color: 'var(--cyan)' },
          { label: 'Consultation', color: 'var(--purple)' },
          { label: 'Check-up', color: 'var(--success)' },
          { label: 'Critical', color: 'var(--danger)' },
          { label: 'New Patient', color: 'var(--warning)' },
        ].map((l) => (
          <div key={l.label} className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
            <div className="w-2.5 h-2.5 rounded-sm" style={{ background: l.color }} />
            {l.label}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="glass-card overflow-auto">
        <div className="min-w-[700px]">
          {/* Header */}
          <div className="grid" style={{ gridTemplateColumns: '80px repeat(5, 1fr)', borderBottom: '1px solid var(--border)' }}>
            <div className="p-3" />
            {days.map((d) => (
              <div key={d} className="p-3 text-center text-sm font-semibold" style={{ color: 'var(--text-secondary)', borderLeft: '1px solid var(--border)' }}>
                {d}
              </div>
            ))}
          </div>

          {/* Time slots */}
          {hours.map((hour) => (
            <div key={hour} className="grid" style={{ gridTemplateColumns: '80px repeat(5, 1fr)', borderBottom: '1px solid rgba(30,58,95,0.4)' }}>
              <div className="p-2 text-xs font-mono flex items-start justify-end pr-3 pt-2.5"
                style={{ color: 'var(--text-muted)' }}>
                {hour}
              </div>
              {days.map((day) => {
                const key = `${day}-${hour}`
                const apt = appointments[key]
                return (
                  <div key={day} className="p-1.5 min-h-[52px]"
                    style={{ borderLeft: '1px solid var(--border)' }}>
                    {apt && (
                      <div className="h-full rounded-lg p-2 cursor-pointer transition-all hover:opacity-80"
                        style={{
                          background: `${apt.color}18`,
                          border: `1px solid ${apt.color}44`,
                        }}>
                        <p className="text-xs font-semibold truncate" style={{ color: apt.color }}>{apt.patient}</p>
                        <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{apt.type}</p>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
