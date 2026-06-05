export type UserRole = 'user' | 'doctor' | 'admin'

export interface Profile {
  id: string
  full_name: string | null
  avatar_url: string | null
  role: UserRole
  phone: string | null
  date_of_birth: string | null
  age?: number | null
  gender?: 'Male' | 'Female' | 'Non-binary' | 'Prefer not to say' | null
  occupation?: string | null
  height?: number | null
  weight?: number | null
  blood_group?: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-' | null
  medical_conditions?: string[] | null
  current_medications?: string[] | null
  smoking?: 'Never' | 'Former' | 'Current' | null
  alcohol?: 'Never' | 'Occasional' | 'Regular' | null
  sleep_hours?: number | null
  activity_level?: 'Sedentary' | 'Light' | 'Moderate' | 'Active' | 'Very Active' | null
  health_goals?: string[] | null
  onboarding_completed?: boolean
  health_category?: 'child' | 'female' | 'lifestyle' | 'mental' | null
  created_at: string
  updated_at: string
}

export interface DoctorProfile {
  id: string
  specialty: string | null
  license_number: string | null
  bio: string | null
  years_exp: number | null
  verified: boolean
  consultation_fee: number | null
  created_at: string
  profiles?: Profile
}

export interface Appointment {
  id: string
  patient_id: string
  doctor_id: string
  scheduled_at: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  notes: string | null
  created_at: string
  doctor?: DoctorProfile & { profiles: Profile }
  patient?: Profile
}

export interface MedicalRecord {
  id: string
  patient_id: string
  doctor_id: string | null
  title: string
  description: string | null
  file_url: string | null
  created_at: string
  doctor?: DoctorProfile & { profiles: Profile }
}

export interface NavItem {
  label: string
  href: string
  icon: string
}

export interface StatsCardData {
  title: string
  value: string | number
  change?: string
  changeType?: 'positive' | 'negative' | 'neutral'
  icon: string
  color: 'cyan' | 'purple' | 'success' | 'warning' | 'danger'
}
