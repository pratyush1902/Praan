'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/hooks/useUser'
import {
  Check,
  ChevronRight,
  ChevronLeft,
  User as UserIcon,
  Activity,
  Heart,
  TrendingDown,
  TrendingUp,
  Moon,
  ShieldAlert,
  Dumbbell,
  Droplet,
  Sparkles,
  Plus,
  X,
  Loader2,
  Calendar,
  Zap,
  Briefcase
} from 'lucide-react'

// Steps representation
type OnboardingStep = 1 | 2 | 3 | 4

export default function OnboardingPage() {
  const router = useRouter()
  const supabase = createClient()
  const { user, profile, loading: userLoading } = useUser()

  // Onboarding wizard state
  const [step, setStep] = useState<OnboardingStep>(1)
  const [loading, setLoading] = useState(false)
  const [calibrating, setCalibrating] = useState(false)
  const [calibrationText, setCalibrationText] = useState('Initializing Systems...')

  // Step 1: Personal Info
  const [fullName, setFullName] = useState('')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState<'Male' | 'Female' | 'Non-binary' | 'Prefer not to say' | ''>('')
  const [phone, setPhone] = useState('')
  const [occupation, setOccupation] = useState('')

  // Step 2: Health Info
  const [height, setHeight] = useState('')
  const [weight, setWeight] = useState('')
  const [bloodGroup, setBloodGroup] = useState<'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-' | ''>('')
  const [medicalConditions, setMedicalConditions] = useState<string[]>([])
  const [currentMedications, setCurrentMedications] = useState<string[]>([])
  const [medicationInput, setMedicationInput] = useState('')

  // Step 3: Lifestyle Info
  const [smoking, setSmoking] = useState<'Never' | 'Former' | 'Current' | ''>('')
  const [alcohol, setAlcohol] = useState<'Never' | 'Occasional' | 'Regular' | ''>('')
  const [sleepHours, setSleepHours] = useState(7)
  const [activityLevel, setActivityLevel] = useState<'Sedentary' | 'Light' | 'Moderate' | 'Active' | 'Very Active' | ''>('')

  // Step 4: Health Goals
  const [healthGoals, setHealthGoals] = useState<string[]>([])

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Pre-fill user details on load
  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '')
      setPhone(profile.phone || '')
    } else if (user?.user_metadata) {
      setFullName(user.user_metadata.full_name || '')
    }
  }, [profile, user])

  // Custom pill trigger lists
  const availableConditions = [
    'Diabetes',
    'Hypertension',
    'Asthma',
    'Thyroid',
    'PCOS/PCOD',
    'Cholesterol',
    'Allergies',
    'Heart Disease',
    'None'
  ]

  const activityOptions = [
    {
      value: 'Sedentary',
      title: 'Sedentary',
      description: 'Little or no exercise, desk job',
      glow: 'shadow-[0_0_10px_rgba(255,77,109,0.15)] border-red-500/20'
    },
    {
      value: 'Light',
      title: 'Lightly Active',
      description: 'Light exercise or sports 1-3 days/week',
      glow: 'shadow-[0_0_10px_rgba(255,179,71,0.15)] border-orange-500/20'
    },
    {
      value: 'Moderate',
      title: 'Moderately Active',
      description: 'Moderate exercise or sports 3-5 days/week',
      glow: 'shadow-[0_0_10px_rgba(108,99,255,0.15)] border-purple-500/20'
    },
    {
      value: 'Active',
      title: 'Active',
      description: 'Hard exercise or sports 6-7 days/week',
      glow: 'shadow-[0_0_10px_rgba(0,212,255,0.15)] border-cyan-500/20'
    },
    {
      value: 'Very Active',
      title: 'Super Active',
      description: 'Very hard exercise, physical job, athletic training',
      glow: 'shadow-[0_0_10px_rgba(0,229,160,0.15)] border-emerald-500/20'
    }
  ]

  const smokingOptions = ['Never', 'Former', 'Current']
  const alcoholOptions = ['Never', 'Occasional', 'Regular']

  const goalOptions = [
    {
      id: 'weight_loss',
      title: 'Weight Loss',
      description: 'Shed excess fat & optimize healthy body composition',
      icon: TrendingDown,
      color: 'cyan'
    },
    {
      id: 'weight_gain',
      title: 'Weight Gain',
      description: 'Build premium lean muscle and skeletal mass',
      icon: TrendingUp,
      color: 'purple'
    },
    {
      id: 'better_sleep',
      title: 'Better Sleep',
      description: 'Enhance sleep cycles, circadian rhythm & deep rest',
      icon: Moon,
      color: 'success'
    },
    {
      id: 'diabetes_management',
      title: 'Diabetes Control',
      description: 'Calibrate glucose levels, insulin, and carb intake',
      icon: Activity,
      color: 'warning'
    },
    {
      id: 'blood_pressure_management',
      title: 'BP Regulation',
      description: 'Maintain perfect arterial pressure & cardiac flow',
      icon: Zap,
      color: 'danger'
    },
    {
      id: 'pcos_management',
      title: 'PCOS Management',
      description: 'Restore endocrine balance and hormonal wellness',
      icon: Heart,
      color: 'success'
    },
    {
      id: 'sports_endurance',
      title: 'Sports Endurance',
      description: 'Boost aerobic threshold, oxygenation, and VO2 Max',
      icon: Dumbbell,
      color: 'cyan'
    }
  ]

  // Add Medication tag
  const addMedication = () => {
    if (medicationInput.trim() && !currentMedications.includes(medicationInput.trim())) {
      setCurrentMedications([...currentMedications, medicationInput.trim()])
      setMedicationInput('')
    }
  }

  // Remove Medication tag
  const removeMedication = (index: number) => {
    setCurrentMedications(currentMedications.filter((_, i) => i !== index))
  }

  // Handle keypress on medication input
  const handleMedicationKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addMedication()
    }
  }

  // Toggle Medical Condition pills
  const toggleCondition = (condition: string) => {
    if (condition === 'None') {
      setMedicalConditions(['None'])
      return
    }

    let updated = [...medicalConditions]
    if (updated.includes('None')) {
      updated = updated.filter(item => item !== 'None')
    }

    if (updated.includes(condition)) {
      updated = updated.filter(item => item !== condition)
    } else {
      updated.push(condition)
    }

    setMedicalConditions(updated)
  }

  // Toggle Goal card selectors
  const toggleGoal = (goalId: string) => {
    if (healthGoals.includes(goalId)) {
      setHealthGoals(healthGoals.filter(g => g !== goalId))
    } else {
      setHealthGoals([...healthGoals, goalId])
    }
  }

  // Pure function for render check (no state changes)
  const isStepValid = (stepCheck: OnboardingStep): boolean => {
    if (stepCheck === 1) {
      if (!fullName.trim()) return false
      if (!age) return false
      const parsedAge = parseInt(age)
      if (isNaN(parsedAge) || parsedAge < 1 || parsedAge > 120) return false
      if (!gender) return false
      if (!phone.trim()) return false
      if (!/^\+?[0-9]{8,15}$/.test(phone.replace(/\s+/g, ''))) return false
    }

    if (stepCheck === 2) {
      if (!height) return false
      const h = parseFloat(height)
      if (isNaN(h) || h < 50 || h > 250) return false
      if (!weight) return false
      const w = parseFloat(weight)
      if (isNaN(w) || w < 10 || w > 300) return false
      if (!bloodGroup) return false
      if (medicalConditions.length === 0) return false
    }

    if (stepCheck === 3) {
      if (!smoking) return false
      if (!alcohol) return false
      if (!activityLevel) return false
    }

    if (stepCheck === 4) {
      if (healthGoals.length === 0) return false
    }

    return true
  }

  // Validate step values
  const validateStep = (currentStep: OnboardingStep): boolean => {
    const errs: Record<string, string> = {}

    if (currentStep === 1) {
      if (!fullName.trim()) errs.fullName = 'Full name is required'
      if (!age) errs.age = 'Age is required'
      else if (parseInt(age) < 1 || parseInt(age) > 120) errs.age = 'Enter a valid age between 1 and 120'
      if (!gender) errs.gender = 'Gender selection is required'
      if (!phone.trim()) errs.phone = 'Mobile number is required'
      else if (!/^\+?[0-9]{8,15}$/.test(phone.replace(/\s+/g, ''))) errs.phone = 'Enter a valid phone number'
    }

    if (currentStep === 2) {
      if (!height) errs.height = 'Height is required'
      else if (parseFloat(height) < 50 || parseFloat(height) > 250) errs.height = 'Enter height in cm (50 - 250)'
      if (!weight) errs.weight = 'Weight is required'
      else if (parseFloat(weight) < 10 || parseFloat(weight) > 300) errs.weight = 'Enter weight in kg (10 - 300)'
      if (!bloodGroup) errs.bloodGroup = 'Blood group is required'
      if (medicalConditions.length === 0) errs.medicalConditions = 'Please select at least one condition or "None"'
    }

    if (currentStep === 3) {
      if (!smoking) errs.smoking = 'Smoking status is required'
      if (!alcohol) errs.alcohol = 'Alcohol status is required'
      if (!activityLevel) errs.activityLevel = 'Activity level selection is required'
    }

    if (currentStep === 4) {
      if (healthGoals.length === 0) errs.healthGoals = 'Select at least one health goal'
    }

    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  // Next step trigger
  const nextStep = () => {
    if (validateStep(step)) {
      setStep((step + 1) as OnboardingStep)
    }
  }

  // Prev step trigger
  const prevStep = () => {
    setStep((step - 1) as OnboardingStep)
  }

  // Onboarding completion
  const handleSubmit = async () => {
    if (!validateStep(4) || !user) return

    setLoading(true)
    setCalibrating(true)

    // Elegant simulated calibration phases for high-tech sci-fi theme
    const phases = [
      'Calibrating health matrices...',
      'Mapping metabolic profiles...',
      'Synthesizing biometric baselines...',
      'Synchronizing neural health portal...',
      'Praan Bio-profile calibrated!'
    ]

    for (let i = 0; i < phases.length; i++) {
      setCalibrationText(phases[i])
      await new Promise(resolve => setTimeout(resolve, 800))
    }

    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          full_name: fullName,
          phone: phone,
          age: parseInt(age),
          gender,
          occupation: occupation || null,
          height: parseFloat(height),
          weight: parseFloat(weight),
          blood_group: bloodGroup,
          medical_conditions: medicalConditions,
          current_medications: currentMedications,
          smoking,
          alcohol,
          sleep_hours: parseFloat(sleepHours.toString()),
          activity_level: activityLevel,
          health_goals: healthGoals,
          onboarding_completed: true
        })

      if (error) throw error

      router.push('/user/dashboard')
      router.refresh()
    } catch (err: any) {
      setCalibrating(false)
      setLoading(false)
      setErrors({ submit: err.message || 'An error occurred while saving profile.' })
    }
  }

  // Get sleep quality qualitative evaluation text
  const getSleepQualityText = (hours: number) => {
    if (hours < 5) return 'Severe Deficit'
    if (hours < 7) return 'Insufficient'
    if (hours <= 9) return 'Optimal Circadian Window'
    return 'Hypersleep (Excessive)'
  }

  if (userLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 glass-card">
        <Loader2 className="w-10 h-10 animate-spin text-[var(--cyan)] mb-4" />
        <span className="text-[var(--text-muted)] font-medium text-sm">Synchronizing Cloud Session...</span>
      </div>
    )
  }

  return (
    <div className="relative">
      {/* Sci-Fi Bio-Calibration Full Screen Overlay */}
      {calibrating && (
        <div className="fixed inset-0 z-50 bg-[#050B18] flex flex-col items-center justify-center p-6 backdrop-blur-xl">
          <div className="glow-orb glow-orb-cyan w-[300px] h-[300px] opacity-20 pointer-events-none" />
          <div className="relative flex flex-col items-center max-w-sm text-center">
            {/* Spinning futuristic ring */}
            <div className="relative w-28 h-28 mb-8 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-4 border-[var(--cyan)]/10" />
              <div className="absolute inset-0 rounded-full border-4 border-t-transparent border-[var(--cyan)] animate-spin" />
              <div className="absolute inset-2 rounded-full border-2 border-b-transparent border-[var(--purple)] animate-spin-reverse" />
              <Activity className="w-8 h-8 text-[var(--cyan)] animate-pulse" />
            </div>

            <h2 className="text-xl font-bold uppercase tracking-widest text-[var(--text-primary)] mb-2">
              Calibrating Bio-Profile
            </h2>
            <p className="text-xs text-[var(--cyan)] font-mono uppercase tracking-wider mb-6 animate-pulse">
              {calibrationText}
            </p>
            <div className="w-full bg-[#0D1626] h-1.5 rounded-full overflow-hidden border border-[#1E3A5F]/40 p-[1px]">
              <div className="bg-gradient-to-r from-[var(--cyan)] to-[var(--purple)] h-full rounded-full animate-progress-glow" style={{ width: '100%' }} />
            </div>
          </div>
        </div>
      )}

      {/* Main Glassmorphic Onboarding Panel */}
      <div className="glass-card p-6 md:p-8 border border-[#1E3A5F]/50 shadow-[0_0_50px_rgba(0,212,255,0.03)] rounded-2xl relative overflow-hidden transition-all duration-300">
        
        {/* Top visual corner indicators */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-[var(--cyan)]/25 rounded-tl-2xl pointer-events-none" />
        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-[var(--cyan)]/25 rounded-tr-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-[var(--cyan)]/25 rounded-bl-2xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-[var(--cyan)]/25 rounded-br-2xl pointer-events-none" />

        {/* Progress Bar & Indicators Header */}
        <div className="mb-8 md:mb-12">
          <div className="relative flex items-center justify-between max-w-lg mx-auto">
            {/* Background line */}
            <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] bg-[#1E3A5F]/40 -z-10" />
            
            {/* Animated neon active path line */}
            <div
              className="absolute left-0 top-1/2 -translate-y-1/2 h-[3px] bg-gradient-to-r from-[var(--cyan)] to-[var(--purple)] transition-all duration-500 -z-10"
              style={{ width: `${((step - 1) / 3) * 100}%` }}
            />

            {([1, 2, 3, 4] as OnboardingStep[]).map((s) => {
              const isActive = step === s
              const isCompleted = step > s
              return (
                <div key={s} className="flex flex-col items-center">
                  <button
                    disabled={loading || s > step && !isStepValid(step)}
                    onClick={() => {
                      if (s < step || validateStep(step)) {
                        setStep(s)
                      }
                    }}
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm tracking-tight transition-all duration-500 cursor-pointer active:scale-95 disabled:cursor-not-allowed border-2 ${
                      isCompleted
                        ? 'bg-[var(--cyan)] border-[var(--cyan)] text-[#050B18] shadow-[0_0_15px_rgba(0,212,255,0.4)]'
                        : isActive
                        ? 'bg-[#0D1626] border-[var(--cyan)] text-[var(--cyan)] shadow-[0_0_20px_rgba(0,212,255,0.35)] scale-110'
                        : 'bg-[#050B18] border-[#1E3A5F]/60 text-[var(--text-muted)]'
                    }`}>
                    {isCompleted ? <Check className="w-5 h-5 stroke-[3px]" /> : s}
                  </button>
                  <span className={`text-[9px] font-semibold uppercase tracking-wider mt-2.5 transition-colors duration-300 hidden sm:block ${isActive ? 'text-[var(--cyan)]' : isCompleted ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}`}>
                    {s === 1 ? 'Bio Data' : s === 2 ? 'Vitals' : s === 3 ? 'Lifestyle' : 'Goals'}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Step Content Card Area */}
        <div className="min-h-[350px]">
          {/* Validation errors */}
          {errors.submit && (
            <div className="mb-6 p-4 rounded-xl border border-red-500/20 bg-red-500/10 text-red-400 text-sm flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{errors.submit}</span>
            </div>
          )}

          {/* STEP 1: PERSONAL INFORMATION */}
          {step === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div className="mb-6">
                <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
                  <UserIcon className="w-5 h-5 text-[var(--cyan)]" />
                  <span>Personal Blueprint</span>
                </h2>
                <p className="text-sm text-[var(--text-muted)]">
                  Introduce yourself to coordinate your tailored molecular profile.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Full name */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                    Full Name
                  </label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Liam Sterling"
                      className={`input-field pl-10 ${errors.fullName ? 'border-red-500/40 focus:border-red-500' : ''}`}
                    />
                  </div>
                  {errors.fullName && <p className="text-xs text-red-400 mt-1.5">{errors.fullName}</p>}
                </div>

                {/* Age */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                    Age
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                    <input
                      type="number"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="e.g. 28"
                      className={`input-field pl-10 ${errors.age ? 'border-red-500/40 focus:border-red-500' : ''}`}
                    />
                  </div>
                  {errors.age && <p className="text-xs text-red-400 mt-1.5">{errors.age}</p>}
                </div>

                {/* Mobile Phone */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                    Mobile Number
                  </label>
                  <div className="relative">
                    <Activity className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. +14155552671"
                      className={`input-field pl-10 ${errors.phone ? 'border-red-500/40 focus:border-red-500' : ''}`}
                    />
                  </div>
                  {errors.phone && <p className="text-xs text-red-400 mt-1.5">{errors.phone}</p>}
                </div>

                {/* Occupation */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                    Occupation (Optional)
                  </label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                    <input
                      type="text"
                      value={occupation}
                      onChange={(e) => setOccupation(e.target.value)}
                      placeholder="e.g. Software Architect"
                      className="input-field pl-10"
                    />
                  </div>
                </div>
              </div>

              {/* Gender Selector - Sleek clickable cards */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2.5">
                  Gender Assignment
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {(['Male', 'Female', 'Non-binary', 'Prefer not to say'] as const).map((g) => {
                    const active = gender === g
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGender(g)}
                        className={`py-3 px-4 rounded-xl border font-medium text-xs tracking-wide transition-all duration-300 cursor-pointer active:scale-95 ${
                          active
                            ? 'bg-[#0D1626] border-[var(--cyan)] text-[var(--cyan)] shadow-[0_0_15px_rgba(0,212,255,0.15)]'
                            : 'bg-[#0A1224]/40 border-[#1E3A5F]/60 text-[var(--text-muted)] hover:bg-[#111E35]/40 hover:border-[#00D4FF]/30'
                        }`}>
                        {g}
                      </button>
                    )
                  })}
                </div>
                {errors.gender && <p className="text-xs text-red-400 mt-1.5">{errors.gender}</p>}
              </div>
            </div>
          )}

          {/* STEP 2: HEALTH INFORMATION */}
          {step === 2 && (
            <div className="space-y-6 animate-fade-in">
              <div className="mb-6">
                <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
                  <Activity className="w-5 h-5 text-[var(--cyan)]" />
                  <span>Biometric Parameters & Vitals</span>
                </h2>
                <p className="text-sm text-[var(--text-muted)]">
                  Map basic physiological scales to establish calibration thresholds.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {/* Height */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                    Height (cm)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      value={height}
                      onChange={(e) => setHeight(e.target.value)}
                      placeholder="e.g. 178"
                      className={`input-field pl-4 ${errors.height ? 'border-red-500/40 focus:border-red-500' : ''}`}
                    />
                  </div>
                  {errors.height && <p className="text-xs text-red-400 mt-1.5">{errors.height}</p>}
                </div>

                {/* Weight */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                    Weight (kg)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      placeholder="e.g. 72"
                      className={`input-field pl-4 ${errors.weight ? 'border-red-500/40 focus:border-red-500' : ''}`}
                    />
                  </div>
                  {errors.weight && <p className="text-xs text-red-400 mt-1.5">{errors.weight}</p>}
                </div>

                {/* Blood Group */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                    Blood Group
                  </label>
                  <div className="relative">
                    <select
                      value={bloodGroup}
                      onChange={(e) => setBloodGroup(e.target.value as any)}
                      className={`input-field pr-8 appearance-none cursor-pointer ${errors.bloodGroup ? 'border-red-500/40 focus:border-red-500' : ''}`}
                      style={{ backgroundPosition: 'right 12px center', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%238BA3C7'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`, backgroundSize: '16px', backgroundRepeat: 'no-repeat' }}>
                      <option value="" disabled className="bg-[#050B18]">Select Group</option>
                      {(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const).map((group) => (
                        <option key={group} value={group} className="bg-[#0D1626] text-[var(--text-primary)]">
                          {group}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.bloodGroup && <p className="text-xs text-red-400 mt-1.5">{errors.bloodGroup}</p>}
                </div>
              </div>

              {/* Existing Conditions */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2.5">
                  Existing Medical Conditions
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {availableConditions.map((condition) => {
                    const active = medicalConditions.includes(condition)
                    return (
                      <button
                        key={condition}
                        type="button"
                        onClick={() => toggleCondition(condition)}
                        className={`py-2 px-3.5 rounded-full border text-[11px] font-semibold tracking-wide transition-all duration-300 cursor-pointer active:scale-95 ${
                          active
                            ? 'bg-[var(--cyan)] border-[var(--cyan)] text-[#050B18] shadow-[0_0_12px_rgba(0,212,255,0.25)]'
                            : 'bg-[#0A1224]/40 border-[#1E3A5F]/60 text-[var(--text-muted)] hover:bg-[#111E35]/40 hover:border-[#00D4FF]/30'
                        }`}>
                        {condition}
                      </button>
                    )
                  })}
                </div>
                {errors.medicalConditions && <p className="text-xs text-red-400 mt-1.5">{errors.medicalConditions}</p>}
              </div>

              {/* Current Medications - Enter and Add to Pills list */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2.5">
                  Current Medications
                </label>
                <div className="flex gap-2 mb-3 max-w-md">
                  <input
                    type="text"
                    value={medicationInput}
                    onChange={(e) => setMedicationInput(e.target.value)}
                    onKeyPress={handleMedicationKeyPress}
                    placeholder="e.g. Metformin 500mg (Press Enter to add)"
                    className="input-field"
                  />
                  <button
                    type="button"
                    onClick={addMedication}
                    className="px-4 rounded-xl bg-[#0D1626] border border-[#1E3A5F] hover:border-[var(--cyan)]/40 hover:bg-[#111E35] text-[var(--cyan)] transition-all duration-300 flex items-center justify-center cursor-pointer">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Medication Tags Container */}
                {currentMedications.length > 0 ? (
                  <div className="flex flex-wrap gap-2 p-3 rounded-xl border border-[#1E3A5F]/40 bg-[#0A1224]/20">
                    {currentMedications.map((med, idx) => (
                      <div
                        key={idx}
                        className="py-1.5 pl-3 pr-2 rounded-lg bg-[#0D1626] border border-[#1E3A5F]/80 text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5 animate-scale-in">
                        <span>{med}</span>
                        <button
                          type="button"
                          onClick={() => removeMedication(idx)}
                          className="w-4 h-4 rounded-md flex items-center justify-center hover:bg-red-500/20 text-[var(--text-muted)] hover:text-red-400 transition-colors cursor-pointer">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-[var(--text-muted)] italic">
                    Not taking any regular medications.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: LIFESTYLE INFORMATION */}
          {step === 3 && (
            <div className="space-y-6 animate-fade-in">
              <div className="mb-6">
                <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[var(--cyan)]" />
                  <span>Lifestyle Calibration</span>
                </h2>
                <p className="text-sm text-[var(--text-muted)]">
                  Measure circadian periods, activity spikes, and daily stimulant profiles.
                </p>
              </div>

              {/* Circadian Window (Sleep Hours Slider) */}
              <div className="bg-[#0A1224]/30 border border-[#1E3A5F]/30 p-5 rounded-2xl">
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    Average Daily Sleep (Circadian rest window)
                  </label>
                  <span className="text-sm font-mono font-bold text-[var(--cyan)]">
                    {sleepHours} Hours
                  </span>
                </div>
                <input
                  type="range"
                  min="3"
                  max="12"
                  step="0.5"
                  value={sleepHours}
                  onChange={(e) => setSleepHours(parseFloat(e.target.value))}
                  className="w-full h-2 bg-[#0D1626] border border-[#1E3A5F] rounded-lg appearance-none cursor-pointer accent-[var(--cyan)]"
                />
                <div className="flex items-center justify-between mt-2.5">
                  <span className="text-[10px] text-[var(--text-muted)]">3h (Deep Deficit)</span>
                  <span className="text-xs font-semibold text-[var(--text-secondary)] bg-[#0D1626] px-2 py-0.5 rounded border border-[#1E3A5F]/60">
                    Status: <strong className={sleepHours >= 7 && sleepHours <= 9 ? 'text-[var(--success)]' : 'text-orange-400'}>{getSleepQualityText(sleepHours)}</strong>
                  </span>
                  <span className="text-[10px] text-[var(--text-muted)]">12h (Excess)</span>
                </div>
              </div>

              {/* Smoking and Alcohol Side by Side */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Smoking */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2.5">
                    Stimulant: Tobacco/Smoking
                  </label>
                  <div className="flex gap-2">
                    {smokingOptions.map((opt) => {
                      const active = smoking === opt
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSmoking(opt as any)}
                          className={`flex-1 py-3.5 px-3 rounded-xl border text-xs font-semibold tracking-wider transition-all duration-300 cursor-pointer active:scale-95 ${
                            active
                              ? 'bg-[#0D1626] border-[var(--cyan)] text-[var(--cyan)] shadow-[0_0_12px_rgba(0,212,255,0.12)]'
                              : 'bg-[#0A1224]/40 border-[#1E3A5F]/60 text-[var(--text-muted)] hover:bg-[#111E35]/40 hover:border-[#00D4FF]/30'
                          }`}>
                          {opt}
                        </button>
                      )
                    })}
                  </div>
                  {errors.smoking && <p className="text-xs text-red-400 mt-1.5">{errors.smoking}</p>}
                </div>

                {/* Alcohol */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2.5">
                    Stimulant: Alcohol Intake
                  </label>
                  <div className="flex gap-2">
                    {alcoholOptions.map((opt) => {
                      const active = alcohol === opt
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setAlcohol(opt as any)}
                          className={`flex-1 py-3.5 px-3 rounded-xl border text-xs font-semibold tracking-wider transition-all duration-300 cursor-pointer active:scale-95 ${
                            active
                              ? 'bg-[#0D1626] border-[var(--cyan)] text-[var(--cyan)] shadow-[0_0_12px_rgba(0,212,255,0.12)]'
                              : 'bg-[#0A1224]/40 border-[#1E3A5F]/60 text-[var(--text-muted)] hover:bg-[#111E35]/40 hover:border-[#00D4FF]/30'
                          }`}>
                          {opt}
                        </button>
                      )
                    })}
                  </div>
                  {errors.alcohol && <p className="text-xs text-red-400 mt-1.5">{errors.alcohol}</p>}
                </div>
              </div>

              {/* Activity Level Cards */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-3">
                  Metabolic Activity Level
                </label>
                <div className="space-y-3">
                  {activityOptions.map((opt) => {
                    const active = activityLevel === opt.value
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setActivityLevel(opt.value as any)}
                        className={`w-full text-left p-3.5 rounded-xl border transition-all duration-300 cursor-pointer flex items-center justify-between gap-4 group ${
                          active
                            ? `bg-[#0D1626] border-[var(--cyan)] text-[var(--text-primary)] ${opt.glow}`
                            : 'bg-[#0A1224]/40 border-[#1E3A5F]/60 text-[var(--text-muted)] hover:bg-[#111E35]/40 hover:border-[#00D4FF]/30'
                        }`}>
                        <div className="space-y-0.5">
                          <p className={`text-xs font-bold transition-colors ${active ? 'text-[var(--cyan)]' : 'text-[var(--text-primary)] group-hover:text-[var(--cyan)]'}`}>
                            {opt.title}
                          </p>
                          <p className="text-[10px] text-[var(--text-muted)] leading-relaxed">
                            {opt.description}
                          </p>
                        </div>
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-all ${active ? 'border-[var(--cyan)] bg-[var(--cyan)]/10 text-[var(--cyan)]' : 'border-[#1E3A5F]/80 text-transparent'}`}>
                          <Check className="w-3.5 h-3.5 stroke-[3px]" />
                        </div>
                      </button>
                    )
                  })}
                </div>
                {errors.activityLevel && <p className="text-xs text-red-400 mt-1.5">{errors.activityLevel}</p>}
              </div>
            </div>
          )}

          {/* STEP 4: HEALTH GOALS */}
          {step === 4 && (
            <div className="space-y-6 animate-fade-in">
              <div className="mb-6">
                <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)] flex items-center gap-2">
                  <Heart className="w-5 h-5 text-[var(--cyan)]" />
                  <span>Configure Target Objectives</span>
                </h2>
                <p className="text-sm text-[var(--text-muted)]">
                  Select the main bio-targets for the Praan wellness framework to coordinate.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {goalOptions.map((opt) => {
                  const active = healthGoals.includes(opt.id)
                  const Icon = opt.icon
                  
                  let activeGlow = 'border-[#00D4FF]/40 bg-[#00D4FF]/5 hover:bg-[#00D4FF]/10 shadow-[0_0_15px_rgba(0,212,255,0.15)] text-[var(--cyan)]'
                  if (opt.color === 'purple') activeGlow = 'border-[#6C63FF]/40 bg-[#6C63FF]/5 hover:bg-[#6C63FF]/10 shadow-[0_0_15px_rgba(108,99,255,0.15)] text-[var(--purple)]'
                  if (opt.color === 'success') activeGlow = 'border-[#00E5A0]/40 bg-[#00E5A0]/5 hover:bg-[#00E5A0]/10 shadow-[0_0_15px_rgba(0,229,160,0.15)] text-[#00E5A0]'
                  if (opt.color === 'warning') activeGlow = 'border-[#FFB347]/40 bg-[#FFB347]/5 hover:bg-[#FFB347]/10 shadow-[0_0_15px_rgba(255,179,71,0.15)] text-orange-400'
                  if (opt.color === 'danger') activeGlow = 'border-[#FF4D6D]/40 bg-[#FF4D6D]/5 hover:bg-[#FF4D6D]/10 shadow-[0_0_15px_rgba(255,77,109,0.15)] text-red-400'

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleGoal(opt.id)}
                      className={`text-left p-4 rounded-2xl border transition-all duration-300 cursor-pointer flex gap-3.5 group active:scale-[0.98] ${
                        active
                          ? activeGlow
                          : 'bg-[#0A1224]/40 border-[#1E3A5F]/60 text-[var(--text-muted)] hover:bg-[#111E35]/40 hover:border-[#00D4FF]/30'
                      }`}>
                      
                      {/* Left Icon Area */}
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border transition-all duration-300 ${
                        active 
                          ? 'bg-[#050B18] border-current'
                          : 'bg-[#0D1626] border-[#1E3A5F]/60 group-hover:border-[#00D4FF]/40 group-hover:text-[var(--cyan)]'
                      }`}>
                        <Icon className="w-5 h-5 transition-transform group-hover:scale-110" />
                      </div>

                      {/* Right Details */}
                      <div className="space-y-0.5">
                        <p className={`text-xs font-bold transition-colors ${active ? 'text-current' : 'text-[var(--text-primary)] group-hover:text-[var(--cyan)]'}`}>
                          {opt.title}
                        </p>
                        <p className="text-[10px] text-[var(--text-muted)] leading-relaxed">
                          {opt.description}
                        </p>
                      </div>

                    </button>
                  )
                })}
              </div>
              {errors.healthGoals && <p className="text-xs text-red-400 mt-1.5">{errors.healthGoals}</p>}
            </div>
          )}
        </div>

        {/* Bottom Actions Footer */}
        <div className="mt-8 pt-6 border-t border-[#1E3A5F]/30 flex items-center justify-between">
          <button
            type="button"
            onClick={prevStep}
            disabled={step === 1 || loading}
            className="flex items-center gap-1.5 py-2.5 px-4 rounded-xl border border-[#1E3A5F] bg-[#0A1224]/40 hover:bg-[#111E35] text-[var(--text-primary)] font-semibold text-xs tracking-wider transition-all cursor-pointer active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed">
            <ChevronLeft className="w-4 h-4" />
            <span>BACK</span>
          </button>

          {step < 4 ? (
            <button
              type="button"
              onClick={nextStep}
              className="btn-primary py-2.5 px-5 flex items-center gap-1.5 text-xs font-bold tracking-wider cursor-pointer active:scale-95">
              <span>CONTINUE</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="btn-primary py-3 px-6 flex items-center gap-2 text-xs font-bold tracking-widest cursor-pointer active:scale-95 bg-gradient-to-r from-[var(--cyan)] to-[var(--purple)] shadow-[0_0_25px_rgba(0,212,255,0.2)] hover:shadow-[0_0_35px_rgba(0,212,255,0.35)]">
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>CALIBRATING...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 animate-pulse text-[var(--cyan)]" />
                  <span>CALIBRATE HEALTH PROFILE</span>
                </>
              )}
            </button>
          )}
        </div>

      </div>
    </div>
  )
}
