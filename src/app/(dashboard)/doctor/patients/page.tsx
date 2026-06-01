import type { Metadata } from 'next'
import { AlertCircle, Filter, Search, User } from 'lucide-react'

export const metadata: Metadata = { title: 'My Patients' }

const patients = [
  { id: 1, name: 'Alice Thompson', age: 45, condition: 'Hypertension', lastVisit: 'May 28, 2026', status: 'stable', risk: 'low' },
  { id: 2, name: 'Robert Kim', age: 62, condition: 'Type 2 Diabetes', lastVisit: 'May 25, 2026', status: 'monitoring', risk: 'medium' },
  { id: 3, name: 'Maria Garcia', age: 38, condition: 'Asthma', lastVisit: 'May 20, 2026', status: 'stable', risk: 'low' },
  { id: 4, name: 'David Lee', age: 71, condition: 'Atrial Fibrillation', lastVisit: 'May 18, 2026', status: 'critical', risk: 'high' },
  { id: 5, name: 'Sara Wilson', age: 29, condition: 'Anemia', lastVisit: 'May 15, 2026', status: 'improving', risk: 'low' },
  { id: 6, name: 'James Brown', age: 55, condition: 'COPD', lastVisit: 'May 12, 2026', status: 'monitoring', risk: 'medium' },
]

const riskConfig: Record<string, { class: string; label: string }> = {
  low: { class: 'badge badge-success', label: 'Low Risk' },
  medium: { class: 'badge badge-warning', label: 'Medium Risk' },
  high: { class: 'badge badge-danger', label: 'High Risk' },
}

const statusConfig: Record<string, string> = {
  stable: 'badge badge-success',
  improving: 'badge badge-cyan',
  monitoring: 'badge badge-warning',
  critical: 'badge badge-danger',
}

export default function DoctorPatientsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>My Patients</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Managing 284 active patients</p>
        </div>
      </div>

      {/* Alert */}
      <div className="flex items-center gap-3 p-4 rounded-xl"
        style={{ background: 'var(--danger-glow)', border: '1px solid rgba(255,77,109,0.2)' }}>
        <AlertCircle className="w-5 h-5 shrink-0" style={{ color: 'var(--danger)' }} />
        <div>
          <p className="text-sm font-medium" style={{ color: 'var(--danger)' }}>1 critical patient requires immediate attention</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>David Lee — Atrial Fibrillation — Last updated 2 hours ago</p>
        </div>
      </div>

      {/* Search + filter */}
      <div className="glass-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
          <input placeholder="Search patients..." className="input-field pl-9 py-2" />
        </div>
        <button className="btn-ghost py-2 px-4 flex items-center gap-2 text-sm">
          <Filter className="w-4 h-4" /> Filter by Risk
        </button>
      </div>

      {/* Patients table */}
      <div className="glass-card overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Age</th>
              <th>Primary Condition</th>
              <th>Last Visit</th>
              <th>Status</th>
              <th>Risk Level</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((p) => (
              <tr key={p.id}>
                <td>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold"
                      style={{ background: 'var(--cyan-glow)', color: 'var(--cyan)' }}>
                      {p.name.split(' ').map((n) => n[0]).join('')}
                    </div>
                    <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{p.name}</span>
                  </div>
                </td>
                <td>{p.age}</td>
                <td>{p.condition}</td>
                <td>{p.lastVisit}</td>
                <td><span className={statusConfig[p.status]}>{p.status}</span></td>
                <td><span className={riskConfig[p.risk].class}>{riskConfig[p.risk].label}</span></td>
                <td>
                  <div className="flex gap-2">
                    <button className="text-xs font-medium transition-colors hover:text-[#00D4FF]"
                      style={{ color: 'var(--cyan)' }}>View</button>
                    <button className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Notes</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
