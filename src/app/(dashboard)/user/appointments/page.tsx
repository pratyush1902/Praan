'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'

export default function AppointmentsLegacyRedirect() {
  const router = useRouter()
  
  useEffect(() => {
    router.replace('/user/track')
  }, [router])

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh]">
      <Loader2 className="w-8 h-8 animate-spin text-[var(--cyan)]" />
    </div>
  )
}
