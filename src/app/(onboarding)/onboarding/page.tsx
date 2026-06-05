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
  Briefcase,
  Baby,
  Brain
} from 'lucide-react'

// Health Categories
type HealthCategory = 'child' | 'female' | 'lifestyle' | 'mental' | ''

// Steps: 0 = Category, 1 = Personal, 2 = Health, 3 = Lifestyle, 4 = Goals
type OnboardingStep = 0 | 1 | 2 | 3 | 4

const categories = [
  {
    id: 'child' as HealthCategory,
    title: 'Child Health',
    description: 'Track your child\'s growth, vaccinations & nutrition',
    icon: Baby,
    color: 'cyan',
    gradient: 'from-cyan-500/20 to-blue-500/10',
    border: 'border-cyan-500/30',
    activeBorder: 'border-cyan-400',
    glow: 'shadow-[0_0_25px_rgba(0,212,255,0.15)]'
  },
  {
    id: 'female' as HealthCategory,
    title: 'Female Health',
    description: 'Hormonal wellness, cycle tracking & pregnancy care',
    icon: Heart,
    color: 'pink',
    gradient: 'from-pink-500/20 to-rose-500/10',
    border: 'border-pink-500/30',
    activeBorder: 'border-pink-400',
    glow: 'shadow-[0_0_25px_rgba(236,72,153,0.15)]'
  },
  {
    id: 'lifestyle' as HealthCategory,
    title: 'Lifestyle & Metabolic',
    description: 'Diabetes, blood pressure, weight & fitness management',
    icon: Activity,
    color: 'green',
    gradient: 'from-emerald-500/20 to-green-500/10',
    border: 'border-emerald-500/30',
    activeBorder: 'border-emerald-400',
    glow: 'shadow-[0_0_25px_rgba(0,229,160,0.15)]'
  },
  {
    id: 'mental' as HealthCategory,
    title: 'Mental Health',
    description: 'Stress, sleep, anxiety & emotional wellbeing',
    icon: Brain,
    color: 'purple',
    gradient: 'from-purple-500/20 to-violet-500/10',
    border: 'border-purple-500/30',
    activeBorder: 'border-purple-400',
    glow: 'shadow-[0_0_25px_rgba(108,99,255,0.15)]'
  }
]

