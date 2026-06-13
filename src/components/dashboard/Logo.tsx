'use client'

import React from 'react'

interface LogoProps {
  className?: string
  width?: number | string
  height?: number | string
}

export default function Logo({ className = '', width = '100%', height = 'auto' }: LogoProps) {
  return (
    <div className={`flex items-center gap-3 select-none ${className}`} style={{ width, height }}>
      {/* SVG Icon part representing PF shape and green body indicator */}
      <svg
        viewBox="0 0 100 90"
        className="w-9 h-9 shrink-0"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* White / Dark P outline loop */}
        <path
          d="M15 80V10H60C78 10 78 35 60 35H30V50H45"
          stroke="var(--text-primary)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        
        {/* Green F lines underneath */}
        <path
          d="M30 50V80M30 65H50"
          stroke="var(--brand-green)"
          strokeWidth="9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Head of active figure inside P */}
        <circle cx="45" cy="30" r="6" fill="var(--brand-green)" />

        {/* Body curve of active figure stretching */}
        <path
          d="M25 40C35 37 45 30 55 22"
          stroke="var(--brand-green)"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </svg>

      {/* Brand Text part */}
      <div className="flex flex-col shrink-0">
        <div className="flex items-center text-lg font-black tracking-tight italic">
          <span style={{ color: 'var(--text-primary)' }}>PRAAN</span>
          <span className="ml-1" style={{ color: 'var(--brand-green)' }}>FITNESS</span>
        </div>
        
        {/* Tagline */}
        <div className="flex items-center gap-1 mt-0.5" style={{ width: '100%' }}>
          <div className="h-[1px] flex-1" style={{ background: 'var(--brand-green)' }} />
          <span className="text-[6.5px] font-black tracking-widest" style={{ color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
            EMPOWER THE MIND THROUGH THE BODY
          </span>
          <div className="h-[1px] flex-1" style={{ background: 'var(--brand-green)' }} />
        </div>
      </div>
    </div>
  )
}
