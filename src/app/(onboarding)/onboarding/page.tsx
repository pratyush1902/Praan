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
  Activity,
  Heart,
  Moon,
  Sparkles,
  Baby,
  Brain,
  Loader2,
  Calendar,
  User,
  Scale,
  Dumbbell
} from 'lucide-react'

type HealthCategory = 'child' | 'female' | 'lifestyle' | 'mental' | ''

export default function OnboardingPage() {
  const router = useRouter()
  const supabase = createClient()
  const { user, profile, loading: userLoading } = useUser()

  // Category & Question Index
  const [selectedCategory, setSelectedCategory] = useState<HealthCategory>('')
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0)
  const [loading, setLoading] = useState(false)
  const [calibrating, setCalibrating] = useState(false)
  const [calibrationText, setCalibrationText] = useState('Setting up...')

  // Answer States
  const [fullName, setFullName] = useState('')
  const [age, setAge] = useState('')
  const [gender, setGender] = useState<'Male' | 'Female' | 'Non-binary' | 'Prefer not to say' | ''>('')
  const [phone, setPhone] = useState('')
  
  // Lifestyle & Common
  const [height, setHeight] = useState('')
  const [weight, setWeight] = useState('')
  const [activityLevel, setActivityLevel] = useState<'Sedentary' | 'Light' | 'Moderate' | 'Active' | 'Very Active' | ''>('')
  const [healthGoals, setHealthGoals] = useState<string[]>([])
  
  // Mental Health
  const [stressLevel, setStressLevel] = useState<'Low' | 'Medium' | 'High' | 'Very High' | ''>('')
  const [sleepQuality, setSleepQuality] = useState<'Poor' | 'Fair' | 'Good' | 'Excellent' | ''>('')
  const [mentalGoal, setMentalGoal] = useState('')
  const [moodFrequency, setMoodFrequency] = useState<'Daily' | 'Weekly' | 'Occasionally' | ''>('')

  // Female Health
  const [lastPeriodDate, setLastPeriodDate] = useState('')
  const [cycleLength, setCycleLength] = useState('28')
  const [pregnancyPlanning, setPregnancyPlanning] = useState<'Yes' | 'No' | ''>('')
  const [femaleSymptoms, setFemaleSymptoms] = useState<string[]>([])

  // Pediatric Care
  const [childName, setChildName] = useState('')
  const [childDob, setChildDob] = useState('')
  const [childGender, setChildGender] = useState<'Male' | 'Female' | 'Other' | ''>('')
  const [vaccinationStatus, setVaccinationStatus] = useState<'Up to date' | 'Partially done' | 'Not started' | ''>('')

  const [validationError, setValidationError] = useState('')

  // Pre-fill user details
  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '')
      setPhone(profile.phone || '')
    } else if (user?.user_metadata) {
      setFullName(user.user_metadata.full_name || '')
    }
  }, [profile, user])

  // Category Configuration
  const categories = [
    {
      id: 'lifestyle' as HealthCategory,
      title: 'General Lifestyle',
      description: 'Log steps, hydration, sleep, weight, and general metabolic wellness.',
      icon: Activity,
      color: 'var(--success)',
      glow: 'var(--success-glow)',
      bg: 'linear-gradient(135deg, rgba(0, 229, 160, 0.15) 0%, rgba(0, 229, 160, 0.02) 100%)'
    },
    {
      id: 'female' as HealthCategory,
      title: "Women's Health",
      description: 'Track cycles, symptoms, fertility, and reproductive health forecasts.',
      icon: Heart,
      color: 'var(--rose)',
      glow: 'var(--rose-glow)',
      bg: 'linear-gradient(135deg, rgba(255, 75, 120, 0.15) 0%, rgba(255, 75, 120, 0.02) 100%)'
    },
    {
      id: 'mental' as HealthCategory,
      title: 'Mental Wellness',
      description: 'Monitor mood logs, manage stress, and do interactive breathing guides.',
      icon: Brain,
      color: 'var(--purple)',
      glow: 'var(--purple-glow)',
      bg: 'linear-gradient(135deg, rgba(108, 99, 255, 0.15) 0%, rgba(108, 99, 255, 0.02) 100%)'
    },
    {
      id: 'child' as HealthCategory,
      title: 'Pediatric Care',
      description: 'Track your child’s height and weight growth progress and vaccination plans.',
      icon: Baby,
      color: 'var(--cyan)',
      glow: 'var(--cyan-glow)',
      bg: 'linear-gradient(135deg, rgba(0, 212, 255, 0.15) 0%, rgba(0, 212, 255, 0.02) 100%)'
    }
  ]

  // Questions definitions based on category
  const getQuestions = () => {
    switch (selectedCategory) {
      case 'female':
        return [
          { id: 'name_age', type: 'name_age', title: 'Let’s start with you', desc: 'Tell us a bit about yourself.' },
          { id: 'cycle_basics', type: 'cycle_basics', title: 'Your Cycle Details', desc: 'Help us calculate your cycle forecasts.' },
          { id: 'pregnancy', type: 'pregnancy', title: 'Pregnancy Planning', desc: 'Are you planning or trying to conceive?' },
          { id: 'symptoms', type: 'symptoms', title: 'Common Symptoms', desc: 'Select symptoms you frequently notice.' },
          { id: 'goals', type: 'goals', title: 'Your Wellness Goals', desc: 'What do you wish to focus on?' }
        ]
      case 'child':
        return [
          { id: 'name_phone', type: 'name_phone', title: 'Welcome to Pediatric Care', desc: 'We need your details first as a parent.' },
          { id: 'child_basics', type: 'child_basics', title: 'Your Child’s Details', desc: 'Introduce us to your child.' },
          { id: 'child_metrics', type: 'child_metrics', title: 'Child growth indicators', desc: 'What are their current measurements?' },
          { id: 'vaccination', type: 'vaccination', title: 'Immunization Tracker', desc: 'What is their current vaccination status?' },
          { id: 'child_goals', type: 'child_goals', title: 'Growth Goals', desc: 'What goals should we target?' }
        ]
      case 'mental':
        return [
          { id: 'name_phone', type: 'name_phone', title: 'Mindfulness & Peace', desc: 'Tell us your contact details to begin.' },
          { id: 'mental_state', type: 'mental_state', title: 'Current Stress & Sleep', desc: 'How have you been feeling lately?' },
          { id: 'mental_goal', type: 'mental_goal', title: 'Primary Mindfulness Goal', desc: 'What would you like to achieve?' },
          { id: 'mood_freq', type: 'mood_freq', title: 'Check-in Routine', desc: 'How often would you like to track your mood?' }
        ]
      case 'lifestyle':
      default:
        return [
          { id: 'name_age', type: 'name_age', title: 'Welcome to Praan Wellness', desc: 'Let’s set up your profile.' },
          { id: 'lifestyle_metrics', type: 'lifestyle_metrics', title: 'Health Metrics', desc: 'Enter your height and weight measurements.' },
          { id: 'activity', type: 'activity', title: 'Physical Activity', desc: 'How active is your lifestyle?' },
          { id: 'goals', type: 'goals', title: 'Health Targets', desc: 'Choose what you want to achieve.' }
        ]
    }
  }

  const questions = getQuestions()
  const totalQuestions = questions.length

  const validateCurrentQuestion = () => {
    setValidationError('')
    const q = questions[currentQuestionIdx]
    if (!q) return true

    if (q.type === 'name_age') {
      if (!fullName.trim()) {
        setValidationError('Please enter your full name')
        return false
      }
      if (!age || parseInt(age) < 1 || parseInt(age) > 120) {
        setValidationError('Please enter a valid age (1 - 120)')
        return false
      }
      if (!gender) {
        setValidationError('Please select a gender')
        return false
      }
    }

    if (q.type === 'name_phone') {
      if (!fullName.trim()) {
        setValidationError('Please enter your full name')
        return false
      }
      if (!phone.trim()) {
        setValidationError('Please enter your phone number')
        return false
      }
    }

    if (q.type === 'cycle_basics') {
      if (!lastPeriodDate) {
        setValidationError('Please pick the start date of your last period')
        return false
      }
      if (!cycleLength || parseInt(cycleLength) < 15 || parseInt(cycleLength) > 50) {
        setValidationError('Please enter a cycle length between 15 and 50 days')
        return false
      }
    }

    if (q.type === 'pregnancy') {
      if (!pregnancyPlanning) {
        setValidationError('Please select an option')
        return false
      }
    }

    if (q.type === 'child_basics') {
      if (!childName.trim()) {
        setValidationError('Please enter child’s name')
        return false
      }
      if (!childDob) {
        setValidationError('Please enter date of birth')
        return false
      }
      if (!childGender) {
        setValidationError('Please select child’s gender')
        return false
      }
    }

    if (q.type === 'child_metrics') {
      if (!height || parseFloat(height) < 30 || parseFloat(height) > 200) {
        setValidationError('Please enter height between 30 and 200 cm')
        return false
      }
      if (!weight || parseFloat(weight) < 1 || parseFloat(weight) > 100) {
        setValidationError('Please enter weight between 1 and 100 kg')
        return false
      }
    }

    if (q.type === 'lifestyle_metrics') {
      if (!height || parseFloat(height) < 50 || parseFloat(height) > 250) {
        setValidationError('Please enter height between 50 and 250 cm')
        return false
      }
      if (!weight || parseFloat(weight) < 10 || parseFloat(weight) > 300) {
        setValidationError('Please enter weight between 10 and 300 kg')
        return false
      }
    }

    if (q.type === 'activity') {
      if (!activityLevel) {
        setValidationError('Please select an activity level')
        return false
      }
    }

    if (q.type === 'vaccination') {
      if (!vaccinationStatus) {
        setValidationError('Please select vaccination status')
        return false
      }
    }

    if (q.type === 'mental_state') {
      if (!stressLevel) {
        setValidationError('Please select a stress level')
        return false
      }
      if (!sleepQuality) {
        setValidationError('Please select your sleep quality')
        return false
      }
    }

    if (q.type === 'mental_goal') {
      if (!mentalGoal) {
        setValidationError('Please select a goal')
        return false
      }
    }

    if (q.type === 'mood_freq') {
      if (!moodFrequency) {
        setValidationError('Please select mood check-in frequency')
        return false
      }
    }

    if (q.type === 'goals' || q.type === 'child_goals') {
      if (healthGoals.length === 0) {
        setValidationError('Please choose at least one goal')
        return false
      }
    }

    return true
  }

  const handleNext = async () => {
    if (!validateCurrentQuestion()) return

    if (currentQuestionIdx < totalQuestions - 1) {
      setCurrentQuestionIdx(currentQuestionIdx + 1)
    } else {
      await handleSubmit()
    }
  }

  const handleBack = () => {
    setValidationError('')
    if (currentQuestionIdx > 0) {
      setCurrentQuestionIdx(currentQuestionIdx - 1)
    } else {
      setSelectedCategory('')
    }
  }

  const handleSubmit = async () => {
    if (!user) return
    setLoading(true)
    setCalibrating(true)

    const phases = [
      'Creating your secure profile...',
      'Analyzing lifestyle metrics...',
      'Generating focus dashboard...',
      'Calibrating wellness indicators...',
      'Your workspace is ready!'
    ]

    for (let i = 0; i < phases.length; i++) {
      setCalibrationText(phases[i])
      await new Promise(resolve => setTimeout(resolve, 800))
    }

    try {
      const conditionsToSave = []
      
      if (selectedCategory === 'female') {
        conditionsToSave.push(`Pregnancy: ${pregnancyPlanning}`)
        femaleSymptoms.forEach(s => conditionsToSave.push(`Symptom: ${s}`))
      } else if (selectedCategory === 'mental') {
        conditionsToSave.push(`Stress: ${stressLevel}`)
        conditionsToSave.push(`Sleep Quality: ${sleepQuality}`)
        conditionsToSave.push(`Mood Tracker: ${moodFrequency}`)
      } else if (selectedCategory === 'child') {
        conditionsToSave.push(`Vaccination: ${vaccinationStatus}`)
      }
      
      if (selectedCategory) {
        conditionsToSave.push(`Category: ${selectedCategory}`)
      }

      const parsedAge = age ? parseInt(age) : 30

      const profileData: Record<string, any> = {
        id: user.id,
        full_name: fullName,
        phone: phone || null,
        age: parsedAge,
        gender: gender || 'Prefer not to say',
        height: height ? parseFloat(height) : null,
        weight: weight ? parseFloat(weight) : null,
        medical_conditions: conditionsToSave,
        health_goals: selectedCategory === 'mental' ? [mentalGoal] : healthGoals,
        health_category: selectedCategory,
        onboarding_completed: true
      }

      if (selectedCategory === 'lifestyle' || selectedCategory === 'female') {
        profileData.activity_level = activityLevel || 'Moderate'
        profileData.sleep_hours = 8
      }

      const { error } = await supabase
        .from('profiles')
        .upsert(profileData)

      if (error) throw error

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

      // Successful completion -> redirect
      window.location.href = '/user/dashboard'
    } catch (err: any) {
      setCalibrating(false)
      setLoading(false)
      setValidationError(err.message || 'Error occurred while saving data.')
    }
  }

  if (userLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#e5edf4]/20">
        <Loader2 className="w-12 h-12 animate-spin text-sky-700 mb-4" />
        <span className="text-sm font-medium text-slate-500">Loading your session...</span>
      </div>
    )
  }

  // Setup Calibration View
  if (calibrating) {
    return (
      <div className="fixed inset-0 z-50 bg-[#e5edf4]/20 flex flex-col items-center justify-center p-6">
        <div className="relative flex flex-col items-center max-w-sm text-center">
          <div className="relative w-24 h-24 mb-8 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-4 border-sky-200/20" />
            <div className="absolute inset-0 rounded-full border-4 border-t-transparent border-sky-600 animate-spin" />
            <Check className="w-8 h-8 text-sky-700" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-3">Initializing Praan</h2>
          <p className="text-base text-sky-700 font-medium mb-6 animate-pulse">{calibrationText}</p>
        </div>
      </div>
    )
  }

  // Phase 1: Category Selection (Initial Screening)
  if (!selectedCategory) {
    return (
      <div className="min-h-screen bg-[#e5edf4]/20 py-16 px-4 flex flex-col justify-center items-center relative overflow-hidden">
        <div className="absolute top-[-20%] left-[-20%] w-[500px] h-[500px] bg-[var(--cyan)]/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-[-20%] right-[-20%] w-[500px] h-[500px] bg-[var(--purple)]/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-4xl w-full text-center mb-12 relative z-10">
          <span className="text-xs uppercase tracking-widest text-sky-700 font-bold mb-3 block">Welcome to Praan</span>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
            Select your health focus
          </h1>
          <p className="text-base text-slate-500 max-w-xl mx-auto">
            Choose the category that matches your primary wellness target today. You can customize details later.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl w-full relative z-10 px-2">
          {categories.map((cat) => {
            const Icon = cat.icon
            return (
              <div
                key={cat.id}
                onClick={() => {
                  setSelectedCategory(cat.id)
                  setCurrentQuestionIdx(0)
                }}
                className="group relative cursor-pointer overflow-hidden rounded-2xl p-6 transition-all duration-300 border border-white/60 hover:border-transparent"
                style={{
                  background: 'rgba(10, 20, 40, 0.4)',
                  backdropFilter: 'blur(20px)'
                }}
              >
                {/* Custom Gradient Underlay */}
                <div 
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{ background: cat.bg }}
                />
                
                <div className="flex items-start gap-4 relative z-10">
                  <div 
                    className="p-3.5 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110"
                    style={{ background: `rgba(255, 255, 255, 0.4)`, border: `1px solid rgba(255, 255, 255, 0.6)`, color: cat.color }}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-black transition-colors">
                      {cat.title}
                    </h3>
                    <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">
                      {cat.description}
                    </p>
                    <div className="mt-4 flex items-center text-xs font-semibold" style={{ color: cat.color }}>
                      <span>Get Started</span>
                      <ChevronRight className="w-3 h-3 ml-1 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  // Phase 2: Single-Question Conversational Flow
  const activeQuestion = questions[currentQuestionIdx]
  const progressPercent = ((currentQuestionIdx + 1) / totalQuestions) * 100

  return (
    <div className="min-h-screen bg-[#e5edf4]/20 py-12 px-4 flex flex-col justify-between items-center relative overflow-hidden">
      {/* Background glow orbs */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-[var(--cyan)]/5 to-[var(--purple)]/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Progress & Header */}
      <div className="max-w-xl w-full text-center relative z-10 pt-4">
        <div className="flex items-center justify-between mb-4 px-2">
          <button
            onClick={handleBack}
            className="flex items-center text-xs font-medium text-slate-500 hover:text-black transition-colors"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back
          </button>
          <span className="text-xs font-bold text-sky-700 uppercase tracking-wider">
            Question {currentQuestionIdx + 1} of {totalQuestions}
          </span>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden mb-12">
          <div 
            className="h-full bg-gradient-to-r from-[var(--cyan)] to-[var(--purple)] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Main Content Card */}
      <div className="max-w-xl w-full flex-1 flex flex-col justify-center relative z-10 px-2">
        <div 
          className="rounded-3xl p-8 border border-white/60 w-full transition-all duration-300"
          style={{
            background: 'rgba(10, 20, 40, 0.35)',
            backdropFilter: 'blur(24px)',
            boxShadow: '0 8px 32px 0 rgba(148, 163, 184, 0.12)'
          }}
        >
          <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-2 tracking-tight">
            {activeQuestion.title}
          </h2>
          <p className="text-sm text-slate-500 mb-8">
            {activeQuestion.desc}
          </p>

          {/* Form fields depending on question type */}
          {activeQuestion.type === 'name_age' && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Sarah Jenkins"
                  className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Age</label>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="Years"
                    className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as any)}
                    className="w-full bg-white/80 border border-white/60 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="">Select...</option>
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Non-binary">Non-binary</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeQuestion.type === 'name_phone' && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. David Miller"
                  className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          )}

          {activeQuestion.type === 'cycle_basics' && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Last Period Start Date</label>
                <div className="relative">
                  <input
                    type="date"
                    value={lastPeriodDate}
                    onChange={(e) => setLastPeriodDate(e.target.value)}
                    className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Average Cycle Length (Days)</label>
                <input
                  type="number"
                  value={cycleLength}
                  onChange={(e) => setCycleLength(e.target.value)}
                  placeholder="28"
                  className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          )}

          {activeQuestion.type === 'pregnancy' && (
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setPregnancyPlanning('Yes')}
                className={`py-6 rounded-2xl border text-sm font-bold transition-all ${
                  pregnancyPlanning === 'Yes'
                    ? 'border-[var(--rose)] bg-[var(--rose-glow)] text-rose-600'
                    : 'border-white/60 hover:border-gray-500 text-slate-500'
                }`}
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setPregnancyPlanning('No')}
                className={`py-6 rounded-2xl border text-sm font-bold transition-all ${
                  pregnancyPlanning === 'No'
                    ? 'border-[var(--rose)] bg-[var(--rose-glow)] text-rose-600'
                    : 'border-white/60 hover:border-gray-500 text-slate-500'
                }`}
              >
                No
              </button>
            </div>
          )}

          {activeQuestion.type === 'symptoms' && (
            <div className="grid grid-cols-2 gap-3">
              {['Cramps', 'Headaches', 'Fatigue', 'Bloating', 'Mood Swings', 'Backache'].map((sym) => {
                const isSelected = femaleSymptoms.includes(sym)
                return (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => {
                      if (isSelected) {
                        setFemaleSymptoms(femaleSymptoms.filter(x => x !== sym))
                      } else {
                        setFemaleSymptoms([...femaleSymptoms, sym])
                      }
                    }}
                    className={`py-3 px-4 rounded-xl border text-xs font-semibold text-center transition-all ${
                      isSelected
                        ? 'border-[var(--rose)] bg-[var(--rose-glow)] text-rose-600'
                        : 'border-white/60 text-slate-500 hover:border-gray-500'
                    }`}
                  >
                    {sym}
                  </button>
                )
              })}
            </div>
          )}

          {activeQuestion.type === 'child_basics' && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Child’s Name</label>
                <input
                  type="text"
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  placeholder="e.g. Oliver"
                  className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Date of Birth</label>
                  <input
                    type="date"
                    value={childDob}
                    onChange={(e) => setChildDob(e.target.value)}
                    className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Gender</label>
                  <select
                    value={childGender}
                    onChange={(e) => setChildGender(e.target.value as any)}
                    className="w-full bg-white/80 border border-white/60 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                  >
                    <option value="">Select...</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeQuestion.type === 'child_metrics' && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Height (cm)</label>
                  <input
                    type="number"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    placeholder="cm"
                    className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Weight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder="kg"
                    className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>
          )}

          {activeQuestion.type === 'lifestyle_metrics' && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Your Age</label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="Years"
                  className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-emerald-500 mb-4"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Height (cm)</label>
                  <input
                    type="number"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    placeholder="cm"
                    className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Weight (kg)</label>
                  <input
                    type="number"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder="kg"
                    className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>
          )}

          {activeQuestion.type === 'activity' && (
            <div className="space-y-3">
              {[
                { val: 'Sedentary', label: 'Sedentary', desc: 'Little to no exercise, desk job' },
                { val: 'Light', label: 'Lightly Active', desc: 'Light exercise or active walks 1-3 days/week' },
                { val: 'Moderate', label: 'Moderately Active', desc: 'Moderate exercise or sports 3-5 days/week' },
                { val: 'Active', label: 'Very Active', desc: 'Hard exercise, physical labor daily' }
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setActivityLevel(opt.val as any)}
                  className={`w-full text-left p-4 rounded-xl border text-sm transition-all ${
                    activityLevel === opt.val
                      ? 'border-[var(--cyan)] bg-[var(--cyan-glow)]'
                      : 'border-white/60 hover:border-gray-500'
                  }`}
                >
                  <div className="font-bold text-slate-900">{opt.label}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{opt.desc}</div>
                </button>
              ))}
            </div>
          )}

          {activeQuestion.type === 'vaccination' && (
            <div className="space-y-3">
              {[
                { val: 'Up to date', label: 'Up to date', desc: 'All scheduled vaccines are completed' },
                { val: 'Partially done', label: 'Partially Complete', desc: 'Some vaccine schedules are pending' },
                { val: 'Not started', label: 'Not Started', desc: 'Have not logged any immunizations yet' }
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setVaccinationStatus(opt.val as any)}
                  className={`w-full text-left p-4 rounded-xl border text-sm transition-all ${
                    vaccinationStatus === opt.val
                      ? 'border-[var(--cyan)] bg-[var(--cyan-glow)]'
                      : 'border-white/60 hover:border-gray-500'
                  }`}
                >
                  <div className="font-bold text-slate-900">{opt.label}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{opt.desc}</div>
                </button>
              ))}
            </div>
          )}

          {activeQuestion.type === 'mental_state' && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Current Stress Level</label>
                <div className="grid grid-cols-4 gap-2">
                  {['Low', 'Medium', 'High', 'Very High'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStressLevel(st as any)}
                      className={`py-3 rounded-lg border text-xs font-bold transition-all ${
                        stressLevel === st
                          ? 'border-[var(--purple)] bg-[var(--purple-glow)] text-purple-600'
                          : 'border-white/60 text-slate-500 hover:border-gray-500'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Sleep Quality</label>
                <div className="grid grid-cols-4 gap-2">
                  {['Poor', 'Fair', 'Good', 'Excellent'].map((sq) => (
                    <button
                      key={sq}
                      type="button"
                      onClick={() => setSleepQuality(sq as any)}
                      className={`py-3 rounded-lg border text-xs font-bold transition-all ${
                        sleepQuality === sq
                          ? 'border-[var(--purple)] bg-[var(--purple-glow)] text-purple-600'
                          : 'border-white/60 text-slate-500 hover:border-gray-500'
                      }`}
                    >
                      {sq}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeQuestion.type === 'mental_goal' && (
            <div className="space-y-3">
              {[
                { val: 'Reduce stress & anxiety', label: 'Reduce stress & anxiety' },
                { val: 'Improve daily sleep hygiene', label: 'Improve sleep quality' },
                { val: 'Begin mindful journaling', label: 'Mindful journaling' },
                { val: 'Learn breathing techniques', label: 'Breathing exercises' }
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setMentalGoal(opt.val)}
                  className={`w-full text-left p-4 rounded-xl border text-sm font-bold transition-all ${
                    mentalGoal === opt.val
                      ? 'border-[var(--purple)] bg-[var(--purple-glow)] text-purple-600'
                      : 'border-white/60 text-slate-900 hover:border-gray-500'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          {activeQuestion.type === 'mood_freq' && (
            <div className="space-y-3">
              {[
                { val: 'Daily', label: 'Daily logs', desc: 'Check in once a day for best insights' },
                { val: 'Weekly', label: 'Weekly logs', desc: 'Summarize your week every Sunday' },
                { val: 'Occasionally', label: 'When I feel stressed', desc: 'Log on-demand when you need a mental reset' }
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setMoodFrequency(opt.val as any)}
                  className={`w-full text-left p-4 rounded-xl border text-sm transition-all ${
                    moodFrequency === opt.val
                      ? 'border-[var(--purple)] bg-[var(--purple-glow)] text-purple-600'
                      : 'border-white/60 hover:border-gray-500'
                  }`}
                >
                  <div className="font-bold text-slate-900">{opt.label}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{opt.desc}</div>
                </button>
              ))}
            </div>
          )}

          {activeQuestion.type === 'goals' && (
            <div className="space-y-2">
              {[
                'Weight Loss',
                'Build Strength & Muscles',
                'Manage Diabetes',
                'Control Blood Pressure',
                'Improve Sleep Routines',
                'General Cardio Fitness'
              ].map((goal) => {
                const isSelected = healthGoals.includes(goal)
                return (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => {
                      if (isSelected) {
                        setHealthGoals(healthGoals.filter(x => x !== goal))
                      } else {
                        setHealthGoals([...healthGoals, goal])
                      }
                    }}
                    className={`w-full text-left p-3 rounded-xl border text-xs font-semibold flex items-center justify-between transition-all ${
                      isSelected
                        ? 'border-[var(--cyan)] bg-[var(--cyan-glow)] text-sky-700'
                        : 'border-white/60 text-slate-500 hover:border-gray-500'
                    }`}
                  >
                    <span>{goal}</span>
                    {isSelected && <Check className="w-4 h-4" />}
                  </button>
                )
              })}
            </div>
          )}

          {activeQuestion.type === 'child_goals' && (
            <div className="space-y-2">
              {[
                'Monitor Growth Milestones',
                'Optimize Daily Nutrition',
                'Track Scheduled Immunizations',
                'Establish Restful Sleep Patterns',
                'Cognitive & Learning Progress'
              ].map((goal) => {
                const isSelected = healthGoals.includes(goal)
                return (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => {
                      if (isSelected) {
                        setHealthGoals(healthGoals.filter(x => x !== goal))
                      } else {
                        setHealthGoals([...healthGoals, goal])
                      }
                    }}
                    className={`w-full text-left p-3 rounded-xl border text-xs font-semibold flex items-center justify-between transition-all ${
                      isSelected
                        ? 'border-[var(--cyan)] bg-[var(--cyan-glow)] text-sky-700'
                        : 'border-white/60 text-slate-500 hover:border-gray-500'
                    }`}
                  >
                    <span>{goal}</span>
                    {isSelected && <Check className="w-4 h-4" />}
                  </button>
                )
              })}
            </div>
          )}

          {validationError && (
            <p className="text-xs text-rose-400 mt-4 text-center">{validationError}</p>
          )}

          {/* Controls */}
          <div className="mt-8 flex gap-4">
            {currentQuestionIdx > 0 && (
              <button
                type="button"
                onClick={handleBack}
                className="flex-1 py-3.5 rounded-xl border border-white/60 text-sm font-bold text-slate-500 hover:text-black hover:border-gray-500 transition-all text-center"
              >
                Back
              </button>
            )}
            <button
              type="button"
              disabled={loading}
              onClick={handleNext}
              className="flex-[2] py-3.5 rounded-xl text-sm font-bold text-[#050B18] transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 text-center flex items-center justify-center gap-1"
              style={{ background: 'var(--grad-primary)' }}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#050B18]" />
              ) : currentQuestionIdx === totalQuestions - 1 ? (
                'Complete Setup'
              ) : (
                <>
                  <span>Continue</span>
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="h-4 pointer-events-none" />
    </div>
  )
}