export default function OnboardingPage() {
  const router = useRouter()
  const supabase = createClient()
  const { user, profile, loading: userLoading } = useUser()

  // Category & Step
  const [selectedCategory, setSelectedCategory] = useState<HealthCategory>('')
  const [step, setStep] = useState<OnboardingStep>(0)
  const [loading, setLoading] = useState(false)
  const [calibrating, setCalibrating] = useState(false)
  const [calibrationText, setCalibrationText] = useState('Setting up...')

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

  // Mental Health specific
  const [stressLevel, setStressLevel] = useState<'Low' | 'Medium' | 'High' | 'Very High' | ''>('')
  const [therapyHistory, setTherapyHistory] = useState<'Never' | 'Currently' | 'Previously' | ''>('')

  // Female Health specific
  const [cycleRegularity, setCycleRegularity] = useState<'Regular' | 'Irregular' | 'Not sure' | ''>('')
  const [isPregnant, setIsPregnant] = useState<'Yes' | 'No' | 'Trying' | ''>('')

  // Child Health specific
  const [childName, setChildName] = useState('')
  const [childGender, setChildGender] = useState<'Male' | 'Female' | 'Other' | ''>('')
  const [childDob, setChildDob] = useState('')
  const [vaccinationStatus, setVaccinationStatus] = useState<'Up to date' | 'Partially done' | 'Not started' | ''>('')

  // Step 3: Lifestyle Info
  const [smoking, setSmoking] = useState<'Never' | 'Former' | 'Current' | ''>('')
  const [alcohol, setAlcohol] = useState<'Never' | 'Occasional' | 'Regular' | ''>('')
  const [sleepHours, setSleepHours] = useState(7)
  const [activityLevel, setActivityLevel] = useState<'Sedentary' | 'Light' | 'Moderate' | 'Active' | 'Very Active' | ''>('')

  // Step 4: Health Goals
  const [healthGoals, setHealthGoals] = useState<string[]>([])

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Pre-fill user details
  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '')
      setPhone(profile.phone || '')
    } else if (user?.user_metadata) {
      setFullName(user.user_metadata.full_name || '')
    }
  }, [profile, user])

  // Category-specific medical conditions
  const getAvailableConditions = () => {
    switch (selectedCategory) {
      case 'child':
        return ['Asthma', 'Allergies', 'Eczema', 'ADHD', 'Anemia', 'None']
      case 'female':
        return ['PCOS/PCOD', 'Thyroid', 'Anemia', 'Endometriosis', 'Diabetes', 'Hypertension', 'None']
      case 'mental':
        return ['Anxiety', 'Depression', 'Insomnia', 'PTSD', 'Bipolar', 'None']
      case 'lifestyle':
      default:
        return ['Diabetes', 'Hypertension', 'Cholesterol', 'Heart Disease', 'Thyroid', 'Asthma', 'Allergies', 'None']
    }
  }

  // Category-specific goal options
  const getGoalOptions = () => {
    const baseGoals = {
      child: [
        { id: 'healthy_growth', title: 'Healthy Growth', description: 'Track height, weight & milestones', icon: TrendingUp, color: 'cyan' },
        { id: 'nutrition', title: 'Better Nutrition', description: 'Balanced meals & nutrient tracking', icon: Droplet, color: 'success' },
        { id: 'immunity', title: 'Strong Immunity', description: 'Vaccination & illness prevention', icon: ShieldAlert, color: 'purple' },
        { id: 'better_sleep', title: 'Better Sleep', description: 'Healthy sleep habits for kids', icon: Moon, color: 'warning' },
      ],
      female: [
        { id: 'pcos_management', title: 'PCOS Care', description: 'Manage hormones & symptoms naturally', icon: Heart, color: 'success' },
        { id: 'cycle_tracking', title: 'Cycle Tracking', description: 'Monitor your menstrual health', icon: Calendar, color: 'purple' },
        { id: 'weight_loss', title: 'Weight Management', description: 'Reach a healthy weight for your body', icon: TrendingDown, color: 'cyan' },
        { id: 'pregnancy_care', title: 'Pregnancy Care', description: 'Nutrition & wellness during pregnancy', icon: Baby, color: 'warning' },
        { id: 'bone_health', title: 'Bone Health', description: 'Calcium & vitamin D for strong bones', icon: Dumbbell, color: 'danger' },
      ],
      lifestyle: [
        { id: 'weight_loss', title: 'Weight Loss', description: 'Lose weight in a healthy, sustainable way', icon: TrendingDown, color: 'cyan' },
        { id: 'weight_gain', title: 'Muscle Building', description: 'Build strength and lean muscle', icon: TrendingUp, color: 'purple' },
        { id: 'diabetes_management', title: 'Diabetes Control', description: 'Manage blood sugar levels effectively', icon: Activity, color: 'warning' },
        { id: 'blood_pressure_management', title: 'Blood Pressure', description: 'Keep your BP in a healthy range', icon: Zap, color: 'danger' },
        { id: 'sports_endurance', title: 'Fitness & Endurance', description: 'Improve stamina and performance', icon: Dumbbell, color: 'cyan' },
        { id: 'better_sleep', title: 'Better Sleep', description: 'Get restful, quality sleep every night', icon: Moon, color: 'success' },
      ],
      mental: [
        { id: 'stress_reduction', title: 'Reduce Stress', description: 'Learn relaxation & coping techniques', icon: Sparkles, color: 'cyan' },
        { id: 'better_sleep', title: 'Better Sleep', description: 'Improve sleep quality & routine', icon: Moon, color: 'purple' },
        { id: 'anxiety_management', title: 'Manage Anxiety', description: 'Tools to reduce worry & panic', icon: ShieldAlert, color: 'warning' },
        { id: 'mood_improvement', title: 'Better Mood', description: 'Activities to boost happiness daily', icon: Heart, color: 'success' },
        { id: 'mindfulness', title: 'Mindfulness', description: 'Meditation & breathing exercises', icon: Brain, color: 'danger' },
      ]
    }
    return baseGoals[selectedCategory as keyof typeof baseGoals] || baseGoals.lifestyle
  }

  const activityOptions = [
    { value: 'Sedentary', title: 'Not very active', description: 'Mostly sitting, desk work' },
    { value: 'Light', title: 'Lightly active', description: 'Light walks or exercise 1-3 days/week' },
    { value: 'Moderate', title: 'Moderately active', description: 'Exercise or sports 3-5 days/week' },
    { value: 'Active', title: 'Very active', description: 'Hard exercise 6-7 days/week' },
    { value: 'Very Active', title: 'Super active', description: 'Intense training or physical job' },
  ]

  // Medications
  const addMedication = () => {
    if (medicationInput.trim() && !currentMedications.includes(medicationInput.trim())) {
      setCurrentMedications([...currentMedications, medicationInput.trim()])
      setMedicationInput('')
    }
  }
  const removeMedication = (index: number) => {
    setCurrentMedications(currentMedications.filter((_, i) => i !== index))
  }
  const handleMedicationKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') { e.preventDefault(); addMedication() }
  }

  // Toggle conditions
  const toggleCondition = (condition: string) => {
    if (condition === 'None') { setMedicalConditions(['None']); return }
    let updated = [...medicalConditions]
    if (updated.includes('None')) updated = updated.filter(item => item !== 'None')
    if (updated.includes(condition)) {
      updated = updated.filter(item => item !== condition)
    } else {
      updated.push(condition)
    }
    setMedicalConditions(updated)
  }

  // Toggle goals
  const toggleGoal = (goalId: string) => {
    if (healthGoals.includes(goalId)) {
      setHealthGoals(healthGoals.filter(g => g !== goalId))
    } else {
      setHealthGoals([...healthGoals, goalId])
    }
  }

  // Should show lifestyle step?
  const showsLifestyleStep = selectedCategory === 'lifestyle' || selectedCategory === 'female'

  // Get total steps for this category
  const getTotalSteps = () => {
    if (showsLifestyleStep) return 4
    return 3 // skip lifestyle step
  }

  // Get step label
  const getStepLabels = (): string[] => {
    if (showsLifestyleStep) {
      return ['About You', 'Health Details', 'Daily Habits', 'Your Goals']
    }
    return ['About You', 'Health Details', 'Your Goals']
  }

  // Map display step to internal step
  const getActualStep = (displayStep: number): OnboardingStep => {
    if (!showsLifestyleStep && displayStep >= 3) {
      return 4 as OnboardingStep // jump from step 2 -> step 4
    }
    return displayStep as OnboardingStep
  }

  // Validation
  const isStepValid = (stepCheck: OnboardingStep): boolean => {
    if (stepCheck === 0) return !!selectedCategory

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
      if (isNaN(h) || h < 30 || h > 250) return false
      if (!weight) return false
      const w = parseFloat(weight)
      if (isNaN(w) || w < 3 || w > 300) return false
      if (!bloodGroup) return false
      if (medicalConditions.length === 0) return false
    }

    if (stepCheck === 3 && showsLifestyleStep) {
      if (!smoking) return false
      if (!alcohol) return false
      if (!activityLevel) return false
    }

    if (stepCheck === 4 || (stepCheck === 3 && !showsLifestyleStep)) {
      if (healthGoals.length === 0) return false
    }

    return true
  }

  const validateStep = (currentStep: OnboardingStep): boolean => {
    const errs: Record<string, string> = {}

    if (currentStep === 0) {
      if (!selectedCategory) errs.category = 'Please choose a health category'
    }

    if (currentStep === 1) {
      if (!fullName.trim()) errs.fullName = 'Please enter your full name'
      if (!age) errs.age = 'Please enter your age'
      else if (parseInt(age) < 1 || parseInt(age) > 120) errs.age = 'Please enter a valid age (1 - 120)'
      if (!gender) errs.gender = 'Please select your gender'
      if (!phone.trim()) errs.phone = 'Please enter your phone number'
      else if (!/^\+?[0-9]{8,15}$/.test(phone.replace(/\s+/g, ''))) errs.phone = 'Please enter a valid phone number'
    }

    if (currentStep === 2) {
      if (selectedCategory === 'child') {
        if (!childName.trim()) errs.childName = "Please enter child's name"
        if (!childDob) errs.childDob = "Please enter child's date of birth"
        if (!childGender) errs.childGender = "Please select child's gender"
        if (!vaccinationStatus) errs.vaccinationStatus = "Please select vaccination status"
      }
      if (!height) errs.height = 'Please enter height'
      else if (parseFloat(height) < 30 || parseFloat(height) > 250) errs.height = 'Height should be between 30 - 250 cm'
      if (!weight) errs.weight = 'Please enter weight'
      else if (parseFloat(weight) < 3 || parseFloat(weight) > 300) errs.weight = 'Weight should be between 3 - 300 kg'
      if (!bloodGroup) errs.bloodGroup = 'Please select blood group'
      if (medicalConditions.length === 0) errs.medicalConditions = 'Please select at least one condition or "None"'
    }

    if (currentStep === 3 && showsLifestyleStep) {
      if (!smoking) errs.smoking = 'Please select an option'
      if (!alcohol) errs.alcohol = 'Please select an option'
      if (!activityLevel) errs.activityLevel = 'Please select your activity level'
    }

    const goalStep = showsLifestyleStep ? 4 : 3
    if (currentStep === goalStep) {
      if (healthGoals.length === 0) errs.healthGoals = 'Please select at least one goal'
    }

    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  // Navigation
  const nextStep = () => {
    if (validateStep(step)) {
      if (step === 0) {
        setStep(1)
      } else if (step === 2 && !showsLifestyleStep) {
        // Skip lifestyle for child & mental health
        setStep(4 as OnboardingStep)
      } else {
        setStep((step + 1) as OnboardingStep)
      }
    }
  }

  const prevStep = () => {
    if (step === 4 && !showsLifestyleStep) {
      setStep(2)
    } else {
      setStep((step - 1) as OnboardingStep)
    }
  }

  // Get the final step number
  const finalStep = showsLifestyleStep ? 4 : 4
  const isLastStep = (showsLifestyleStep && step === 4) || (!showsLifestyleStep && step === 4)

  // Submit
  const handleSubmit = async () => {
    const goalStep = showsLifestyleStep ? 4 : 4
    if (!validateStep(goalStep as OnboardingStep) || !user) return

    setLoading(true)
    setCalibrating(true)

    const phases = [
      'Setting up your profile...',
      'Analyzing your health data...',
      'Creating your personalized plan...',
      'Almost done...',
      'Your profile is ready!'
    ]

    for (let i = 0; i < phases.length; i++) {
      setCalibrationText(phases[i])
      await new Promise(resolve => setTimeout(resolve, 700))
    }

    try {
      const conditionsToSave = [...medicalConditions]
      if (selectedCategory === 'female') {
        if (cycleRegularity) conditionsToSave.push(`Cycle: ${cycleRegularity}`)
        if (isPregnant) conditionsToSave.push(`Pregnancy: ${isPregnant}`)
      } else if (selectedCategory === 'mental') {
        if (stressLevel) conditionsToSave.push(`Stress: ${stressLevel}`)
        if (therapyHistory) conditionsToSave.push(`Therapy: ${therapyHistory}`)
      } else if (selectedCategory === 'child') {
        if (vaccinationStatus) conditionsToSave.push(`Vaccination: ${vaccinationStatus}`)
      }
      if (selectedCategory) {
        conditionsToSave.push(`Category: ${selectedCategory}`)
      }

      const profileData: Record<string, any> = {
        id: user.id,
        full_name: fullName,
        phone: phone,
        age: parseInt(age),
        gender,
        occupation: occupation || null,
        height: parseFloat(height),
        weight: parseFloat(weight),
        blood_group: bloodGroup,
        medical_conditions: conditionsToSave,
        current_medications: currentMedications,
        health_goals: healthGoals,
        onboarding_completed: true
      }

      // Add lifestyle fields only if shown
      if (showsLifestyleStep) {
        profileData.smoking = smoking
        profileData.alcohol = alcohol
        profileData.sleep_hours = parseFloat(sleepHours.toString())
        profileData.activity_level = activityLevel
      }

      const { error } = await supabase
        .from('profiles')
        .upsert(profileData)

      if (error) throw error

      // Create child profile and initial growth log if category is child
      if (selectedCategory === 'child') {
        const { data: childData, error: childErr } = await supabase
          .from('child_profiles')
          .insert({
            parent_id: user.id,
            name: childName || 'Child',
            dob: childDob || new Date().toISOString().split('T')[0],
            gender: childGender === 'Male' ? 'Male' : childGender === 'Female' ? 'Female' : 'Other'
          })
          .select()
          .single()

        if (childErr) throw childErr

        if (childData && height && weight) {
          const { error: logErr } = await supabase
            .from('child_growth_logs')
            .insert({
              child_id: childData.id,
              height: parseFloat(height),
              weight: parseFloat(weight)
            })
          if (logErr) throw logErr
        }
      }

      window.location.href = '/user/dashboard'
    } catch (err: any) {
      setCalibrating(false)
      setLoading(false)
      setErrors({ submit: err.message || 'Something went wrong. Please try again.' })
    }
  }

  // Sleep quality text
  const getSleepQualityText = (hours: number) => {
    if (hours < 5) return 'Too little'
    if (hours < 7) return 'Could be more'
    if (hours <= 9) return 'Great!'
    return 'A bit too much'
  }

  if (userLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 glass-card">
        <Loader2 className="w-10 h-10 animate-spin text-[var(--cyan)] mb-4" />
        <span className="text-[var(--text-muted)] font-medium text-base">Loading your profile...</span>
      </div>
    )
  }

  // Progress calculation (for the progress bar)
  const getProgressPercent = () => {
    if (step === 0) return 0
    const totalFormSteps = showsLifestyleStep ? 4 : 3
    const currentFormStep = step === 4 && !showsLifestyleStep ? 3 : step
    return ((currentFormStep) / totalFormSteps) * 100
  }

  return (
    <div className="relative">
      {/* Setup Overlay */}
      {calibrating && (
        <div className="fixed inset-0 z-50 bg-[#050B18] flex flex-col items-center justify-center p-6 backdrop-blur-xl">
          <div className="glow-orb glow-orb-cyan w-[300px] h-[300px] opacity-20 pointer-events-none" />
          <div className="relative flex flex-col items-center max-w-sm text-center">
            <div className="relative w-24 h-24 mb-8 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-4 border-[var(--cyan)]/10" />
              <div className="absolute inset-0 rounded-full border-4 border-t-transparent border-[var(--cyan)] animate-spin" />
              <Check className="w-8 h-8 text-[var(--cyan)]" />
            </div>

            <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-3">
              Setting Up Your Profile
            </h2>
            <p className="text-base text-[var(--cyan)] font-medium mb-6 animate-pulse">
              {calibrationText}
            </p>
            <div className="w-full bg-[#0D1626] h-2 rounded-full overflow-hidden border border-[#1E3A5F]/40 p-[1px]">
              <div className="bg-gradient-to-r from-[var(--cyan)] to-[var(--purple)] h-full rounded-full animate-progress-glow" style={{ width: '100%' }} />
            </div>
          </div>
        </div>
      )}

      {/* Main Card */}
      <div className="glass-card p-6 md:p-8 border border-[#1E3A5F]/50 shadow-[0_0_50px_rgba(0,212,255,0.03)] rounded-2xl relative overflow-hidden transition-all duration-300">
        
        {/* Corner indicators */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-[var(--cyan)]/25 rounded-tl-2xl pointer-events-none" />
        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-[var(--cyan)]/25 rounded-tr-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-[var(--cyan)]/25 rounded-bl-2xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-[var(--cyan)]/25 rounded-br-2xl pointer-events-none" />

        {/* Progress Bar - only show after category selection */}
        {step > 0 && (
          <div className="mb-8 md:mb-10">
            {/* Simple progress bar */}
            <div className="w-full bg-[#1E3A5F]/30 h-2.5 rounded-full overflow-hidden mb-4">
              <div
                className="bg-gradient-to-r from-[var(--cyan)] to-[var(--purple)] h-full rounded-full transition-all duration-500"
                style={{ width: `${getProgressPercent()}%` }}
              />
            </div>
            {/* Step labels */}
            <div className="flex justify-between">
              {getStepLabels().map((label, i) => {
                const stepNum = i + 1
                const actualStep = getActualStep(stepNum)
                const isActive = step === actualStep
                const isCompleted = step > actualStep || (step === 4 && !showsLifestyleStep && actualStep < 4)
                return (
                  <span key={i} className={`text-xs font-semibold transition-colors ${isActive ? 'text-[var(--cyan)]' : isCompleted ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}`}>
                    {label}
                  </span>
                )
              })}
            </div>
          </div>
        )}

        {/* Step Content */}
        <div className="min-h-[350px]">
          {/* Errors */}
          {errors.submit && (
            <div className="mb-6 p-4 rounded-xl border border-red-500/20 bg-red-500/10 text-red-400 text-sm flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{errors.submit}</span>
            </div>
          )}

          {/* STEP 0: CHOOSE YOUR CATEGORY */}
          {step === 0 && (
            <div className="space-y-6 animate-fade-in">
              <div className="text-center mb-8">
                <h2 className="text-2xl md:text-3xl font-bold text-[var(--text-primary)] mb-3">
                  Welcome to Praan 👋
                </h2>
                <p className="text-base text-[var(--text-muted)] max-w-md mx-auto">
                  What best describes your health focus? This helps us personalize your experience.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
                {categories.map((cat) => {
                  const Icon = cat.icon
                  const isSelected = selectedCategory === cat.id
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat.id)
                        if (cat.id === 'female') {
                          setGender('Female')
                        }
                      }}
                      className={`relative text-left p-6 rounded-2xl border-2 transition-all duration-300 cursor-pointer group active:scale-[0.98] ${
                        isSelected
                          ? `bg-gradient-to-br ${cat.gradient} ${cat.activeBorder} ${cat.glow}`
                          : `bg-[#0A1224]/40 border-[#1E3A5F]/50 hover:bg-[#111E35]/40 hover:border-[#1E3A5F]`
                      }`}>
                      <div className="flex items-start gap-4">
                        <div className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 border transition-all duration-300 ${
                          isSelected
                            ? 'bg-[#050B18] border-current'
                            : 'bg-[#0D1626] border-[#1E3A5F]/60 group-hover:border-[var(--cyan)]/40'
                        }`}>
                          <Icon className={`w-7 h-7 transition-transform group-hover:scale-110 ${
                            isSelected ? 'text-[var(--cyan)]' : 'text-[var(--text-muted)] group-hover:text-[var(--cyan)]'
                          }`} />
                        </div>
                        <div className="flex-1">
                          <p className={`text-lg font-bold transition-colors ${
                            isSelected ? 'text-[var(--text-primary)]' : 'text-[var(--text-primary)] group-hover:text-[var(--cyan)]'
                          }`}>
                            {cat.title}
                          </p>
                          <p className="text-sm text-[var(--text-muted)] mt-1 leading-relaxed">
                            {cat.description}
                          </p>
                        </div>
                      </div>
                      {/* Selected check */}
                      {isSelected && (
                        <div className="absolute top-3 right-3 w-7 h-7 rounded-full bg-[var(--cyan)] flex items-center justify-center">
                          <Check className="w-4 h-4 text-[#050B18] stroke-[3px]" />
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>
              {errors.category && <p className="text-sm text-red-400 text-center mt-2">{errors.category}</p>}
            </div>
          )}

          {/* STEP 1: ABOUT YOU */}
          {step === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <UserIcon className="w-6 h-6 text-[var(--cyan)]" />
                  <span>About You</span>
                </h2>
                <p className="text-base text-[var(--text-muted)] mt-1">
                  {selectedCategory === 'child' 
                    ? 'Tell us about yourself (the parent or guardian).'
                    : 'Tell us a little about yourself so we can help you better.'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Full name */}
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2">
                    Full Name
                  </label>
                  <div className="relative">
                    <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-muted)]" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      className={`input-field pl-12 text-base py-3.5 ${errors.fullName ? 'border-red-500/40 focus:border-red-500' : ''}`}
                    />
                  </div>
                  {errors.fullName && <p className="text-sm text-red-400 mt-1.5">{errors.fullName}</p>}
                </div>

                {/* Age */}
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2">
                    {selectedCategory === 'child' ? 'Your Age (Parent)' : 'Your Age'}
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-muted)]" />
                    <input
                      type="number"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="e.g. 35"
                      className={`input-field pl-12 text-base py-3.5 ${errors.age ? 'border-red-500/40 focus:border-red-500' : ''}`}
                    />
                  </div>
                  {errors.age && <p className="text-sm text-red-400 mt-1.5">{errors.age}</p>}
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Activity className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-muted)]" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. +91 98765 43210"
                      className={`input-field pl-12 text-base py-3.5 ${errors.phone ? 'border-red-500/40 focus:border-red-500' : ''}`}
                    />
                  </div>
                  {errors.phone && <p className="text-sm text-red-400 mt-1.5">{errors.phone}</p>}
                </div>

                {/* Occupation */}
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2">
                    Occupation <span className="text-[var(--text-muted)] font-normal">(Optional)</span>
                  </label>
                  <div className="relative">
                    <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-muted)]" />
                    <input
                      type="text"
                      value={occupation}
                      onChange={(e) => setOccupation(e.target.value)}
                      placeholder="e.g. Teacher, Engineer"
                      className="input-field pl-12 text-base py-3.5"
                    />
                  </div>
                </div>
              </div>

              {/* Gender */}
              <div>
                <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-3">
                  Gender
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {(['Male', 'Female', 'Non-binary', 'Prefer not to say'] as const).map((g) => {
                    const active = gender === g
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGender(g)}
                        className={`py-3.5 px-4 rounded-xl border font-medium text-sm transition-all duration-300 cursor-pointer active:scale-95 ${
                          active
                            ? 'bg-[#0D1626] border-[var(--cyan)] text-[var(--cyan)] shadow-[0_0_15px_rgba(0,212,255,0.15)]'
                            : 'bg-[#0A1224]/40 border-[#1E3A5F]/60 text-[var(--text-muted)] hover:bg-[#111E35]/40 hover:border-[#00D4FF]/30'
                        }`}>
                        {g}
                      </button>
                    )
                  })}
                </div>
                {errors.gender && <p className="text-sm text-red-400 mt-1.5">{errors.gender}</p>}
              </div>
            </div>
          )}

          {/* STEP 2: HEALTH DETAILS */}
          {step === 2 && (
            <div className="space-y-6 animate-fade-in">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <Activity className="w-6 h-6 text-[var(--cyan)]" />
                  <span>
                    {selectedCategory === 'child' ? "Your Child's Health Details" : 'Your Health Details'}
                  </span>
                </h2>
                <p className="text-base text-[var(--text-muted)] mt-1">
                  {selectedCategory === 'child'
                    ? "Enter your child's basic health information."
                    : 'This helps us understand your current health better.'}
                </p>
              </div>

              {/* Child-specific: Name, Gender, Date of Birth, Vaccination */}
              {selectedCategory === 'child' && (
                <div className="space-y-5 mb-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2">
                        Child&apos;s Full Name
                      </label>
                      <input
                        type="text"
                        value={childName}
                        onChange={(e) => setChildName(e.target.value)}
                        placeholder="e.g. Aarav"
                        className={`input-field text-base py-3.5 ${errors.childName ? 'border-red-500/40 focus:border-red-500' : ''}`}
                      />
                      {errors.childName && <p className="text-sm text-red-400 mt-1.5">{errors.childName}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2">
                        Child&apos;s Date of Birth
                      </label>
                      <input
                        type="date"
                        value={childDob}
                        onChange={(e) => setChildDob(e.target.value)}
                        className={`input-field text-base py-3.5 ${errors.childDob ? 'border-red-500/40 focus:border-red-500' : ''}`}
                      />
                      {errors.childDob && <p className="text-sm text-red-400 mt-1.5">{errors.childDob}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2">
                        Child&apos;s Gender
                      </label>
                      <div className="flex gap-2">
                        {(['Male', 'Female', 'Other'] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setChildGender(opt)}
                            className={`flex-1 py-3 px-3 rounded-xl border text-sm font-medium transition-all duration-300 cursor-pointer active:scale-95 ${
                              childGender === opt
                                ? 'bg-[#0D1626] border-[var(--cyan)] text-[var(--cyan)] shadow-[0_0_12px_rgba(0,212,255,0.12)]'
                                : 'bg-[#0A1224]/40 border-[#1E3A5F]/60 text-[var(--text-muted)] hover:bg-[#111E35]/40'
                            }`}>
                            {opt}
                          </button>
                        ))}
                      </div>
                      {errors.childGender && <p className="text-sm text-red-400 mt-1.5">{errors.childGender}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2">
                        Vaccination Status
                      </label>
                      <div className="flex gap-2">
                        {(['Up to date', 'Partially done', 'Not started'] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setVaccinationStatus(opt)}
                            className={`flex-1 py-3 px-3 rounded-xl border text-sm font-medium transition-all duration-300 cursor-pointer active:scale-95 ${
                              vaccinationStatus === opt
                                ? 'bg-[#0D1626] border-[var(--cyan)] text-[var(--cyan)] shadow-[0_0_12px_rgba(0,212,255,0.12)]'
                                : 'bg-[#0A1224]/40 border-[#1E3A5F]/60 text-[var(--text-muted)] hover:bg-[#111E35]/40'
                            }`}>
                            {opt}
                          </button>
                        ))}
                      </div>
                      {errors.vaccinationStatus && <p className="text-sm text-red-400 mt-1.5">{errors.vaccinationStatus}</p>}
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {/* Height */}
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2">
                    {selectedCategory === 'child' ? "Child's Height (cm)" : "Height (cm)"}
                  </label>
                  <input
                    type="number"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    placeholder={selectedCategory === 'child' ? "e.g. 95" : "e.g. 170"}
                    className={`input-field text-base py-3.5 ${errors.height ? 'border-red-500/40 focus:border-red-500' : ''}`}
                  />
                  {errors.height && <p className="text-sm text-red-400 mt-1.5">{errors.height}</p>}
                </div>

                {/* Weight */}
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2">
                    {selectedCategory === 'child' ? "Child's Weight (kg)" : "Weight (kg)"}
                  </label>
                  <input
                    type="number"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder={selectedCategory === 'child' ? "e.g. 14" : "e.g. 65"}
                    className={`input-field text-base py-3.5 ${errors.weight ? 'border-red-500/40 focus:border-red-500' : ''}`}
                  />
                  {errors.weight && <p className="text-sm text-red-400 mt-1.5">{errors.weight}</p>}
                </div>

                {/* Blood Group */}
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2">
                    {selectedCategory === 'child' ? "Child's Blood Group" : "Blood Group"}
                  </label>
                  <select
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value as any)}
                    className={`input-field pr-8 appearance-none cursor-pointer text-base py-3.5 ${errors.bloodGroup ? 'border-red-500/40 focus:border-red-500' : ''}`}
                    style={{ backgroundPosition: 'right 12px center', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%238BA3C7'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`, backgroundSize: '16px', backgroundRepeat: 'no-repeat' }}>
                    <option value="" disabled className="bg-[#050B18]">Select Blood Group</option>
                    {(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const).map((group) => (
                      <option key={group} value={group} className="bg-[#0D1626] text-[var(--text-primary)]">
                        {group}
                      </option>
                    ))}
                  </select>
                  {errors.bloodGroup && <p className="text-sm text-red-400 mt-1.5">{errors.bloodGroup}</p>}
                </div>
              </div>

              {/* Female-specific fields */}
              {selectedCategory === 'female' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2.5">
                      Menstrual Cycle
                    </label>
                    <div className="flex gap-2">
                      {(['Regular', 'Irregular', 'Not sure'] as const).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setCycleRegularity(opt)}
                          className={`flex-1 py-3 px-3 rounded-xl border text-sm font-medium transition-all duration-300 cursor-pointer active:scale-95 ${
                            cycleRegularity === opt
                              ? 'bg-[#0D1626] border-[var(--cyan)] text-[var(--cyan)] shadow-[0_0_12px_rgba(0,212,255,0.12)]'
                              : 'bg-[#0A1224]/40 border-[#1E3A5F]/60 text-[var(--text-muted)] hover:bg-[#111E35]/40'
                          }`}>
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2.5">
                      Pregnancy Status
                    </label>
                    <div className="flex gap-2">
                      {(['No', 'Yes', 'Trying'] as const).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setIsPregnant(opt)}
                          className={`flex-1 py-3 px-3 rounded-xl border text-sm font-medium transition-all duration-300 cursor-pointer active:scale-95 ${
                            isPregnant === opt
                              ? 'bg-[#0D1626] border-[var(--cyan)] text-[var(--cyan)] shadow-[0_0_12px_rgba(0,212,255,0.12)]'
                              : 'bg-[#0A1224]/40 border-[#1E3A5F]/60 text-[var(--text-muted)] hover:bg-[#111E35]/40'
                          }`}>
                          {opt === 'Trying' ? 'Trying to conceive' : opt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Mental Health specific fields */}
              {selectedCategory === 'mental' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2.5">
                      How stressed do you usually feel?
                    </label>
                    <div className="flex gap-2 flex-wrap">
                      {(['Low', 'Medium', 'High', 'Very High'] as const).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setStressLevel(opt)}
                          className={`flex-1 min-w-[80px] py-3 px-3 rounded-xl border text-sm font-medium transition-all duration-300 cursor-pointer active:scale-95 ${
                            stressLevel === opt
                              ? 'bg-[#0D1626] border-[var(--cyan)] text-[var(--cyan)] shadow-[0_0_12px_rgba(0,212,255,0.12)]'
                              : 'bg-[#0A1224]/40 border-[#1E3A5F]/60 text-[var(--text-muted)] hover:bg-[#111E35]/40'
                          }`}>
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2.5">
                      Have you tried therapy before?
                    </label>
                    <div className="flex gap-2">
                      {(['Never', 'Currently', 'Previously'] as const).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setTherapyHistory(opt)}
                          className={`flex-1 py-3 px-3 rounded-xl border text-sm font-medium transition-all duration-300 cursor-pointer active:scale-95 ${
                            therapyHistory === opt
                              ? 'bg-[#0D1626] border-[var(--cyan)] text-[var(--cyan)] shadow-[0_0_12px_rgba(0,212,255,0.12)]'
                              : 'bg-[#0A1224]/40 border-[#1E3A5F]/60 text-[var(--text-muted)] hover:bg-[#111E35]/40'
                          }`}>
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Medical Conditions */}
              <div>
                <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2.5">
                  {selectedCategory === 'child' ? "Child's Health Conditions" : 
                   selectedCategory === 'mental' ? 'Any conditions you experience' : 
                   'Existing Health Conditions'}
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {getAvailableConditions().map((condition) => {
                    const active = medicalConditions.includes(condition)
                    return (
                      <button
                        key={condition}
                        type="button"
                        onClick={() => toggleCondition(condition)}
                        className={`py-2.5 px-4 rounded-full border text-sm font-medium transition-all duration-300 cursor-pointer active:scale-95 ${
                          active
                            ? 'bg-[var(--cyan)] border-[var(--cyan)] text-[#050B18] shadow-[0_0_12px_rgba(0,212,255,0.25)]'
                            : 'bg-[#0A1224]/40 border-[#1E3A5F]/60 text-[var(--text-muted)] hover:bg-[#111E35]/40 hover:border-[#00D4FF]/30'
                        }`}>
                        {condition}
                      </button>
                    )
                  })}
                </div>
                {errors.medicalConditions && <p className="text-sm text-red-400 mt-1.5">{errors.medicalConditions}</p>}
              </div>

              {/* Medications */}
              <div>
                <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2.5">
                  Current Medications
                </label>
                <div className="flex gap-2 mb-3 max-w-md">
                  <input
                    type="text"
                    value={medicationInput}
                    onChange={(e) => setMedicationInput(e.target.value)}
                    onKeyPress={handleMedicationKeyPress}
                    placeholder="Type medication name, press Enter to add"
                    className="input-field text-base py-3"
                  />
                  <button
                    type="button"
                    onClick={addMedication}
                    className="px-4 rounded-xl bg-[#0D1626] border border-[#1E3A5F] hover:border-[var(--cyan)]/40 hover:bg-[#111E35] text-[var(--cyan)] transition-all duration-300 flex items-center justify-center cursor-pointer">
                    <Plus className="w-5 h-5" />
                  </button>
                </div>

                {currentMedications.length > 0 ? (
                  <div className="flex flex-wrap gap-2 p-3 rounded-xl border border-[#1E3A5F]/40 bg-[#0A1224]/20">
                    {currentMedications.map((med, idx) => (
                      <div
                        key={idx}
                        className="py-2 pl-3 pr-2 rounded-lg bg-[#0D1626] border border-[#1E3A5F]/80 text-sm font-medium text-[var(--text-primary)] flex items-center gap-2 animate-scale-in">
                        <span>{med}</span>
                        <button
                          type="button"
                          onClick={() => removeMedication(idx)}
                          className="w-5 h-5 rounded-md flex items-center justify-center hover:bg-red-500/20 text-[var(--text-muted)] hover:text-red-400 transition-colors cursor-pointer">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[var(--text-muted)] italic">
                    No medications added yet.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: DAILY HABITS (only for lifestyle & female) */}
          {step === 3 && showsLifestyleStep && (
            <div className="space-y-6 animate-fade-in">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-[var(--cyan)]" />
                  <span>Your Daily Habits</span>
                </h2>
                <p className="text-base text-[var(--text-muted)] mt-1">
                  Tell us about your daily routine so we can give better suggestions.
                </p>
              </div>

              {/* Sleep slider */}
              <div className="bg-[#0A1224]/30 border border-[#1E3A5F]/30 p-5 rounded-2xl">
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-semibold text-[var(--text-secondary)]">
                    How many hours do you sleep?
                  </label>
                  <span className="text-lg font-bold text-[var(--cyan)]">
                    {sleepHours} hours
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
                  <span className="text-xs text-[var(--text-muted)]">3 hours</span>
                  <span className={`text-sm font-semibold ${sleepHours >= 7 && sleepHours <= 9 ? 'text-[var(--success)]' : 'text-orange-400'}`}>
                    {getSleepQualityText(sleepHours)}
                  </span>
                  <span className="text-xs text-[var(--text-muted)]">12 hours</span>
                </div>
              </div>

              {/* Smoking & Alcohol */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2.5">
                    Do you smoke?
                  </label>
                  <div className="flex gap-2">
                    {(['Never', 'Former', 'Current'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setSmoking(opt)}
                        className={`flex-1 py-3.5 px-3 rounded-xl border text-sm font-medium transition-all duration-300 cursor-pointer active:scale-95 ${
                          smoking === opt
                            ? 'bg-[#0D1626] border-[var(--cyan)] text-[var(--cyan)] shadow-[0_0_12px_rgba(0,212,255,0.12)]'
                            : 'bg-[#0A1224]/40 border-[#1E3A5F]/60 text-[var(--text-muted)] hover:bg-[#111E35]/40 hover:border-[#00D4FF]/30'
                        }`}>
                        {opt === 'Former' ? 'Used to' : opt}
                      </button>
                    ))}
                  </div>
                  {errors.smoking && <p className="text-sm text-red-400 mt-1.5">{errors.smoking}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-2.5">
                    Do you drink alcohol?
                  </label>
                  <div className="flex gap-2">
                    {(['Never', 'Occasional', 'Regular'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAlcohol(opt)}
                        className={`flex-1 py-3.5 px-3 rounded-xl border text-sm font-medium transition-all duration-300 cursor-pointer active:scale-95 ${
                          alcohol === opt
                            ? 'bg-[#0D1626] border-[var(--cyan)] text-[var(--cyan)] shadow-[0_0_12px_rgba(0,212,255,0.12)]'
                            : 'bg-[#0A1224]/40 border-[#1E3A5F]/60 text-[var(--text-muted)] hover:bg-[#111E35]/40 hover:border-[#00D4FF]/30'
                        }`}>
                        {opt === 'Occasional' ? 'Sometimes' : opt}
                      </button>
                    ))}
                  </div>
                  {errors.alcohol && <p className="text-sm text-red-400 mt-1.5">{errors.alcohol}</p>}
                </div>
              </div>

              {/* Activity Level */}
              <div>
                <label className="block text-sm font-semibold text-[var(--text-secondary)] mb-3">
                  How active are you?
                </label>
                <div className="space-y-2.5">
                  {activityOptions.map((opt) => {
                    const active = activityLevel === opt.value
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setActivityLevel(opt.value as any)}
                        className={`w-full text-left p-4 rounded-xl border transition-all duration-300 cursor-pointer flex items-center justify-between gap-4 group ${
                          active
                            ? 'bg-[#0D1626] border-[var(--cyan)] text-[var(--text-primary)] shadow-[0_0_15px_rgba(0,212,255,0.1)]'
                            : 'bg-[#0A1224]/40 border-[#1E3A5F]/60 text-[var(--text-muted)] hover:bg-[#111E35]/40 hover:border-[#00D4FF]/30'
                        }`}>
                        <div className="space-y-0.5">
                          <p className={`text-sm font-bold transition-colors ${active ? 'text-[var(--cyan)]' : 'text-[var(--text-primary)] group-hover:text-[var(--cyan)]'}`}>
                            {opt.title}
                          </p>
                          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                            {opt.description}
                          </p>
                        </div>
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${active ? 'border-[var(--cyan)] bg-[var(--cyan)]/10 text-[var(--cyan)]' : 'border-[#1E3A5F]/80 text-transparent'}`}>
                          <Check className="w-4 h-4 stroke-[3px]" />
                        </div>
                      </button>
                    )
                  })}
                </div>
                {errors.activityLevel && <p className="text-sm text-red-400 mt-1.5">{errors.activityLevel}</p>}
              </div>
            </div>
          )}

          {/* STEP 4 (or 3 for child/mental): YOUR GOALS */}
          {((step === 4) || (step === 3 && !showsLifestyleStep)) && step !== 3 && (
            <div className="space-y-6 animate-fade-in">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <Heart className="w-6 h-6 text-[var(--cyan)]" />
                  <span>Your Health Goals</span>
                </h2>
                <p className="text-base text-[var(--text-muted)] mt-1">
                  What would you like to focus on? Select one or more goals.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {getGoalOptions().map((opt) => {
                  const active = healthGoals.includes(opt.id)
                  const Icon = opt.icon
                  
                  let activeStyle = 'border-[#00D4FF]/40 bg-[#00D4FF]/5 shadow-[0_0_15px_rgba(0,212,255,0.12)]'
                  if (opt.color === 'purple') activeStyle = 'border-[#6C63FF]/40 bg-[#6C63FF]/5 shadow-[0_0_15px_rgba(108,99,255,0.12)]'
                  if (opt.color === 'success') activeStyle = 'border-[#00E5A0]/40 bg-[#00E5A0]/5 shadow-[0_0_15px_rgba(0,229,160,0.12)]'
                  if (opt.color === 'warning') activeStyle = 'border-[#FFB347]/40 bg-[#FFB347]/5 shadow-[0_0_15px_rgba(255,179,71,0.12)]'
                  if (opt.color === 'danger') activeStyle = 'border-[#FF4D6D]/40 bg-[#FF4D6D]/5 shadow-[0_0_15px_rgba(255,77,109,0.12)]'

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleGoal(opt.id)}
                      className={`text-left p-5 rounded-2xl border-2 transition-all duration-300 cursor-pointer flex gap-4 group active:scale-[0.98] ${
                        active
                          ? activeStyle
                          : 'bg-[#0A1224]/40 border-[#1E3A5F]/50 text-[var(--text-muted)] hover:bg-[#111E35]/40 hover:border-[#1E3A5F]'
                      }`}>
                      
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border transition-all duration-300 ${
                        active 
                          ? 'bg-[#050B18] border-current'
                          : 'bg-[#0D1626] border-[#1E3A5F]/60 group-hover:border-[#00D4FF]/40 group-hover:text-[var(--cyan)]'
                      }`}>
                        <Icon className={`w-6 h-6 transition-transform group-hover:scale-110 ${active ? 'text-[var(--cyan)]' : ''}`} />
                      </div>

                      <div className="space-y-1">
                        <p className={`text-base font-bold transition-colors ${active ? 'text-[var(--text-primary)]' : 'text-[var(--text-primary)] group-hover:text-[var(--cyan)]'}`}>
                          {opt.title}
                        </p>
                        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                          {opt.description}
                        </p>
                      </div>

                      {active && (
                        <div className="ml-auto self-center">
                          <div className="w-7 h-7 rounded-full bg-[var(--cyan)] flex items-center justify-center">
                            <Check className="w-4 h-4 text-[#050B18] stroke-[3px]" />
                          </div>
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>
              {errors.healthGoals && <p className="text-sm text-red-400 mt-1.5">{errors.healthGoals}</p>}
            </div>
          )}

          {/* Goals step for non-lifestyle (step 4 is shown via step === 4 above, 
               but when child/mental skip step 3, step goes directly to 4) */}
        </div>

        {/* Bottom Actions */}
        <div className="mt-8 pt-6 border-t border-[#1E3A5F]/30 flex items-center justify-between">
          <button
            type="button"
            onClick={prevStep}
            disabled={step === 0 || loading}
            className="flex items-center gap-2 py-3 px-5 rounded-xl border border-[#1E3A5F] bg-[#0A1224]/40 hover:bg-[#111E35] text-[var(--text-primary)] font-semibold text-sm transition-all cursor-pointer active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed">
            <ChevronLeft className="w-5 h-5" />
            <span>Back</span>
          </button>

          {!isLastStep ? (
            <button
              type="button"
              onClick={nextStep}
              className="btn-primary py-3 px-6 flex items-center gap-2 text-sm font-bold cursor-pointer active:scale-95">
              <span>Continue</span>
              <ChevronRight className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="btn-primary py-3.5 px-8 flex items-center gap-2.5 text-sm font-bold cursor-pointer active:scale-95 bg-gradient-to-r from-[var(--cyan)] to-[var(--purple)] shadow-[0_0_25px_rgba(0,212,255,0.2)] hover:shadow-[0_0_35px_rgba(0,212,255,0.35)]">
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Setting up...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Complete Setup</span>
                </>
              )}
            </button>
          )}
        </div>

      </div>
    </div>
  )
}
