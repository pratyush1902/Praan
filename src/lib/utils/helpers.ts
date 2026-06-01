import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateStr: string) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(dateStr))
}

export function formatDateTime(dateStr: string) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateStr))
}

export function getInitials(name: string | null): string {
  if (!name) return 'U'
  return name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export function getRoleBadgeClass(role: string) {
  switch (role) {
    case 'admin': return 'badge badge-danger'
    case 'doctor': return 'badge badge-purple'
    default: return 'badge badge-cyan'
  }
}

export function getStatusBadgeClass(status: string) {
  switch (status) {
    case 'confirmed': return 'badge badge-success'
    case 'completed': return 'badge badge-cyan'
    case 'cancelled': return 'badge badge-danger'
    default: return 'badge badge-warning'
  }
}
