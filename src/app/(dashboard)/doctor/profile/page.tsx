import type { Metadata } from 'next'
import { Award, Camera, Save, Stethoscope } from 'lucide-react'

export const metadata: Metadata = { title: 'Doctor Profile' }

export default function DoctorProfilePage() {
  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Doctor Profile</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Your professional profile and credentials</p>
      </div>

      {/* Profile header */}
      <div className="glass-card p-6 flex items-center gap-6">
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-bold"
            style={{ background: 'var(--purple-glow)', color: 'var(--purple)', border: '2px solid rgba(108,99,255,0.3)' }}>
            SM
          </div>
          <button className="absolute -bottom-2 -right-2 w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'var(--bg-surface-3)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
            <Camera className="w-3.5 h-3.5" />
          </button>
        </div>
        <div>
          <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>Dr. Sarah Mitchell</h2>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Cardiologist · 12 years experience</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="badge badge-purple">Verified</span>
            <span className="badge badge-success">Active</span>
          </div>
        </div>
      </div>

      {/* Professional info */}
      <div className="glass-card p-6 space-y-5">
        <h3 className="font-semibold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <Stethoscope className="w-4 h-4" style={{ color: 'var(--purple)' }} />
          Professional Information
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Full Name</label>
            <input defaultValue="Dr. Sarah Mitchell" className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Specialty</label>
            <input defaultValue="Cardiology" className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>License Number</label>
            <div className="flex items-center gap-2">
              <input defaultValue="MD-CA-2014-58723" className="input-field" />
              <span className="badge badge-success shrink-0">
                <Award className="w-3 h-3 inline mr-1" />Verified
              </span>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Years of Experience</label>
            <input type="number" defaultValue={12} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Consultation Fee (USD)</label>
            <input type="number" defaultValue={150} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Email</label>
            <input defaultValue="sarah.mitchell@praan.health" className="input-field" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Professional Bio</label>
            <textarea rows={4} defaultValue="Board-certified cardiologist with 12 years of experience in interventional cardiology and heart failure management. Dedicated to providing evidence-based care." className="input-field resize-none" />
          </div>
        </div>
        <button id="save-doctor-profile-btn" className="btn-primary px-6 py-2.5 text-sm flex items-center gap-2">
          <span><Save className="w-4 h-4 inline mr-1" style={{ position: 'relative', zIndex: 1 }} />Save Changes</span>
        </button>
      </div>
    </div>
  )
}
