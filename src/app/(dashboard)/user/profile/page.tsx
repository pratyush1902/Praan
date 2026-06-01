import type { Metadata } from 'next'
import { Camera, Mail, MapPin, Phone, Save, User } from 'lucide-react'

export const metadata: Metadata = { title: 'My Profile' }

export default function UserProfilePage() {
  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>My Profile</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Manage your personal information and preferences</p>
      </div>

      {/* Avatar section */}
      <div className="glass-card p-6 flex items-center gap-6">
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-bold"
            style={{ background: 'var(--cyan-glow)', color: 'var(--cyan)', border: '2px solid rgba(0,212,255,0.3)' }}>
            JD
          </div>
          <button className="absolute -bottom-2 -right-2 w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'var(--bg-surface-3)', border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
            <Camera className="w-3.5 h-3.5" />
          </button>
        </div>
        <div>
          <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>John Doe</h2>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Patient · Member since Jan 2026</p>
          <span className="badge badge-cyan mt-2">Active</span>
        </div>
      </div>

      {/* Form */}
      <div className="glass-card p-6 space-y-5">
        <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>Personal Information</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
              <input defaultValue="John Doe" className="input-field pl-9" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
              <input defaultValue="john.doe@example.com" className="input-field pl-9" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Phone</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
              <input defaultValue="+1 (555) 123-4567" className="input-field pl-9" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Date of Birth</label>
            <input type="date" defaultValue="1990-06-15" className="input-field" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Address</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
              <input defaultValue="123 Health Ave, San Francisco, CA 94102" className="input-field pl-9" />
            </div>
          </div>
        </div>
        <button id="save-profile-btn" className="btn-primary px-6 py-2.5 text-sm flex items-center gap-2">
          <span><Save className="w-4 h-4 inline mr-1" style={{ position: 'relative', zIndex: 1 }} />Save Changes</span>
        </button>
      </div>
    </div>
  )
}
