'use client'

import { useState, useEffect } from 'react'
import { Camera, Mail, Phone, Save, User, Loader2, LogOut } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/hooks/useUser'
import { useAuth } from '@/hooks/useAuth'

export default function UserProfilePage() {
  const supabase = createClient()
  const { user, profile, loading: userLoading } = useUser()
  const { signOut } = useAuth()

  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState('')
  const [height, setHeight] = useState('')
  const [weight, setWeight] = useState('')
  
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '')
      setPhone(profile.phone || '')
      setAge(profile.age ? String(profile.age) : '')
      setGender(profile.gender || 'Prefer not to say')
      setHeight(profile.height ? String(profile.height) : '')
      setWeight(profile.weight ? String(profile.weight) : '')
    }
  }, [profile])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    setSaving(true)
    setMsg('')

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: fullName,
          phone: phone || null,
          age: age ? parseInt(age) : null,
          gender: gender || null,
          height: height ? parseFloat(height) : null,
          weight: weight ? parseFloat(weight) : null
        })
        .eq('id', user.id)

      if (error) throw error
      setMsg('Profile updated successfully!')
    } catch (err: any) {
      setMsg(err.message || 'Error saving changes')
    } finally {
      setSaving(false)
    }
  }

  if (userLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--cyan)]" />
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto pb-12">
      <div>
        <h1 className="text-2xl font-black text-slate-900">My Profile</h1>
        <p className="text-xs text-slate-500 mt-1">Manage your parameters and account details.</p>
      </div>

      {/* Avatar section */}
      <div className="rounded-2xl p-6 border border-white/60 bg-white/45 backdrop-blur shadow-sm flex items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold"
              style={{ background: 'var(--brand-green-glow)', color: 'var(--brand-green)', border: '1px solid rgba(118,185,0,0.3)' }}>
              {fullName ? fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : 'U'}
            </div>
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">{fullName || 'Wellness Member'}</h2>
            <p className="text-xs text-slate-500 mt-0.5">{profile?.health_category ? `${profile.health_category} focus` : 'General'}</p>
          </div>
        </div>

        <button
          onClick={signOut}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:text-black border border-slate-200 hover:border-slate-400 transition-all bg-white/50"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Form */}
      <form onSubmit={handleSave} className="rounded-2xl p-6 border border-white/60 bg-white/45 backdrop-blur shadow-sm space-y-5">
        <h3 className="text-xs uppercase tracking-wider font-bold text-emerald-600">Personal Parameters</h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full pl-9 bg-white/50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-emerald-500" 
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Phone</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-9 bg-white/50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-emerald-500" 
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Age</label>
            <input 
              type="number"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="w-full bg-white/50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-emerald-500" 
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Gender</label>
            <select 
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full bg-white/50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-emerald-500" 
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Non-binary">Non-binary</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Height (cm)</label>
            <input 
              type="number"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              className="w-full bg-white/50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-emerald-500" 
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Weight (kg)</label>
            <input 
              type="number"
              step="0.1"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="w-full bg-white/50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-emerald-500" 
            />
          </div>
        </div>

        <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-200">
          {msg && (
            <span className="text-xs font-bold text-emerald-600">{msg}</span>
          )}
          <button 
            type="submit" 
            disabled={saving}
            className="px-6 py-2.5 rounded-xl text-xs font-bold text-white transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 text-center flex items-center gap-1.5 ml-auto"
            style={{ background: 'var(--grad-primary)' }}
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin text-white" />
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}



