'use client'

import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export function useAuth() {
  const supabase = createClient()
  const router = useRouter()

  async function signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { error: error.message }

    const user = data?.user
    if (user) {
      const { data: profile, error: profileErr } = await supabase
        .from('profiles')
        .select('role, onboarding_completed')
        .eq('id', user.id)
        .single()
      
      if (profileErr) {
        console.warn('Profile fetch warning (expected for un-onboarded signups):', profileErr.message)
      }

      const role = profile?.role ?? 'user'
      const onboardingCompleted = profile?.onboarding_completed ?? false

      if (role === 'user' && !onboardingCompleted) {
        router.push('/onboarding')
      } else {
        router.push(`/${role}/dashboard`)
      }
      router.refresh()
    }
    return { error: null }
  }

  async function signInWithGoogle() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/api/auth/callback`,
      },
    })
    if (error) return { error: error.message }
    return { error: null }
  }

  async function signUp(email: string, password: string, fullName: string) {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: `${window.location.origin}/api/auth/callback`,
      },
    })
    if (error) return { error: error.message }
    return { error: null }
  }

  async function signOut() {
    try {
      // Trigger Supabase sign out without letting it block the redirect if it hangs
      supabase.auth.signOut().catch((err) => {
        console.error('Supabase signOut error:', err)
      })
    } catch (err) {
      console.error('Error in signOut wrapper:', err)
    }
    
    // Clear all local storage and cookies manually to force log out
    if (typeof window !== 'undefined') {
      try {
        localStorage.clear()
        sessionStorage.clear()
        document.cookie.split(";").forEach((c) => {
          document.cookie = c
            .replace(/^ +/, "")
            .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/")
        })
      } catch (e) {
        console.error('Error clearing storage/cookies:', e)
      }
      window.location.href = '/login'
    }
  }

  async function resetPassword(email: string) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/update-password`,
    })
    if (error) return { error: error.message }
    return { error: null }
  }

  return { signIn, signInWithGoogle, signUp, signOut, resetPassword }
}
