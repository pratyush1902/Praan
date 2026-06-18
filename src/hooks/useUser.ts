'use client'

import { createClient } from '@/lib/supabase/client'
import { Profile } from '@/lib/types'
import { useEffect, useState } from 'react'
import { User } from '@supabase/supabase-js'

export function useUser() {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    let isMounted = true

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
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
                console.error("Error fetching profile:", error)
              }
              setProfile(data || null)
            }
          } catch (e) {
            console.error("Unexpected error fetching profile:", e)
          } finally {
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

    return () => {
      isMounted = false
      subscription.unsubscribe()
    }
  }, [])

  return { user, profile, loading }
}
