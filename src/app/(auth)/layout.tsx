import { Activity } from 'lucide-react'
import Link from 'next/link'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid-bg relative flex items-center justify-center p-4">
      {/* Glow orbs */}
      <div className="glow-orb glow-orb-cyan w-[500px] h-[500px] -top-32 -left-32 opacity-50" />
      <div className="glow-orb glow-orb-purple w-[400px] h-[400px] -bottom-20 -right-20 opacity-40" />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110"
              style={{ background: 'var(--grad-primary)' }}>
              <Activity className="w-5 h-5 text-[#050B18]" />
            </div>
            <span className="font-bold text-2xl tracking-tight" style={{ color: 'var(--text-primary)' }}>
              Praan
            </span>
          </Link>
          <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
            Your intelligent health companion
          </p>
        </div>

        {children}
      </div>
    </div>
  )
}
