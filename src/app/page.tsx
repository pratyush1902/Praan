import Link from 'next/link'
import {
  Activity,
  ArrowRight,
  Brain,
  Calendar,
  CheckCircle,
  Heart,
  Shield,
  Stethoscope,
  Users,
  Zap,
} from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen grid-bg relative overflow-hidden">
      {/* Glow orbs */}
      <div className="glow-orb glow-orb-cyan w-[600px] h-[600px] -top-32 -left-32 opacity-60" />
      <div className="glow-orb glow-orb-purple w-[500px] h-[500px] top-1/2 -right-64 opacity-50" />
      <div className="glow-orb glow-orb-cyan w-[400px] h-[400px] bottom-0 left-1/3 opacity-30" />

      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'var(--grad-primary)' }}>
            <Activity className="w-5 h-5 text-[#050B18]" />
          </div>
          <span className="font-bold text-xl tracking-tight" style={{ color: 'var(--text-primary)' }}>
            Praan
          </span>
        </div>
        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className="text-sm font-medium transition-colors hover:text-[#00D4FF]"
            style={{ color: 'var(--text-muted)' }}>Features</a>
          <a href="#roles" className="text-sm font-medium transition-colors hover:text-[#00D4FF]"
            style={{ color: 'var(--text-muted)' }}>For Providers</a>
          <a href="#security" className="text-sm font-medium transition-colors hover:text-[#00D4FF]"
            style={{ color: 'var(--text-muted)' }}>Security</a>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="btn-ghost text-sm px-4 py-2">
            Sign In
          </Link>
          <Link href="/register" className="btn-primary text-sm px-4 py-2">
            <span>Get Started</span>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 text-center px-6 pt-20 pb-32 max-w-5xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8 animate-fade-in"
          style={{
            background: 'var(--cyan-glow)',
            border: '1px solid rgba(0,212,255,0.25)',
          }}>
          <Zap className="w-3.5 h-3.5" style={{ color: 'var(--cyan)' }} />
          <span className="text-xs font-semibold" style={{ color: 'var(--cyan)' }}>
            AI-Powered Healthcare Platform
          </span>
        </div>

        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 animate-fade-in-up"
          style={{ color: 'var(--text-primary)', lineHeight: 1.1 }}>
          Healthcare,{' '}
          <span className="gradient-text">Reimagined</span>
          {' '}for the Future
        </h1>

        <p className="text-lg md:text-xl max-w-2xl mx-auto mb-10 animate-fade-in-up delay-100"
          style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
          Praan connects patients, doctors, and administrators in one intelligent ecosystem.
          Book appointments, manage records, and monitor wellness — all in one place.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up delay-200">
          <Link href="/register" className="btn-primary px-8 py-3.5 text-base flex items-center gap-2">
            <span>Start Your Journey</span>
            <ArrowRight className="w-4 h-4" style={{ position: 'relative', zIndex: 1 }} />
          </Link>
          <Link href="/login" className="btn-ghost px-8 py-3.5 text-base flex items-center gap-2">
            <Stethoscope className="w-4 h-4" />
            For Doctors
          </Link>
        </div>

        {/* Trust badges */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-12 animate-fade-in delay-300">
          {[
            { icon: Shield, text: 'HIPAA Compliant' },
            { icon: CheckCircle, text: '99.9% Uptime' },
            { icon: Users, text: '50K+ Patients' },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-2">
              <Icon className="w-4 h-4" style={{ color: 'var(--success)' }} />
              <span className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>{text}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative z-10 px-6 py-24 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            Everything you need,{' '}
            <span className="gradient-text">in one platform</span>
          </h2>
          <p className="text-lg max-w-xl mx-auto" style={{ color: 'var(--text-secondary)' }}>
            Designed for modern healthcare workflows with cutting-edge technology
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <div key={f.title} className={`glass-card p-6 animate-fade-in-up delay-${(i % 3 + 1) * 100}`}>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                style={{ background: f.bg }}>
                <f.icon className="w-6 h-6" style={{ color: f.color }} />
              </div>
              <h3 className="font-semibold text-lg mb-2" style={{ color: 'var(--text-primary)' }}>
                {f.title}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Roles */}
      <section id="roles" className="relative z-10 px-6 py-24 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            Built for <span className="gradient-text">every role</span>
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {roles.map((r) => (
            <div key={r.title} className="glass-card p-8 text-center group">
              <div className="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center mb-6 transition-all duration-300 group-hover:scale-110"
                style={{ background: r.bg }}>
                <r.icon className="w-8 h-8" style={{ color: r.color }} />
              </div>
              <h3 className="text-xl font-bold mb-3" style={{ color: 'var(--text-primary)' }}>{r.title}</h3>
              <p className="text-sm leading-relaxed mb-6" style={{ color: 'var(--text-muted)' }}>{r.desc}</p>
              <ul className="space-y-2 text-left">
                {r.perks.map((p) => (
                  <li key={p} className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                    <CheckCircle className="w-4 h-4 shrink-0" style={{ color: r.color }} />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section id="security" className="relative z-10 px-6 py-24 max-w-4xl mx-auto text-center">
        <div className="glass-card p-12">
          <Shield className="w-12 h-12 mx-auto mb-6" style={{ color: 'var(--cyan)' }} />
          <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            Your health data is <span className="gradient-text">always protected</span>
          </h2>
          <p className="text-lg mb-8 max-w-xl mx-auto" style={{ color: 'var(--text-secondary)' }}>
            End-to-end encryption, HIPAA compliance, and role-based access controls ensure your
            data stays private and secure.
          </p>
          <Link href="/register" className="btn-primary px-10 py-4 text-base inline-flex items-center gap-2">
            <span>Join Praan Today</span>
            <ArrowRight className="w-4 h-4" style={{ position: 'relative', zIndex: 1 }} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t px-6 py-8 text-center space-y-4"
        style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center justify-center gap-2">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: 'var(--grad-primary)' }}>
            <Activity className="w-4 h-4 text-[#050B18]" />
          </div>
          <span className="font-bold" style={{ color: 'var(--text-primary)' }}>Praan</span>
        </div>
        
        {/* Navigation links inside Footer */}
        <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-mono tracking-widest uppercase">
          <a href="#features" className="text-[var(--text-muted)] hover:text-[var(--cyan)] transition-colors">Features</a>
          <a href="#roles" className="text-[var(--text-muted)] hover:text-[var(--cyan)] transition-colors">For Providers</a>
          <Link href="/admin/dashboard" className="text-[var(--text-muted)] hover:text-red-400 transition-colors flex items-center gap-1.5 font-bold">
            <Shield className="w-3.5 h-3.5" />
            <span>Admin Console</span>
          </Link>
        </div>

        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          © 2026 Praan Health. All rights reserved.
        </p>
      </footer>
    </div>
  )
}

const features = [
  {
    icon: Calendar,
    title: 'Smart Scheduling',
    desc: 'AI-powered appointment booking that matches patients with the right doctors at the right time.',
    color: 'var(--cyan)',
    bg: 'var(--cyan-glow)',
  },
  {
    icon: Activity,
    title: 'Health Analytics',
    desc: 'Real-time health metrics and trend analysis for proactive wellness management.',
    color: 'var(--success)',
    bg: 'var(--success-glow)',
  },
  {
    icon: Shield,
    title: 'Secure Records',
    desc: 'Military-grade encryption for all medical records with granular access controls.',
    color: 'var(--purple)',
    bg: 'var(--purple-glow)',
  },
  {
    icon: Brain,
    title: 'AI Diagnostics',
    desc: 'Machine learning assisted preliminary analysis to help doctors make faster decisions.',
    color: 'var(--warning)',
    bg: 'var(--warning-glow)',
  },
  {
    icon: Heart,
    title: 'Wellness Tracking',
    desc: 'Continuous monitoring of vital signs and wellness metrics from wearable integrations.',
    color: 'var(--danger)',
    bg: 'var(--danger-glow)',
  },
  {
    icon: Zap,
    title: 'Instant Consults',
    desc: 'Connect with certified doctors in minutes via video, voice, or text consultations.',
    color: 'var(--cyan)',
    bg: 'var(--cyan-glow)',
  },
]

const roles = [
  {
    icon: Heart,
    title: 'Patient',
    color: 'var(--cyan)',
    bg: 'var(--cyan-glow)',
    desc: 'Take control of your health journey with personalized dashboards and easy appointment booking.',
    perks: ['Book appointments instantly', 'View medical records', 'Track health metrics', 'Secure messaging'],
  },
  {
    icon: Stethoscope,
    title: 'Doctor',
    color: 'var(--purple)',
    bg: 'var(--purple-glow)',
    desc: 'Streamline your practice with powerful tools designed for modern healthcare providers.',
    perks: ['Manage patient roster', 'Digital prescriptions', 'Appointment scheduler', 'Analytics dashboard'],
  },
  {
    icon: Shield,
    title: 'Administrator',
    color: 'var(--success)',
    bg: 'var(--success-glow)',
    desc: 'Full platform control with advanced analytics and compliance management tools.',
    perks: ['User management', 'Doctor verification', 'Platform analytics', 'Compliance reports'],
  },
]
