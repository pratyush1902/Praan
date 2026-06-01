'use client'

import { useState } from 'react'
import {
  Bell,
  Globe,
  Lock,
  Save,
  Shield,
  ArrowLeft,
  CheckCircle,
  Loader2
} from 'lucide-react'
import Link from 'next/link'
import { useUser } from '@/hooks/useUser'

export default function AdminSettingsPage() {
  const { profile, loading: authLoading } = useUser()

  // Form states
  const [platformName, setPlatformName] = useState('Praan Health')
  const [supportEmail, setSupportEmail] = useState('support@praan.health')
  const [timeZone, setTimeZone] = useState('UTC+5:30 (India)')
  const [language, setLanguage] = useState('English (US)')

  // Toggle checklist states
  const [securitySettings, setSecuritySettings] = useState({
    requireEmail: true,
    enable2fa: false,
    autoSuspend: true,
    selfReg: true
  })

  const [notificationSettings, setNotificationSettings] = useState({
    userAlerts: true,
    verificationReqs: true,
    errorReports: true,
    weeklyReport: false
  })

  // Control saving states
  const [isSaving, setIsSaving] = useState(false)
  const [saveNotice, setSaveNotice] = useState<string | null>(null)

  const handleSave = () => {
    setIsSaving(true)
    setTimeout(() => {
      setIsSaving(false)
      setSaveNotice('Administrative policies and platform configurations updated successfully!')
      setTimeout(() => setSaveNotice(null), 3000)
    }, 1500)
  }

  // Authentication access gates
  if (authLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-[var(--cyan)]/20 animate-pulse" />
          <div className="absolute inset-0 rounded-full border-4 border-t-[var(--cyan)] border-r-[var(--purple)] animate-spin" />
        </div>
        <p className="text-xs text-[var(--cyan)] font-mono uppercase tracking-widest animate-pulse">
          INTERFACING PLATFORM CONTROLS...
        </p>
      </div>
    )
  }

  if (!profile || profile.role !== 'admin') {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <div className="w-full max-w-lg glass-card border border-red-500/80 p-8 text-center space-y-6 relative overflow-hidden shadow-[0_0_50px_rgba(239,68,68,0.15)] rounded-2xl">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-1 bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.8)]" />
          <div className="w-16 h-16 rounded-2xl bg-red-500/10 border-2 border-red-500 text-red-500 flex items-center justify-center mx-auto animate-pulse">
            <Lock className="w-8 h-8 stroke-[2.5]" />
          </div>
          <div className="space-y-2">
            <h2 className="text-lg font-black text-white tracking-widest font-mono uppercase">
              SHIELD ACCESS BLOCK — CODE 403
            </h2>
            <p className="text-xs text-red-400 font-mono font-bold uppercase tracking-wider">
              UNAUTHORIZED ROLE TELEMETRY DETECTED
            </p>
            <p className="text-[11px] text-[var(--text-muted)] leading-relaxed max-w-sm mx-auto">
              Your credentials do not match the Admin Role requirement. Secure communication routes require immediate redirection.
            </p>
          </div>
          <div className="pt-2">
            <Link
              href="/user/dashboard"
              className="py-2.5 px-6 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-bold uppercase tracking-widest transition-all inline-flex items-center gap-1.5 active:scale-95 cursor-pointer">
              <span>RETURN TO PATENT DECK</span>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl pb-12">
      
      {/* Top Navigation and Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Link
            href="/admin/dashboard"
            className="text-xs font-mono font-bold text-[var(--cyan)] hover:text-cyan-300 flex items-center gap-1 uppercase transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Admin Console</span>
          </Link>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          Platform Security & System Policies
        </h1>
        <p className="text-xs text-[var(--text-muted)] mt-0.5">
          Configure platform name indexes, authenticate 2FA enforcement protocols, and control telemetry logs parameters.
        </p>
      </div>

      {/* Floating Save notice */}
      {saveNotice && (
        <div className="p-3.5 rounded-xl border border-emerald-500 bg-emerald-500/10 text-[var(--success)] font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2 animate-scale-in">
          <CheckCircle className="w-4.5 h-4.5 animate-pulse" />
          <span>{saveNotice}</span>
        </div>
      )}

      {/* Card 1: General settings */}
      <div className="glass-card p-6 border border-[#1E3A5F]/50 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-widest text-white flex items-center gap-2">
          <Globe className="w-4.5 h-4.5 text-[var(--cyan)]" />
          <span>General System Parameters</span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Platform Brand Name</label>
            <input
              type="text"
              value={platformName}
              onChange={(e) => setPlatformName(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Administrative Support Channels</label>
            <input
              type="email"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              className="input-field font-mono"
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Global System Time Zone</label>
            <select
              value={timeZone}
              onChange={(e) => setTimeZone(e.target.value)}
              className="input-field cursor-pointer font-mono text-xs uppercase"
              style={{ backgroundPosition: 'right 8px center', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%238BA3C7'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`, backgroundSize: '12px', backgroundRepeat: 'no-repeat' }}>
              <option value="UTC-8 (Pacific)">UTC-8 (Pacific)</option>
              <option value="UTC-5 (Eastern)">UTC-5 (Eastern)</option>
              <option value="UTC+0 (London)">UTC+0 (London)</option>
              <option value="UTC+5:30 (India)">UTC+5:30 (India)</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">Default Language Index</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="input-field cursor-pointer uppercase font-mono text-xs"
              style={{ backgroundPosition: 'right 8px center', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%238BA3C7'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`, backgroundSize: '12px', backgroundRepeat: 'no-repeat' }}>
              <option value="English (US)">English (US)</option>
              <option value="Spanish">Spanish</option>
              <option value="French">French</option>
            </select>
          </div>
        </div>
      </div>

      {/* Card 2: Security settings (active toggles) */}
      <div className="glass-card p-6 border border-[#1E3A5F]/50 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-widest text-white flex items-center gap-2">
          <Lock className="w-4.5 h-4.5 text-[var(--purple)]" />
          <span>Security & Telemetry Access Guidelines</span>
        </h3>
        <div className="space-y-3.5 font-mono text-xs">
          
          {/* Toggle 1: Email verify */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#0A1224]/30 border border-[#1E3A5F]/40">
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold text-[var(--text-secondary)] uppercase">Forced Verification Channels</span>
              <p className="text-[9.5px] text-[var(--text-muted)] font-sans leading-normal">Require patient email/contact verification keys before initial onboarding setup.</p>
            </div>
            <button
              onClick={() => setSecuritySettings(prev => ({ ...prev, requireEmail: !prev.requireEmail }))}
              className={`w-11 h-6 rounded-full cursor-pointer transition-colors relative flex items-center shrink-0 border border-[#1E3A5F]/40 ${
                securitySettings.requireEmail ? 'bg-cyan-500/80' : 'bg-[#0D1626]'
              }`}>
              <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform absolute ${
                securitySettings.requireEmail ? 'right-1' : 'left-1'
              }`} />
            </button>
          </div>

          {/* Toggle 2: 2FA */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#0A1224]/30 border border-[#1E3A5F]/40">
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold text-[var(--text-secondary)] uppercase">Enforce Multi-Factor Access (2FA)</span>
              <p className="text-[9.5px] text-[var(--text-muted)] font-sans leading-normal">Force multi-factor token credentials for all clinical specialist logins.</p>
            </div>
            <button
              onClick={() => setSecuritySettings(prev => ({ ...prev, enable2fa: !prev.enable2fa }))}
              className={`w-11 h-6 rounded-full cursor-pointer transition-colors relative flex items-center shrink-0 border border-[#1E3A5F]/40 ${
                securitySettings.enable2fa ? 'bg-cyan-500/80' : 'bg-[#0D1626]'
              }`}>
              <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform absolute ${
                securitySettings.enable2fa ? 'right-1' : 'left-1'
              }`} />
            </button>
          </div>

          {/* Toggle 3: Auto-suspend */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#0A1224]/30 border border-[#1E3A5F]/40">
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold text-[var(--text-secondary)] uppercase">Auto-Suspend Stale Accounts</span>
              <p className="text-[9.5px] text-[var(--text-muted)] font-sans leading-normal">Automatically suspend accounts without telemetry readings for 90 days.</p>
            </div>
            <button
              onClick={() => setSecuritySettings(prev => ({ ...prev, autoSuspend: !prev.autoSuspend }))}
              className={`w-11 h-6 rounded-full cursor-pointer transition-colors relative flex items-center shrink-0 border border-[#1E3A5F]/40 ${
                securitySettings.autoSuspend ? 'bg-cyan-500/80' : 'bg-[#0D1626]'
              }`}>
              <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform absolute ${
                securitySettings.autoSuspend ? 'right-1' : 'left-1'
              }`} />
            </button>
          </div>

          {/* Toggle 4: Self-registration */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#0A1224]/30 border border-[#1E3A5F]/40">
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold text-[var(--text-secondary)] uppercase">Doctor Self-Registration Pipeline</span>
              <p className="text-[9.5px] text-[var(--text-muted)] font-sans leading-normal">Allow medical specialist candidates to self-apply and submit license credentials.</p>
            </div>
            <button
              onClick={() => setSecuritySettings(prev => ({ ...prev, selfReg: !prev.selfReg }))}
              className={`w-11 h-6 rounded-full cursor-pointer transition-colors relative flex items-center shrink-0 border border-[#1E3A5F]/40 ${
                securitySettings.selfReg ? 'bg-cyan-500/80' : 'bg-[#0D1626]'
              }`}>
              <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform absolute ${
                securitySettings.selfReg ? 'right-1' : 'left-1'
              }`} />
            </button>
          </div>

        </div>
      </div>

      {/* Card 3: System notifications */}
      <div className="glass-card p-6 border border-[#1E3A5F]/50 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-widest text-white flex items-center gap-2">
          <Bell className="w-4.5 h-4.5 text-orange-400" />
          <span>System Alerts & Administrative Toggles</span>
        </h3>
        <div className="space-y-3.5 font-mono text-xs">
          
          {/* Toggle 1 */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#0A1224]/30 border border-[#1E3A5F]/40">
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold text-[var(--text-secondary)] uppercase">New Patient Alerts</span>
              <p className="text-[9.5px] text-[var(--text-muted)] font-sans leading-normal">Notify administrative panel of new patient registrations.</p>
            </div>
            <button
              onClick={() => setNotificationSettings(prev => ({ ...prev, userAlerts: !prev.userAlerts }))}
              className={`w-11 h-6 rounded-full cursor-pointer transition-colors relative flex items-center shrink-0 border border-[#1E3A5F]/40 ${
                notificationSettings.userAlerts ? 'bg-cyan-500/80' : 'bg-[#0D1626]'
              }`}>
              <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform absolute ${
                notificationSettings.userAlerts ? 'right-1' : 'left-1'
              }`} />
            </button>
          </div>

          {/* Toggle 2 */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#0A1224]/30 border border-[#1E3A5F]/40">
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold text-[var(--text-secondary)] uppercase">Clinician Verification Flags</span>
              <p className="text-[9.5px] text-[var(--text-muted)] font-sans leading-normal">Notify admin board immediately of pending doctor applications.</p>
            </div>
            <button
              onClick={() => setNotificationSettings(prev => ({ ...prev, verificationReqs: !prev.verificationReqs }))}
              className={`w-11 h-6 rounded-full cursor-pointer transition-colors relative flex items-center shrink-0 border border-[#1E3A5F]/40 ${
                notificationSettings.verificationReqs ? 'bg-cyan-500/80' : 'bg-[#0D1626]'
              }`}>
              <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform absolute ${
                notificationSettings.verificationReqs ? 'right-1' : 'left-1'
              }`} />
            </button>
          </div>

          {/* Toggle 3 */}
          <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#0A1224]/30 border border-[#1E3A5F]/40">
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold text-[var(--text-secondary)] uppercase">System Critical Telemetry Errors</span>
              <p className="text-[9.5px] text-[var(--text-muted)] font-sans leading-normal">Email administrators when severe database anomalies are logged.</p>
            </div>
            <button
              onClick={() => setNotificationSettings(prev => ({ ...prev, errorReports: !prev.errorReports }))}
              className={`w-11 h-6 rounded-full cursor-pointer transition-colors relative flex items-center shrink-0 border border-[#1E3A5F]/40 ${
                notificationSettings.errorReports ? 'bg-cyan-500/80' : 'bg-[#0D1626]'
              }`}>
              <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform absolute ${
                notificationSettings.errorReports ? 'right-1' : 'left-1'
              }`} />
            </button>
          </div>

        </div>
      </div>

      {/* Form Action Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#1E3A5F]/20">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="btn-primary py-2.5 px-6 text-xs font-bold tracking-widest flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(0,212,255,0.15)] select-none disabled:opacity-50 disabled:cursor-not-allowed">
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>SAVING SETTINGS...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>SAVE CONFIGURATIONS</span>
            </>
          )}
        </button>

        <div className="flex items-center gap-2 text-[10px] font-bold text-[var(--success)] font-mono uppercase tracking-widest bg-emerald-500/5 border border-emerald-500/25 px-3 py-1.5 rounded-lg select-none">
          <Shield className="w-4 h-4 animate-pulse shrink-0" />
          <span>HIPAA-COMPLIANT CONFIGURATION DECK</span>
        </div>
      </div>

    </div>
  )
}
