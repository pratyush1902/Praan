import type { Metadata } from 'next'
import { Download, FileText, Search, Upload } from 'lucide-react'
import { formatDate } from '@/lib/utils/helpers'

export const metadata: Metadata = { title: 'Medical Records' }

const records = [
  { id: 1, title: 'Annual Physical Exam', doctor: 'Dr. James Park', date: '2026-05-20', type: 'Examination', size: '2.4 MB' },
  { id: 2, title: 'Blood Panel Results', doctor: 'Dr. Sarah Mitchell', date: '2026-05-10', type: 'Lab Report', size: '1.1 MB' },
  { id: 3, title: 'Chest X-Ray', doctor: 'Dr. Michael Chen', date: '2026-04-15', type: 'Imaging', size: '8.7 MB' },
  { id: 4, title: 'Cardiology Consultation Notes', doctor: 'Dr. Sarah Mitchell', date: '2026-03-28', type: 'Consultation', size: '0.8 MB' },
  { id: 5, title: 'Prescription — Lisinopril', doctor: 'Dr. James Park', date: '2026-03-10', type: 'Prescription', size: '0.2 MB' },
]

const typeColors: Record<string, string> = {
  'Examination': 'badge-cyan',
  'Lab Report': 'badge-purple',
  'Imaging': 'badge-warning',
  'Consultation': 'badge-success',
  'Prescription': 'badge-danger',
}

export default function MedicalRecordsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Medical Records</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Your complete health history, securely stored</p>
        </div>
        <button id="upload-record-btn" className="btn-primary px-4 py-2.5 text-sm flex items-center gap-2">
          <span><Upload className="w-4 h-4 inline mr-1" style={{ position: 'relative', zIndex: 1 }} />Upload Record</span>
        </button>
      </div>

      {/* Search */}
      <div className="glass-card p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
          <input placeholder="Search records..." className="input-field pl-9 py-2" />
        </div>
      </div>

      {/* Records */}
      <div className="space-y-3">
        {records.map((r, i) => (
          <div key={r.id} className={`glass-card p-5 flex items-center justify-between group animate-fade-in-up delay-${(i % 3 + 1) * 100}`}>
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: 'var(--purple-glow)', border: '1px solid rgba(108,99,255,0.2)' }}>
                <FileText className="w-5 h-5" style={{ color: 'var(--purple)' }} />
              </div>
              <div>
                <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{r.title}</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {r.doctor} · {formatDate(r.date)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className={`badge ${typeColors[r.type]}`}>{r.type}</span>
              <span className="text-xs hidden md:block" style={{ color: 'var(--text-muted)' }}>{r.size}</span>
              <button
                id={`download-record-${r.id}`}
                className="w-8 h-8 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                style={{ background: 'var(--cyan-glow)', color: 'var(--cyan)' }}>
                <Download className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
