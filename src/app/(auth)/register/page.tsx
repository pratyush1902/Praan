'use client'

export const dynamic = 'force-dynamic'

import { useState } from 'react'
import Link from 'next/link'
import { Eye, EyeOff, Lock, Mail, User, AlertCircle, Loader2, CheckCircle } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'

export default function RegisterPage() {
  const { signUp, signInWithGoogle } = useAuth()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      setLoading(false)
      return
    }

    const { error } = await signUp(email, password, fullName)
    if (error) {
      setError(error)
    } else {
      setSuccess(true)
    }
    setLoading(false)
  }

  async function handleGoogleLogin() {
    setError(null)
    setGoogleLoading(true)
    const { error } = await signInWithGoogle()
    if (error) {
      setError(error)
      setGoogleLoading(false)
    }
  }

  if (success) {
    return (
      <div className="glass-card p-8 text-center animate-fade-in">
        <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
          style={{ background: 'var(--success-glow)' }}>
          <CheckCircle className="w-8 h-8" style={{ color: 'var(--success)' }} />
        </div>
        <h2 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
          Check your email!
        </h2>
        <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
          We&apos;ve sent a confirmation link to <strong style={{ color: 'var(--cyan)' }}>{email}</strong>.
          Please verify your account to get started. After verifying, you will be guided through our onboarding system.
        </p>
        <Link href="/login" className="btn-primary px-6 py-2.5 inline-flex items-center gap-2">
          <span>Back to Sign In</span>
        </Link>
      </div>
    )
  }

  return (
    <div className="glass-card p-8 animate-fade-in-up">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
          Create your account
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Join thousands of patients on Praan
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Full Name */}
        <div>
          <label htmlFor="fullName" className="block text-sm font-medium mb-1.5"
            style={{ color: 'var(--text-secondary)' }}>
            Full name
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
              style={{ color: 'var(--text-muted)' }} />
            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="John Doe"
              required
              className="input-field pl-10"
            />
          </div>
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium mb-1.5"
            style={{ color: 'var(--text-secondary)' }}>
            Email address
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
              style={{ color: 'var(--text-muted)' }} />
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="input-field pl-10"
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium mb-1.5"
            style={{ color: 'var(--text-secondary)' }}>
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
              style={{ color: 'var(--text-muted)' }} />
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min. 8 characters"
              required
              className="input-field pl-10 pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors hover:text-[#00D4FF]"
              style={{ color: 'var(--text-muted)' }}>
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {password && (
            <div className="mt-1.5 flex items-center gap-1.5">
              {['length', 'upper', 'number'].map((check) => {
                const passed =
                  check === 'length' ? password.length >= 8 :
                  check === 'upper' ? /[A-Z]/.test(password) :
                  /[0-9]/.test(password)
                return (
                  <div key={check} className="flex-1 h-1 rounded-full transition-colors"
                    style={{ background: passed ? 'var(--success)' : 'var(--bg-surface-3)' }} />
                )
              })}
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg text-sm"
            style={{ background: 'var(--danger-glow)', color: 'var(--danger)', border: '1px solid rgba(255,77,109,0.2)' }}>
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        {/* Terms */}
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          By creating an account, you agree to our{' '}
          <span className="underline cursor-pointer" style={{ color: 'var(--cyan)' }}>Terms of Service</span>
          {' '}and{' '}
          <span className="underline cursor-pointer" style={{ color: 'var(--cyan)' }}>Privacy Policy</span>.
        </p>

        {/* Submit */}
        <button
          type="submit"
          id="register-submit"
          disabled={loading || googleLoading}
          className="btn-primary w-full py-3 flex items-center justify-center gap-2">
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" style={{ position: 'relative', zIndex: 1 }} />
              <span>Creating account...</span>
            </>
          ) : (
            <span>Create Account</span>
          )}
        </button>
      </form>

      {/* Google OAuth Option */}
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[#1E3A5F]/40" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-[#050B18] px-3 text-[var(--text-muted)] text-[10px] tracking-wider font-semibold">
            Or continue with
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={loading || googleLoading}
        className="w-full py-3 px-4 rounded-xl border border-[#1E3A5F] bg-[#0A1224]/60 hover:bg-[#111E35]/80 hover:border-[#00D4FF]/40 text-[var(--text-primary)] font-medium transition-all duration-300 flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-50 cursor-pointer shadow-sm hover:shadow-[0_0_15px_rgba(0,212,255,0.1)]">
        {googleLoading ? (
          <Loader2 className="w-4 h-4 animate-spin text-[var(--cyan)]" />
        ) : (
          <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
        )}
        <span>Continue with Google</span>
      </button>

      <p className="text-center text-sm mt-6" style={{ color: 'var(--text-muted)' }}>
        Already have an account?{' '}
        <Link href="/login" className="font-semibold transition-colors hover:text-[#00D4FF]"
          style={{ color: 'var(--cyan)' }}>
          Sign in
        </Link>
      </p>
    </div>
  )
}
