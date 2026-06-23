'use client'

import { createClient } from '@/lib/supabase/client'
import { Profile } from '@/lib/types'
import { useEffect, useState, useMemo } from 'react'
import { User } from '@supabase/supabase-js'

export function useUser() {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  // Memoize the client so we don't recreate it on every render or effect run
  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    let isMounted = true

    // Failsafe timeout to prevent infinite loading screens
    const failsafe = setTimeout(() => {
      if (isMounted && loading) {
        console.warn("useUser took too long to resolve, forcing loading to false")
        setLoading(false)
      }
    }, 6000)

    async function checkUser() {
      try {
        const { data: { user: currentUser }, error: authErr } = await supabase.auth.getUser()
        if (!isMounted) return

        if (authErr || !currentUser) {
          setUser(null)
          setProfile(null)
          setLoading(false)
          return
        }

        setUser(currentUser)

        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', currentUser.id)
          .single()
        
        if (isMounted) {
          if (error) {
            console.error("Error fetching profile:", error)
          }
          setProfile(data || null)
          setLoading(false)
        }
      } catch (e) {
        console.error("Unexpected error checking user:", e)
        if (isMounted) {
          setLoading(false)
        }
      }
    }

    checkUser()

    let subscription: any = null
    try {
      const { data } = supabase.auth.onAuthStateChange(
        async (event, session) => {
          const currentUser = session?.user ?? null
          if (!isMounted) return

          setUser(currentUser)
          if (currentUser) {
            try {
              const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', currentUser.id)
                .single()
              if (isMounted) {
                if (error) {
                  console.error("Error fetching profile in onAuthStateChange:", error)
                }
                setProfile(data || null)
                setLoading(false)
              }
            } catch (e) {
              console.error("Unexpected error fetching profile in onAuthStateChange:", e)
              if (isMounted) {
                setLoading(false)
              }
            }
          } else {
            if (isMounted) {
              setProfile(null)
              setLoading(false)
            }
          }
        }
      )
      subscription = data.subscription
    } catch (err) {
      console.error("Failed to subscribe to auth state change:", err)
    }

    return () => {
      isMounted = false
      clearTimeout(failsafe)
      if (subscription) {
        subscription.unsubscribe()
      }
    }
  }, [supabase])

  return { user, profile, loading }
}
