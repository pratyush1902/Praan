'use client'

export const dynamic = 'force-dynamic'

import { useState } from 'react'
import Link from 'next/link'
import { Mail, AlertCircle, Loader2, CheckCircle, ArrowLeft } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const { error } = await resetPassword(email)
    if (error) setError(error)
    else setSuccess(true)
    setLoading(false)
  }

  if (success) {
    return (
      <div className="glass-card p-8 text-center animate-fade-in">
        <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
          style={{ background: 'var(--success-glow)' }}>
          <CheckCircle className="w-8 h-8" style={{ color: 'var(--success)' }} />
        </div>
        <h2 className="text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>
          Reset link sent!
        </h2>
        <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
          Check your inbox at <strong style={{ color: 'var(--cyan)' }}>{email}</strong> for the password reset link.
        </p>
        <Link href="/login" className="btn-ghost px-6 py-2.5 inline-flex items-center gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back to Sign In
        </Link>
      </div>
    )
  }

  return (
    <div className="glass-card p-8 animate-fade-in-up">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
          Forgot password?
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Enter your email and we&apos;ll send you a reset link
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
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

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg text-sm"
            style={{ background: 'var(--danger-glow)', color: 'var(--danger)', border: '1px solid rgba(255,77,109,0.2)' }}>
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <button
          type="submit"
          id="forgot-submit"
          disabled={loading}
          className="btn-primary w-full py-3 flex items-center justify-center gap-2">
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" style={{ position: 'relative', zIndex: 1 }} />
              <span>Sending...</span>
            </>
          ) : (
            <span>Send Reset Link</span>
          )}
        </button>
      </form>

      <div className="divider" />

      <Link href="/login" className="flex items-center justify-center gap-2 text-sm transition-colors hover:text-[#00D4FF]"
        style={{ color: 'var(--text-muted)' }}>
        <ArrowLeft className="w-4 h-4" />
        Back to Sign In
      </Link>
    </div>
  )
}
