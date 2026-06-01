import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'Praan — Healthcare & Wellness',
    template: '%s | Praan',
  },
  description:
    'Praan is a modern healthcare and wellness platform connecting patients, doctors, and administrators in one intelligent system.',
  keywords: ['healthcare', 'wellness', 'telemedicine', 'appointments', 'medical records'],
  authors: [{ name: 'Praan Health' }],
  openGraph: {
    title: 'Praan — Healthcare & Wellness',
    description: 'Your intelligent healthcare companion',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  )
}
