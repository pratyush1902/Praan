'use client'

import { useState, useEffect, useRef } from 'react'
import {
  Activity,
  Heart,
  Droplet,
  Moon,
  Upload,
  Calendar,
  UserPlus,
  AlertTriangle,
  CheckCircle,
  FileText,
  Clock,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Brain,
  Plus,
  Scale,
  Smile,
  Info,
  ChevronRight,
  Stethoscope,
  X,
  Loader2,
  Send,
  MessageSquare
} from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/hooks/useUser'

export default function UserDashboard() {
  const supabase = createClient()
  const { user, profile, loading: userLoading } = useUser()

  const cat = profile?.health_category || profile?.medical_conditions?.find(c => c.startsWith('Category:'))?.split(': ')[1] || 'lifestyle'

  // Loading States
  const [loadingData, setLoadingData] = useState(true)
  const [syncingVitals, setSyncingVitals] = useState(false)

  // Physiological parameters (zero dummy defaults, synced with Supabase!)
  const [water, setWater] = useState(0)
  const [weight, setWeight] = useState(0)
  const [sleep, setSleep] = useState(0)
  const [mood, setMood] = useState<'Focused' | 'Calm' | 'Energetic' | 'Tired'>('Focused')

  // Lifestyle / Metabolic Specific parameters
  const [systolic, setSystolic] = useState(0)
  const [diastolic, setDiastolic] = useState(0)
  const [bloodSugar, setBloodSugar] = useState(0)
  const [caloriesBurned, setCaloriesBurned] = useState(0)
  const calorieTarget = 500

  // Mental Health Specific parameters
  const [mindfulnessMins, setMindfulnessMins] = useState(0)
  const [stressRating, setStressRating] = useState(0)

  // Child Health Specific parameters
  const [childSleep, setChildSleep] = useState(0)
  const [childMood, setChildMood] = useState<'Playful' | 'Calm' | 'Cranky' | 'Sleepy'>('Playful')
  const [childProfile, setChildProfile] = useState<any>(null)
  const [childVaccines, setChildVaccines] = useState<Record<string, boolean>>({
    bcg: false,
    hepb: false,
    dtap: false,
    ipv: false,
    mmr: false
  })
  
  // Female Health Specific parameters
  const [activePhase, setActivePhase] = useState<'menstrual' | 'follicular' | 'ovulatory' | 'luteal'>('follicular')
  const [loggedSymptoms, setLoggedSymptoms] = useState<string[]>([])

  // Breathing Coach states
  const [breathingActive, setBreathingActive] = useState(false)
  const [breathingState, setBreathingState] = useState<'idle' | 'inhale' | 'hold-in' | 'exhale' | 'hold-out'>('idle')
  const [breathingSeconds, setBreathingSeconds] = useState(4)

  // AI Advisor States
  const [advisoryText, setAdvisoryText] = useState('')
  const [isGeneratingAI, setIsGeneratingAI] = useState(false)
  const [aiStepText, setAiStepText] = useState('')
  const [aiChatInput, setAiChatInput] = useState('')
  const [isChatting, setIsChatting] = useState(false)
  const terminalRef = useRef<HTMLDivElement>(null)

  // Modals Toggles
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [showChildModal, setShowChildModal] = useState(false)
  
  // Upload Biomarker form states
  const [uploadingFile, setUploadingFile] = useState(false)
  const [uploadSuccess, setUploadSuccess] = useState(false)
  const [biomarkerFile, setBiomarkerFile] = useState<string | null>(null)
  
  // Child Profile Form states
  const [childNameInput, setChildNameInput] = useState('')
  const [childDobInput, setChildDobInput] = useState('')
  const [childGenderInput, setChildGenderInput] = useState<'Male' | 'Female' | 'Other'>('Male')
  const [childHeightInput, setChildHeightInput] = useState('')
  const [childWeightInput, setChildWeightInput] = useState('')
  const [childSuccess, setChildSuccess] = useState(false)

  // Dashboard Activity Logs
  const [activities, setActivities] = useState<Array<{ id: number; text: string; time: string; type: string }>>([])

  // 1. Fetch live metrics from Supabase on mount
  const fetchDashboardData = async () => {
    if (!user) return
    setLoadingData(true)
    try {
      // Set basic profile baselines
      if (profile) {
        if (profile.weight) setWeight(Number(profile.weight))
        if (profile.sleep_hours) setSleep(Number(profile.sleep_hours))
      }

      // A. Fetch latest lifestyle log
      const { data: lfLogs, error: lfErr } = await supabase
        .from('lifestyle_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('recorded_at', { ascending: false })
        .limit(1)

      if (lfLogs && lfLogs.length > 0) {
        const latest = lfLogs[0]
        if (latest.blood_sugar) setBloodSugar(Number(latest.blood_sugar))
        if (latest.systolic) setSystolic(Number(latest.systolic))
        if (latest.diastolic) setDiastolic(Number(latest.diastolic))
        if (latest.weight) setWeight(Number(latest.weight))
      }

      // B. Fetch latest child profile & growth log
      if (cat === 'child') {
        const { data: cData, error: cErr } = await supabase
          .from('child_profiles')
          .select('*')
          .eq('parent_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1)

        if (cData && cData.length > 0) {
          const child = cData[0]
          setChildProfile(child)

          const { data: cgData, error: cgErr } = await supabase
            .from('child_growth_logs')
            .select('*')
            .eq('child_id', child.id)
            .order('recorded_at', { ascending: false })
            .limit(1)

          if (cgData && cgData.length > 0) {
            const latestCg = cgData[0]
            if (latestCg.weight) setWeight(Number(latestCg.weight))
          }
        }
      }

      // C. Fetch latest female health cycle data & symptoms
      if (cat === 'female') {
        const { data: cycleData, error: cyErr } = await supabase
          .from('menstrual_cycles')
          .select('*')
          .eq('patient_id', user.id)
          .order('start_date', { ascending: false })
          .limit(1)

        if (cycleData && cycleData.length > 0) {
          const latest = cycleData[0]
          const start = new Date(latest.start_date)
          const diffDays = Math.floor((Date.now() - start.getTime()) / (1000 * 60 * 60 * 24))
          const length = latest.cycle_length || 28
          const dayOfCycle = diffDays % length
          if (dayOfCycle < 5) setActivePhase('menstrual')
          else if (dayOfCycle < 14) setActivePhase('follicular')
          else if (dayOfCycle < 17) setActivePhase('ovulatory')
          else setActivePhase('luteal')
        }

        const { data: symptomData, error: symErr } = await supabase
          .from('menstrual_symptoms')
          .select('*')
          .eq('patient_id', user.id)
          .order('recorded_at', { ascending: false })
          .limit(3)

        if (symptomData) {
          const activeSyms: string[] = []
          symptomData.forEach(item => {
            if (item.pain > 3 && !activeSyms.includes('Cramps')) activeSyms.push('Cramps')
            if (item.fatigue === 'High' && !activeSyms.includes('Fatigue')) activeSyms.push('Fatigue')
            if (item.headache === 'Severe' && !activeSyms.includes('Headache')) activeSyms.push('Headache')
            if (item.mood === 'Irritable' && !activeSyms.includes('Mood Swings')) activeSyms.push('Mood Swings')
          })
          setLoggedSymptoms(activeSyms)
        }
      }

      // D. Fetch mental health & generic metrics
      const { data: metrics, error: mErr } = await supabase
        .from('health_metrics')
        .select('*')
        .eq('patient_id', user.id)
        .order('recorded_at', { ascending: false })
        .limit(100)

      if (metrics && metrics.length > 0) {
        const latestMindful = metrics.find(m => m.metric_type === 'mindfulness_minutes')
        const latestStress = metrics.find(m => m.metric_type === 'stress_rating')
        const latestCalories = metrics.find(m => m.metric_type === 'active_calories')
        const latestWater = metrics.find(m => m.metric_type === 'water_intake')

        if (latestMindful) setMindfulnessMins(Number(latestMindful.value))
        if (latestStress) setStressRating(Number(latestStress.value))
        if (latestCalories) setCaloriesBurned(Number(latestCalories.value))
        if (latestWater) setWater(Number(latestWater.value))
      }

    } catch (err: any) {
      console.error('Error fetching dashboard metrics:', err)
    } finally {
      setLoadingData(false)
    }
  }

  useEffect(() => {
    if (user) {
      fetchDashboardData()
    }
  }, [user, cat])

  // Breathing Coach timer effect
  useEffect(() => {
    let timer: NodeJS.Timeout
    if (breathingActive) {
      timer = setInterval(() => {
        setBreathingSeconds((prev) => {
          if (prev <= 1) {
            setBreathingState((curr) => {
              switch (curr) {
                case 'idle': return 'inhale'
                case 'inhale': return 'hold-in'
                case 'hold-in': return 'exhale'
                case 'exhale': return 'hold-out'
                case 'hold-out': return 'inhale'
                default: return 'idle'
              }
            })
            return 4
          }
          return prev - 1
        })
      }, 1000)
    } else {
      setBreathingState('idle')
      setBreathingSeconds(4)
    }
    return () => clearInterval(timer)
  }, [breathingActive])

  // Dynamic calculations based on user profile
  const ageVal = profile?.age || 30
  const heightVal = profile?.height || 175
  const genderVal = profile?.gender || 'Male'
  const activityVal = profile?.activity_level || 'Moderate'
  const healthGoals = profile?.health_goals || []
  const medicalConditions = profile?.medical_conditions || []

  // Basal Metabolic Rate
  let bmr = Math.round(10 * (weight || 70) + 6.25 * heightVal - 5 * ageVal)
  if (genderVal === 'Male') bmr += 5
  else if (genderVal === 'Female') bmr -= 161
  else bmr -= 78

  // Daily Energy Expenditure Multiplier
  let activityMultiplier = 1.375
  if (activityVal === 'Sedentary') activityMultiplier = 1.2
  else if (activityVal === 'Light') activityMultiplier = 1.375
  else if (activityVal === 'Moderate') activityMultiplier = 1.55
  else if (activityVal === 'Active') activityMultiplier = 1.725
  else if (activityVal === 'Very Active') activityMultiplier = 1.9

  const tdee = Math.round(bmr * activityMultiplier)
  const waterTarget = parseFloat(((weight || 70) * 0.035 + (activityVal === 'Active' || activityVal === 'Very Active' ? 0.8 : 0.3)).toFixed(1))
  const proteinTarget = Math.round((weight || 70) * (healthGoals.includes('Muscle Gain') ? 1.8 : 1.2))

  // Dynamic health score calculation
  const getCellularScore = () => {
    let baseScore = 80
    if (sleep >= 7 && sleep <= 9) baseScore += 5
    else if (sleep > 0) baseScore -= Math.round(Math.abs(8 - sleep) * 4)

    if (activityVal === 'Active' || activityVal === 'Very Active') baseScore += 5
    if (medicalConditions.length > 0) baseScore -= (medicalConditions.length * 5)
    return Math.max(45, Math.min(98, baseScore))
  }

  const cellularScore = getCellularScore()

  // Dynamic Health Age
  const getBiologicalAge = () => {
    let ageModifier = 0
    if (sleep >= 7.5 && sleep <= 8.5) ageModifier -= 1.0
    if (activityVal === 'Active' || activityVal === 'Very Active') ageModifier -= 1.5
    if (medicalConditions.length > 0) ageModifier += (medicalConditions.length * 1.0)
    return parseFloat((ageVal + ageModifier).toFixed(1))
  }

  const biologicalAge = getBiologicalAge()

  // Water intake logging
  const addWater = async (amount: number) => {
    const nextWater = parseFloat((water + amount).toFixed(2))
    setWater(nextWater)
    setActivities(prevAct => [
      { id: Date.now(), text: `Logged water intake: +${amount * 1000}ml`, time: 'Just now', type: 'water' },
      ...prevAct
    ])
    if (user) {
      await supabase.from('health_metrics').insert({
        patient_id: user.id,
        metric_type: 'water_intake',
        value: nextWater,
        unit: 'L'
      })
    }
  }

  // Weight updates
  const adjustWeight = async (amount: number) => {
    const nextWeight = parseFloat((weight + amount).toFixed(1))
    setWeight(nextWeight)
    setSyncingVitals(true)
    try {
      await supabase
        .from('profiles')
        .update({ weight: nextWeight })
        .eq('id', user?.id)

      await supabase
        .from('lifestyle_logs')
        .insert({
          user_id: user?.id,
          weight: nextWeight
        })
    } catch (err) {
      console.error(err)
    } finally {
      setSyncingVitals(false)
    }
  }

  // Sleep updates
  const adjustSleep = async (amount: number) => {
    const nextSleep = Math.max(2, Math.min(15, parseFloat((sleep + amount).toFixed(1))))
    setSleep(nextSleep)
    setSyncingVitals(true)
    try {
      await supabase
        .from('profiles')
        .update({ sleep_hours: nextSleep })
        .eq('id', user?.id)

      await supabase
        .from('health_metrics')
        .insert({
          patient_id: user?.id,
          metric_type: 'sleep_hours',
          value: nextSleep,
          unit: 'hrs'
        })
    } catch (err) {
      console.error(err)
    } finally {
      setSyncingVitals(false)
    }
  }

  // Lifestyle Vitals quick save
  const handleSaveVitals = async () => {
    if (!user) return
    setSyncingVitals(true)
    try {
      const { error } = await supabase
        .from('lifestyle_logs')
        .insert({
          user_id: user.id,
          blood_sugar: bloodSugar || null,
          systolic: systolic || null,
          diastolic: diastolic || null,
          weight: weight || null
        })

      if (error) throw error

      setActivities(prevAct => [
        { id: Date.now(), text: `Vitals Quick-Logged: Sugar ${bloodSugar} mg/dL, BP ${systolic}/${diastolic} mmHg`, time: 'Just now', type: 'biomarker' },
        ...prevAct
      ])
      alert('Vitals saved successfully to database!')
    } catch (err) {
      console.error('Error saving lifestyle logs:', err)
    } finally {
      setSyncingVitals(false)
    }
  }

  // Active Calories increments
  const addCalories = async (amount: number) => {
    const nextCalories = Math.min(calorieTarget, caloriesBurned + amount)
    setCaloriesBurned(nextCalories)
    setActivities(prevAct => [
      { id: Date.now(), text: `Logged active calories: +${amount} kcal`, time: 'Just now', type: 'heart' },
      ...prevAct
    ])
    if (user) {
      await supabase.from('health_metrics').insert({
        patient_id: user.id,
        metric_type: 'active_calories',
        value: nextCalories,
        unit: 'kcal'
      })
    }
  }

  // Mental Health: mindfulness minutes increment
  const logMindfulness = async (amount: number) => {
    const nextMins = Math.max(0, mindfulnessMins + amount)
    setMindfulnessMins(nextMins)
    setActivities(prevAct => [
      { id: Date.now(), text: `Logged mindfulness: ${amount > 0 ? '+' : ''}${amount} mins`, time: 'Just now', type: 'sleep' },
      ...prevAct
    ])
    if (user) {
      await supabase.from('health_metrics').insert({
        patient_id: user.id,
        metric_type: 'mindfulness_minutes',
        value: nextMins,
        unit: 'minutes'
      })
    }
  }

  // Mental Health: stress rating adjustment
  const logStress = async (amount: number) => {
    const nextStress = Math.max(1, Math.min(10, stressRating + amount))
    setStressRating(nextStress)
    setActivities(prevAct => [
      { id: Date.now(), text: `Stress level logged: ${nextStress}/10`, time: 'Just now', type: 'mood' },
      ...prevAct
    ])
    if (user) {
      await supabase.from('health_metrics').insert({
        patient_id: user.id,
        metric_type: 'stress_rating',
        value: nextStress,
        unit: '1-10'
      })
    }
  }

  // Female Health: Symptoms toggle
  const toggleSymptom = async (symptom: string) => {
    const isLogged = loggedSymptoms.includes(symptom)
    const next = isLogged ? loggedSymptoms.filter(s => s !== symptom) : [...loggedSymptoms, symptom]
    setLoggedSymptoms(next)

    setActivities(prevAct => [
      { id: Date.now(), text: isLogged ? `Removed cycle symptom: ${symptom}` : `Logged cycle symptom: ${symptom}`, time: 'Just now', type: 'cycle' },
      ...prevAct
    ])

    if (user) {
      await supabase.from('menstrual_symptoms').insert({
        patient_id: user.id,
        log_date: new Date().toISOString().split('T')[0],
        pain: symptom === 'Cramps' ? 4 : 2,
        mood: symptom === 'Mood Swings' ? 'Irritable' : 'Serene',
        headache: symptom === 'Headache' ? 'Mild' : 'None',
        fatigue: symptom === 'Fatigue' ? 'High' : 'Low'
      })
    }
  }

  // Lab PDF mock upload trigger
  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!biomarkerFile || !user) return
    setUploadingFile(true)
    try {
      const { error } = await supabase
        .from('biomarker_reports')
        .insert({
          patient_id: user.id,
          file_name: biomarkerFile,
          file_url: 'https://mluvvnoutzaebobrytbm.supabase.co/storage/v1/object/public/biomarker-reports/' + biomarkerFile
        })
      if (error) throw error

      setUploadSuccess(true)
      setActivities(prevAct => [
        { id: Date.now(), text: `Uploaded lab report: "${biomarkerFile}"`, time: 'Just now', type: 'biomarker' },
        ...prevAct
      ])
      setTimeout(() => {
        setShowUploadModal(false)
        setUploadSuccess(false)
        setBiomarkerFile(null)
      }, 1500)
    } catch (err) {
      console.error(err)
    } finally {
      setUploadingFile(false)
    }
  }

  // Child Profile add trigger
  const handleChildSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!childNameInput || !childDobInput || !childGenderInput || !user) return
    setChildSuccess(true)
    try {
      const { data: newChild, error: childError } = await supabase
        .from('child_profiles')
        .insert({
          parent_id: user.id,
          name: childNameInput,
          dob: childDobInput,
          gender: childGenderInput
        })
        .select()
        .single()

      if (childError) throw childError

      if (childHeightInput && childWeightInput) {
        await supabase
          .from('child_growth_logs')
          .insert({
            child_id: newChild.id,
            height: parseFloat(childHeightInput),
            weight: parseFloat(childWeightInput)
          })
      }

      setActivities(prevAct => [
        { id: Date.now(), text: `Added child profile: ${childNameInput}`, time: 'Just now', type: 'profile' },
        ...prevAct
      ])
      await fetchDashboardData()

      setTimeout(() => {
        setShowChildModal(false)
        setChildSuccess(false)
        setChildNameInput('')
        setChildDobInput('')
        setChildHeightInput('')
        setChildWeightInput('')
      }, 1500)
    } catch (err) {
      console.error(err)
    } finally {
      setChildSuccess(false)
    }
  }

  // AI Advisor Core fetch triggers
  const runNeuralAdvisory = async () => {
    setIsGeneratingAI(true)
    setAdvisoryText('')

    const stages = [
      'Connecting to AI advisor...',
      'Reading your health data...',
      'Analyzing your profile...',
      'Preparing recommendations...',
      'Almost ready...'
    ]

    for (let i = 0; i < stages.length; i++) {
      setAiStepText(stages[i])
      await new Promise(resolve => setTimeout(resolve, 300))
    }

    let rawText = ''
    let usedLLM = false

    try {
      setAiStepText('Getting your personalized advice...')
      const response = await fetch('/api/ai/advisory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          age: ageVal,
          gender: genderVal,
          weight: weight || 70,
          height: heightVal,
          sleep: sleep || 7.5,
          activityLevel: activityVal,
          healthGoals,
          medicalConditions,
          bmr,
          tdee,
          waterTarget,
          proteinTarget,
          healthCategory: cat
        })
      })

      if (response.ok) {
        const data = await response.json()
        rawText = data.content || ''
        usedLLM = true
      }
    } catch (err) {
      console.warn('API error, using offline local synthesis:', err)
    }

    if (!usedLLM) {
      setAiStepText('Generating your health plan...')
      await new Promise(resolve => setTimeout(resolve, 500))

      if (cat === 'child') {
        rawText = `Your Child's Personalized Health Plan\n\n👶 Child Growth & Milestones:\n  - Keep tracking active milestones (like motor skills and vocabulary) under the Child Health tab.\n  - Maintain vaccination records regularly.\n\n🍎 Nutrition & Feeding Tips:\n  - Focus on nutrient-dense parent-cooked meals.\n  - Ensure adequate daily hydration (~1.5 to 2.0 Liters).\n\n😴 Sleep & Daily Routine:\n  - Keep child sleep hours in the 9-11 hours range for cognitive wellness.`
      } else if (cat === 'female') {
        rawText = `Your Menstrual Wellness Plan\n\n🌸 Cycle Phase Support:\n  - Focus on cycle-synced nutrition (low glycemic foods during Luteal phase).\n  - Include iron-rich spinach and lean proteins to support red blood cells.\n\n📋 Symptom Relief Tips:\n  - For cramps: prioritize chamomile tea, magnesium, and warm compress.\n  - For fatigue: limit caffeine and practice light walking.`
      } else if (cat === 'mental') {
        rawText = `Your Mindfulness & Mental Health Plan\n\n🧘 Stress Reduction Strategy:\n  - Practice the 4-4-4-4 Box Breathing coach daily for 5-10 minutes.\n  - Keep daily stress rating below 4 by prioritizing short walks.\n\n😴 Better Sleep Protocol:\n  - Eliminate screen time 1 hour before bed to support melatonin.\n  - Target 7.5 - 8.5 hours of daily sleep.`
      } else {
        rawText = `Your Lifestyle & Metabolic Health Plan\n\n📊 Metabolic Goals:\n  - Basal Metabolic Rate (BMR): ${bmr} kcal/day.\n  - Daily Energy Needs (TDEE): ${tdee} kcal/day.\n  - Hydration Goal: ${waterTarget} Liters/day.\n\n📋 Daily Routine Tips:\n  - Post-meal walks: a brief 10-minute walk after lunch/dinner keeps blood sugar levels in check.\n  - Daily sodium target: keep sodium intake low (~1500mg/day).`
      }
    }

    setAdvisoryText(rawText)
    setIsGeneratingAI(false)
  }

  const sendFollowUp = async () => {
    if (!aiChatInput.trim()) return
    const question = aiChatInput
    setAiChatInput('')
    setIsChatting(true)
    setAdvisoryText(prev => prev + `\n\n— Your Question —\n${question}\n\nThinking...`)

    try {
      const response = await fetch('/api/ai/advisory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          age: ageVal,
          gender: genderVal,
          weight: weight || 70,
          height: heightVal,
          sleep: sleep || 7.5,
          activityLevel: activityVal,
          healthGoals,
          medicalConditions,
          bmr,
          tdee,
          waterTarget,
          proteinTarget,
          healthCategory: cat,
          followUpQuestion: question,
          chatHistory: advisoryText
        })
      })

      if (response.ok) {
        const data = await response.json()
        setAdvisoryText(prev => prev.replace('\n\nThinking...', '') + `\n\n— AI Response —\n${data.content}`)
      } else {
        setAdvisoryText(prev => prev.replace('\n\nThinking...', '') + `\n\nSorry, could not process the question. Please try again.`)
      }
    } catch (err) {
      setAdvisoryText(prev => prev.replace('\n\nThinking...', '') + `\n\nNetwork error. Please try again.`)
    } finally {
      setIsChatting(false)
    }
  }

  // Greeting helpers
  const getGreeting = () => {
    const hour = new Date().getHours()
    const name = profile?.full_name ? profile.full_name.split(' ')[0] : 'there'
    if (hour < 12) return `Good Morning, ${name}`
    if (hour < 17) return `Good Afternoon, ${name}`
    return `Good Evening, ${name}`
  }

  const getSubtitle = () => {
    if (cat === 'child') return 'Pediatric Care & Milestone Timeline Active'
    if (cat === 'female') return 'Female Hormonal Wellness Monitor Active'
    if (cat === 'mental') return 'Mindfulness & Psychological Wellbeing Active'
    return 'Metabolic & Cardiovascular Health Tracker Active'
  }

  // Child helper: age text
  const getChildAgeText = (dob: string) => {
    const diff = Date.now() - new Date(dob).getTime()
    const ageDate = new Date(diff)
    const yrs = Math.abs(ageDate.getUTCFullYear() - 1970)
    const mos = ageDate.getUTCMonth()
    if (yrs === 0) return `${mos} months`
    return `${yrs} yrs, ${mos} months`
  }

  if (userLoading || loadingData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-brand-cyan" />
        <p className="text-sm text-text-secondary font-semibold uppercase tracking-wider animate-pulse">
          Loading Health Dashboard...
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-fade-in pb-12 max-w-7xl mx-auto px-4 sm:px-6">
      
      {/* Top Welcome Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-text-primary">
            {getGreeting()} 👋
          </h1>
          <p className="text-xs font-semibold uppercase tracking-wider text-text-muted mt-1 flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            <span>{getSubtitle()}</span>
          </p>
        </div>

        <div className="flex gap-2.5">
          <button
            onClick={() => setShowUploadModal(true)}
            className="px-5 py-2.5 bg-bg-surface-2 border border-border text-text-primary rounded-xl font-semibold text-sm hover:border-brand-cyan hover:text-brand-cyan transition-all flex items-center gap-2 cursor-pointer shadow-sm">
            <Upload className="w-4 h-4" />
            <span>Upload Lab Report</span>
          </button>
        </div>
      </div>

      {/* Profile Onboarding Check banner */}
      {(!profile || !profile.onboarding_completed) && (
        <div className="p-5 rounded-2xl border border-warning/30 bg-warning/5 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-warning shrink-0" />
            <div>
              <p className="text-sm font-bold text-warning">
                Health Profile Setup Incomplete
              </p>
              <p className="text-xs text-text-secondary mt-0.5 font-medium">
                Please complete your onboarding profile to enable customized targets, vaccine logs, and active AI health tips.
              </p>
            </div>
          </div>
          <Link
            href="/onboarding"
            className="px-5 py-2.5 bg-warning text-bg-base hover:bg-warning/80 rounded-xl font-bold text-xs shrink-0 transition-all">
            COMPLETE SETUP NOW
          </Link>
        </div>
      )}

      {/* Main Grid: Health Index Circle & Daily Vitals Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Card: Health Index Score */}
        <div className="lg:col-span-4 bg-bg-surface p-6 rounded-3xl border border-border shadow-sm flex flex-col items-center text-center relative overflow-hidden group">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-6 self-start flex items-center gap-2 border-b border-border pb-2 w-full">
            <Heart className="w-4 h-4 text-rose-500" />
            <span>
              {cat === 'child' ? "Child Development Score" : cat === 'female' ? "Hormonal Health Score" : cat === 'mental' ? "Mindfulness Balance Score" : "Your Wellness Score"}
            </span>
          </h3>

          {/* Simple Radial Circular Progress */}
          <div className="relative w-36 h-36 flex items-center justify-center mb-6">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="var(--bg-surface-2)"
                strokeWidth="6"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="var(--cyan)"
                strokeWidth="7"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 40}
                strokeDashoffset={2 * Math.PI * 40 * (1 - (cellularScore || 80) / 100)}
                strokeLinecap="round"
                className="transition-all duration-700 ease-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-3xl font-black text-white font-mono">
                {cellularScore || 80}<span className="text-xs text-text-muted font-normal">/100</span>
              </span>
              <span className="text-[10px] uppercase tracking-wider text-success font-bold mt-0.5">
                {cellularScore >= 80 ? 'EXCELLENT' : 'STABLE'}
              </span>
            </div>
          </div>

          {/* Health Index details */}
          <div className="w-full space-y-3 mt-2 text-left bg-bg-surface-2 border border-border p-4 rounded-2xl">
            {cat === 'child' ? (
              <>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-text-muted font-medium">Child Name:</span>
                  <span className="font-bold text-text-primary">{childProfile?.name || 'Leo'}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-text-muted font-medium">Age:</span>
                  <span className="font-bold text-text-primary">
                    {childProfile?.dob ? getChildAgeText(childProfile.dob) : '2 yrs'}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-text-muted font-medium">Wellness Profile:</span>
                  <span className="text-success font-bold flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> Activated
                  </span>
                </div>
              </>
            ) : cat === 'female' ? (
              <>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-text-muted font-medium">Cycle Regularity:</span>
                  <span className="font-bold text-text-primary">{profile?.medical_conditions?.includes('Irregular periods') ? 'Irregular' : 'Regular'}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-text-muted font-medium">Pregnancy Care:</span>
                  <span className="font-bold text-text-primary">
                    {profile?.medical_conditions?.includes('Category: female') ? 'General' : 'Active Track'}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-text-muted font-medium">Cycle Status:</span>
                  <span className="text-success font-bold flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> Healthy
                  </span>
                </div>
              </>
            ) : cat === 'mental' ? (
              <>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-text-muted font-medium">Stress Score:</span>
                  <span className="font-bold text-text-primary">{stressRating ? `${stressRating}/10` : 'Not Logged'}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-text-muted font-medium">Mindful Minutes:</span>
                  <span className="font-bold text-text-primary">{mindfulnessMins} mins</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-text-muted font-medium">Balance Sync:</span>
                  <span className="text-success font-bold flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> Connected
                  </span>
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-text-muted font-medium">Health Age:</span>
                  <span className="font-bold text-text-primary">{biologicalAge} Years</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-text-muted font-medium">Activity Factor:</span>
                  <span className="font-bold text-text-primary">{activityVal}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-text-muted font-medium">Metabolic Rank:</span>
                  <span className="text-success font-bold flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> Optimal
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right Cards: Vitals summary grids */}
        <div className="lg:col-span-8 bg-bg-surface p-6 rounded-3xl border border-border shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4 border-b border-border pb-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-text-secondary" />
              <span>Latest Health Indicators</span>
            </h3>
            <span className="badge badge-cyan">
              Synced Real-Time
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 my-2">
            {cat === 'child' ? (
              <>
                {/* Weight Card */}
                <div className="p-4 rounded-2xl border border-border bg-bg-surface-2 flex flex-col justify-between h-32 hover:border-border-bright transition-all">
                  <span className="text-xs font-bold text-text-muted uppercase">Child Weight</span>
                  <p className="text-2xl font-black text-white font-mono mt-1">
                    {weight > 0 ? `${weight} kg` : '—'}
                  </p>
                  <div className="flex gap-1.5 mt-2">
                    <button onClick={() => adjustWeight(-0.1)} className="flex-1 py-1 rounded-lg bg-bg-surface-3 border border-border text-xs font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">-0.1</button>
                    <button onClick={() => adjustWeight(0.1)} className="flex-1 py-1 rounded-lg bg-bg-surface-3 border border-border text-xs font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">+0.1</button>
                  </div>
                </div>

                {/* Child Sleep Card */}
                <div className="p-4 rounded-2xl border border-border bg-bg-surface-2 flex flex-col justify-between h-32 hover:border-border-bright transition-all">
                  <span className="text-xs font-bold text-text-muted uppercase">Child Sleep</span>
                  <p className="text-2xl font-black text-white font-mono mt-1">
                    {childSleep > 0 ? `${childSleep} hrs` : '10 hrs'}
                  </p>
                  <div className="flex gap-1.5 mt-2">
                    <button onClick={() => setChildSleep(p => Math.max(0, p - 0.5))} className="flex-1 py-1 rounded-lg bg-bg-surface-3 border border-border text-xs font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">-0.5</button>
                    <button onClick={() => setChildSleep(p => p + 0.5)} className="flex-1 py-1 rounded-lg bg-bg-surface-3 border border-border text-xs font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">+0.5</button>
                  </div>
                </div>

                {/* Milk Intake Card */}
                <div className="p-4 rounded-2xl border border-border bg-bg-surface-2 flex flex-col justify-between h-32 hover:border-border-bright transition-all">
                  <span className="text-xs font-bold text-text-muted uppercase">Hydration</span>
                  <p className="text-2xl font-black text-white font-mono mt-1">
                    {water > 0 ? `${water} L` : '0 L'}
                  </p>
                  <div className="flex gap-1 mt-2">
                    <button onClick={() => addWater(0.25)} className="flex-1 py-1 rounded bg-bg-surface-3 border border-border text-[10px] font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">+250ml</button>
                    <button onClick={() => addWater(0.5)} className="flex-1 py-1 rounded bg-bg-surface-3 border border-border text-[10px] font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">+500ml</button>
                  </div>
                </div>

                {/* Child Behavior Card */}
                <div className="p-4 rounded-2xl border border-border bg-bg-surface-2 flex flex-col justify-between h-32 hover:border-border-bright transition-all">
                  <span className="text-xs font-bold text-text-muted uppercase">Behavior</span>
                  <p className="text-base font-bold text-brand-cyan mt-1 uppercase">
                    {childMood}
                  </p>
                  <select
                    value={childMood}
                    onChange={(e: any) => setChildMood(e.target.value)}
                    className="w-full py-1 bg-bg-surface-3 border border-border text-xs font-bold text-text-primary rounded-lg cursor-pointer text-center mt-2 focus:outline-none focus:border-brand-cyan appearance-none">
                    <option value="Playful">Playful</option>
                    <option value="Calm">Calm</option>
                    <option value="Cranky">Cranky</option>
                    <option value="Sleepy">Sleepy</option>
                  </select>
                </div>
              </>
            ) : cat === 'female' ? (
              <>
                {/* Weight Card */}
                <div className="p-4 rounded-2xl border border-border bg-bg-surface-2 flex flex-col justify-between h-32 hover:border-border-bright transition-all">
                  <span className="text-xs font-bold text-text-muted uppercase">Weight</span>
                  <p className="text-2xl font-black text-white font-mono mt-1">
                    {weight > 0 ? `${weight} kg` : '—'}
                  </p>
                  <div className="flex gap-1.5 mt-2">
                    <button onClick={() => adjustWeight(-0.1)} className="flex-1 py-1 rounded-lg bg-bg-surface-3 border border-border text-xs font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">-0.1</button>
                    <button onClick={() => adjustWeight(0.1)} className="flex-1 py-1 rounded-lg bg-bg-surface-3 border border-border text-xs font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">+0.1</button>
                  </div>
                </div>

                {/* Sleep Hours Card */}
                <div className="p-4 rounded-2xl border border-border bg-bg-surface-2 flex flex-col justify-between h-32 hover:border-border-bright transition-all">
                  <span className="text-xs font-bold text-text-muted uppercase">Sleep Hours</span>
                  <p className="text-2xl font-black text-white font-mono mt-1">
                    {sleep > 0 ? `${sleep} hrs` : '—'}
                  </p>
                  <div className="flex gap-1.5 mt-2">
                    <button onClick={() => adjustSleep(-0.5)} className="flex-1 py-1 rounded-lg bg-bg-surface-3 border border-border text-xs font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">-0.5</button>
                    <button onClick={() => adjustSleep(0.5)} className="flex-1 py-1 rounded-lg bg-bg-surface-3 border border-border text-xs font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">+0.5</button>
                  </div>
                </div>

                {/* Water Intake Card */}
                <div className="p-4 rounded-2xl border border-border bg-bg-surface-2 flex flex-col justify-between h-32 hover:border-border-bright transition-all">
                  <span className="text-xs font-bold text-text-muted uppercase">Water Intake</span>
                  <p className="text-2xl font-black text-white font-mono mt-1">
                    {water > 0 ? `${water} L` : '0 L'}
                  </p>
                  <div className="flex gap-1 mt-2">
                    <button onClick={() => addWater(0.25)} className="flex-1 py-1 rounded bg-bg-surface-3 border border-border text-[10px] font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">+250ml</button>
                    <button onClick={() => addWater(0.5)} className="flex-1 py-1 rounded bg-bg-surface-3 border border-border text-[10px] font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">+500ml</button>
                  </div>
                </div>

                {/* Hormonal Mood Card */}
                <div className="p-4 rounded-2xl border border-border bg-bg-surface-2 flex flex-col justify-between h-32 hover:border-border-bright transition-all">
                  <span className="text-xs font-bold text-text-muted uppercase">Mood State</span>
                  <p className="text-sm font-black text-brand-cyan mt-1 uppercase">
                    {mood}
                  </p>
                  <select
                    value={mood}
                    onChange={(e: any) => setMood(e.target.value)}
                    className="w-full py-1 bg-bg-surface-3 border border-border text-xs font-bold text-text-primary rounded-lg cursor-pointer text-center mt-2 focus:outline-none focus:border-brand-cyan appearance-none">
                    <option value="Focused">Focused</option>
                    <option value="Calm">Calm</option>
                    <option value="Energetic">Energetic</option>
                    <option value="Tired">Tired</option>
                  </select>
                </div>
              </>
            ) : cat === 'mental' ? (
              <>
                {/* Stress rating Card */}
                <div className="p-4 rounded-2xl border border-border bg-bg-surface-2 flex flex-col justify-between h-32 hover:border-border-bright transition-all">
                  <span className="text-xs font-bold text-text-muted uppercase">Stress level</span>
                  <p className="text-2xl font-black text-white font-mono mt-1">
                    {stressRating > 0 ? `${stressRating}/10` : '—'}
                  </p>
                  <div className="flex gap-1.5 mt-2">
                    <button onClick={() => logStress(-1)} className="flex-1 py-1 rounded-lg bg-bg-surface-3 border border-border text-xs font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">Lower</button>
                    <button onClick={() => logStress(1)} className="flex-1 py-1 rounded-lg bg-bg-surface-3 border border-border text-xs font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">Higher</button>
                  </div>
                </div>

                {/* Sleep Hours Card */}
                <div className="p-4 rounded-2xl border border-border bg-bg-surface-2 flex flex-col justify-between h-32 hover:border-border-bright transition-all">
                  <span className="text-xs font-bold text-text-muted uppercase">Sleep Duration</span>
                  <p className="text-2xl font-black text-white font-mono mt-1">
                    {sleep > 0 ? `${sleep} hrs` : '—'}
                  </p>
                  <div className="flex gap-1.5 mt-2">
                    <button onClick={() => adjustSleep(-0.5)} className="flex-1 py-1 rounded-lg bg-bg-surface-3 border border-border text-xs font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">-0.5</button>
                    <button onClick={() => adjustSleep(0.5)} className="flex-1 py-1 rounded-lg bg-bg-surface-3 border border-border text-xs font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">+0.5</button>
                  </div>
                </div>

                {/* Water Intake Card */}
                <div className="p-4 rounded-2xl border border-border bg-bg-surface-2 flex flex-col justify-between h-32 hover:border-border-bright transition-all">
                  <span className="text-xs font-bold text-text-muted uppercase">Water Intake</span>
                  <p className="text-2xl font-black text-white font-mono mt-1">
                    {water > 0 ? `${water} L` : '0 L'}
                  </p>
                  <div className="flex gap-1 mt-2">
                    <button onClick={() => addWater(0.25)} className="flex-1 py-1 rounded bg-bg-surface-3 border border-border text-[10px] font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">+250ml</button>
                    <button onClick={() => addWater(0.5)} className="flex-1 py-1 rounded bg-bg-surface-3 border border-border text-[10px] font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">+500ml</button>
                  </div>
                </div>

                {/* Mindfulness Minutes Card */}
                <div className="p-4 rounded-2xl border border-border bg-bg-surface-2 flex flex-col justify-between h-32 hover:border-border-bright transition-all">
                  <span className="text-xs font-bold text-text-muted uppercase">Mindfulness</span>
                  <p className="text-2xl font-black text-white font-mono mt-1">
                    {mindfulnessMins} m
                  </p>
                  <div className="flex gap-1.5 mt-2">
                    <button onClick={() => logMindfulness(-5)} className="flex-1 py-1 rounded-lg bg-bg-surface-3 border border-border text-xs font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">-5m</button>
                    <button onClick={() => logMindfulness(5)} className="flex-1 py-1 rounded-lg bg-bg-surface-3 border border-border text-xs font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">+5m</button>
                  </div>
                </div>
              </>
            ) : (
              <>
                {/* Weight Card */}
                <div className="p-4 rounded-2xl border border-border bg-bg-surface-2 flex flex-col justify-between h-32 hover:border-border-bright transition-all">
                  <span className="text-xs font-bold text-text-muted uppercase">Weight</span>
                  <p className="text-2xl font-black text-white font-mono mt-1">
                    {weight > 0 ? `${weight} kg` : '—'}
                  </p>
                  <div className="flex gap-1.5 mt-2">
                    <button onClick={() => adjustWeight(-0.1)} className="flex-1 py-1 rounded-lg bg-bg-surface-3 border border-border text-xs font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">-0.1</button>
                    <button onClick={() => adjustWeight(0.1)} className="flex-1 py-1 rounded-lg bg-bg-surface-3 border border-border text-xs font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">+0.1</button>
                  </div>
                </div>

                {/* Blood Sugar Card */}
                <div className="p-4 rounded-2xl border border-border bg-bg-surface-2 flex flex-col justify-between h-32 hover:border-border-bright transition-all">
                  <span className="text-xs font-bold text-text-muted uppercase">Blood Sugar</span>
                  <p className="text-2xl font-black text-white font-mono mt-1">
                    {bloodSugar > 0 ? `${bloodSugar} mg/dL` : '—'}
                  </p>
                  <div className="flex gap-1.5 mt-2">
                    <button onClick={() => setBloodSugar(p => Math.max(0, p - 1))} className="flex-1 py-1 rounded-lg bg-bg-surface-3 border border-border text-xs font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">-1</button>
                    <button onClick={() => setBloodSugar(p => p + 1)} className="flex-1 py-1 rounded-lg bg-bg-surface-3 border border-border text-xs font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">+1</button>
                  </div>
                </div>

                {/* Water Intake Card */}
                <div className="p-4 rounded-2xl border border-border bg-bg-surface-2 flex flex-col justify-between h-32 hover:border-border-bright transition-all">
                  <span className="text-xs font-bold text-text-muted uppercase">Water Intake</span>
                  <p className="text-2xl font-black text-white font-mono mt-1">
                    {water > 0 ? `${water} L` : '0 L'}
                  </p>
                  <div className="flex gap-1 mt-2">
                    <button onClick={() => addWater(0.25)} className="flex-1 py-1 rounded bg-bg-surface-3 border border-border text-[10px] font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">+250ml</button>
                    <button onClick={() => addWater(0.5)} className="flex-1 py-1 rounded bg-bg-surface-3 border border-border text-[10px] font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">+500ml</button>
                  </div>
                </div>

                {/* Blood Pressure Card */}
                <div className="p-4 rounded-2xl border border-border bg-bg-surface-2 flex flex-col justify-between h-32 hover:border-border-bright transition-all">
                  <span className="text-xs font-bold text-text-muted uppercase">Blood Pressure</span>
                  <p className="text-lg font-black text-white font-mono mt-1">
                    {systolic > 0 && diastolic > 0 ? `${systolic}/${diastolic}` : '—'}
                  </p>
                  <div className="flex gap-1 mt-2">
                    <button onClick={() => { setSystolic(p => p - 2); setDiastolic(p => p - 1) }} className="flex-1 py-1 rounded-lg bg-bg-surface-3 border border-border text-[10px] font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">Lower</button>
                    <button onClick={() => { setSystolic(p => p + 2); setDiastolic(p => p + 1) }} className="flex-1 py-1 rounded-lg bg-bg-surface-3 border border-border text-[10px] font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-all cursor-pointer">Higher</button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

      </div>

      {/* AI Health Advisor Panel */}
      <div className="bg-bg-surface p-6 rounded-3xl border border-border shadow-sm relative overflow-hidden group">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-border pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-bg-surface-2 border border-border">
              <Brain className="w-5 h-5 text-brand-cyan" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-text-primary">
                Your AI Health Advisor
              </h3>
              <p className="text-xs text-text-muted mt-0.5">
                Get personalized health tips based on your active profile parameters
              </p>
            </div>
          </div>
          <button
            onClick={runNeuralAdvisory}
            disabled={isGeneratingAI}
            className="px-5 py-3 bg-gradient-to-r from-brand-cyan to-brand-purple hover:opacity-90 disabled:opacity-50 text-bg-base rounded-xl font-bold text-xs flex items-center gap-2 cursor-pointer shadow-lg shadow-brand-cyan/15">
            {isGeneratingAI ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Getting advice...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Get Health Tips</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Active Profile indicators */}
          <div className="lg:col-span-4 space-y-4">
            <div className="p-4.5 rounded-2xl bg-bg-surface-2 border border-border space-y-3">
              <h4 className="text-xs font-bold text-text-primary border-b border-border pb-2 flex items-center gap-2">
                <Activity className="w-4 h-4 text-brand-cyan" />
                <span>Your Profile summary</span>
              </h4>
              
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center text-text-secondary">
                  <span>Age & Gender:</span>
                  <span className="font-bold text-white">{ageVal} yrs • {genderVal}</span>
                </div>
                <div className="flex justify-between items-center text-text-secondary">
                  <span>Activity Rating:</span>
                  <span className="font-bold text-white">{activityVal}</span>
                </div>
                <div className="flex justify-between items-center text-text-secondary">
                  <span>Est. Daily Calories:</span>
                  <span className="font-bold text-white">{bmr} kcal/day</span>
                </div>
                <div className="flex justify-between items-center text-text-secondary">
                  <span>Water Intake Goal:</span>
                  <span className="font-bold text-white">{waterTarget} Liters/day</span>
                </div>
              </div>
            </div>

            <div className="p-4.5 rounded-2xl bg-bg-surface-2 border border-border space-y-3">
              <h4 className="text-xs font-bold text-text-primary border-b border-border pb-2 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-brand-purple" />
                <span>Health Goals</span>
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {healthGoals.length > 0 ? (
                  healthGoals.map((g, i) => (
                    <span key={i} className="badge badge-purple">
                      {g}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-text-muted italic">No specific goals selected.</span>
                )}
              </div>

              <h4 className="text-xs font-bold text-text-primary border-b border-border pb-2 flex items-center gap-2 mt-4">
                <AlertTriangle className="w-4 h-4 text-red-400" />
                <span>Health Conditions</span>
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {medicalConditions.length > 0 ? (
                  medicalConditions.map((c, i) => (
                    <span key={i} className="badge badge-danger">
                      {c}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-success font-bold flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> No medical issues reported.
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* AI Response chat box */}
          <div className="lg:col-span-8 flex flex-col justify-between">
            <div className="w-full bg-bg-surface-2 border border-border rounded-2xl flex-1 flex flex-col overflow-hidden shadow-inner">
              
              <div ref={terminalRef} className="p-5 flex-1 overflow-y-auto text-sm text-text-primary leading-relaxed whitespace-pre-wrap h-[260px] max-h-[260px] select-text">
                {isGeneratingAI && !advisoryText ? (
                  <div className="flex flex-col items-center justify-center h-full space-y-3">
                    <Loader2 className="w-8 h-8 animate-spin text-brand-cyan" />
                    <p className="text-xs text-text-secondary font-bold animate-pulse">
                      {aiStepText}
                    </p>
                  </div>
                ) : advisoryText ? (
                  advisoryText
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center space-y-3 px-6 text-text-muted">
                    <Brain className="w-10 h-10 text-border-bright" />
                    <div>
                      <p className="text-sm font-bold text-text-primary">AI Health Advisor Ready</p>
                      <p className="text-xs text-text-muted mt-1">
                        Click the **Get Health Tips** button above to feed your parameters, medical profile, and goals into the advisor model.
                      </p>
                    </div>
                  </div>
                )}
                {(isGeneratingAI || isChatting) && advisoryText && (
                  <span className="inline-block w-1.5 h-3.5 bg-brand-cyan ml-0.5 animate-pulse" />
                )}
              </div>

              {/* Chat Input */}
              {advisoryText && !isGeneratingAI && (
                <div className="border-t border-border bg-bg-surface-3 p-3 flex gap-2.5 items-center">
                  <MessageSquare className="w-4 h-4 text-text-muted shrink-0" />
                  <input
                    type="text"
                    value={aiChatInput}
                    onChange={(e) => setAiChatInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') sendFollowUp() }}
                    placeholder="Ask a follow-up question..."
                    disabled={isChatting}
                    className="flex-1 bg-transparent text-xs text-text-primary placeholder:text-text-muted outline-none"
                  />
                  <button
                    onClick={sendFollowUp}
                    disabled={isChatting || !aiChatInput.trim()}
                    className="w-8 h-8 rounded-lg flex items-center justify-center bg-bg-base text-text-primary border border-border hover:border-brand-cyan transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isChatting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  </button>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Category Specific Loggers / Workflows */}
      <div className="grid grid-cols-1 gap-8">
        
        {/* Child tracker panel */}
        {cat === 'child' && childProfile && (
          <div className="bg-bg-surface p-6 rounded-3xl border border-border shadow-sm space-y-6">
            <div className="flex items-center gap-2 mb-4 border-b border-border pb-3">
              <Smile className="w-5 h-5 text-text-secondary" />
              <h3 className="text-lg font-bold text-text-primary">Child Wellness & Milestones</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* WHO Vaccine tracker */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted">Vaccination schedule Checklist</h4>
                <div className="space-y-2 text-xs">
                  {['bcg', 'hepb', 'dtap', 'ipv', 'mmr'].map(vaccine => {
                    const isChecked = childVaccines[vaccine] || false
                    return (
                      <label key={vaccine} className="flex items-center gap-3 p-3 bg-bg-surface-2 border border-border rounded-xl cursor-pointer hover:bg-bg-surface-3 transition-all select-none">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            setChildVaccines(prev => {
                              const next = { ...prev, [vaccine]: !prev[vaccine] }
                              setActivities(prevAct => [
                                { id: Date.now(), text: `Updated child vaccine: ${vaccine.toUpperCase()} (${!isChecked ? 'Administered' : 'Cleared'})`, time: 'Just now', type: 'profile' },
                                ...prevAct
                              ])
                              return next
                            })
                          }}
                          className="w-4 h-4 rounded text-brand-cyan border-border focus:ring-brand-cyan bg-bg-surface-3"
                        />
                        <span className="font-bold text-text-primary uppercase">{vaccine} Vaccine</span>
                      </label>
                    )
                  })}
                </div>
              </div>

              {/* Milestones guide */}
              <div className="p-4.5 rounded-2xl bg-bg-surface-2 border border-border space-y-3 text-xs leading-relaxed text-text-secondary">
                <h4 className="text-xs font-bold text-text-primary uppercase border-b border-border pb-1.5 flex items-center gap-1">
                  <Calendar className="w-4 h-4 text-brand-cyan" />
                  <span>Development milestones</span>
                </h4>
                <p>💡 <strong>Motor Skills:</strong> Support daily crawling and grasp play exercises.</p>
                <p>🗣️ <strong>Language:</strong> Speak directly and identify items to help improve child vocabulary.</p>
                <p>🍼 <strong>Feeding:</strong> Supplement meals with clean water/milk (~1.5L daily target).</p>
              </div>
            </div>
          </div>
        )}

        {/* Female health panel */}
        {cat === 'female' && (
          <div className="bg-bg-surface p-6 rounded-3xl border border-border shadow-sm space-y-6">
            <div className="flex items-center gap-2 mb-4 border-b border-border pb-3">
              <Calendar className="w-5 h-5 text-text-secondary" />
              <h3 className="text-lg font-bold text-text-primary">Female Wellness Cycle Phase</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              
              {/* Phase buttons selector */}
              <div className="md:col-span-7 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted">Cycle Phase Visualizer</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {['menstrual', 'follicular', 'ovulatory', 'luteal'].map(phase => (
                    <button
                      key={phase}
                      onClick={() => setActivePhase(phase as any)}
                      className={`py-3 px-3 rounded-xl border text-xs font-bold cursor-pointer transition-all uppercase ${
                        activePhase === phase
                          ? 'bg-brand-purple text-white border-brand-purple'
                          : 'bg-bg-surface-2 text-text-secondary border-border hover:bg-bg-surface-3'
                      }`}>
                      {phase}
                    </button>
                  ))}
                </div>

                <div className="p-4 rounded-xl border border-border bg-bg-surface-2 text-xs space-y-2 leading-relaxed text-text-secondary">
                  <p>🌸 <strong>Estrogen Level:</strong> {activePhase === 'ovulatory' || activePhase === 'follicular' ? 'High/Rising' : 'Low'}</p>
                  <p>🌸 <strong>Progesterone:</strong> {activePhase === 'luteal' ? 'Rising' : 'Low'}</p>
                  <p>💡 <strong>Tip:</strong> {activePhase === 'menstrual' ? 'Rest, warm herbal infusions, and adequate iron hydration.' : activePhase === 'follicular' ? 'Great window for moderate cardio exercises.' : activePhase === 'ovulatory' ? 'Energy is peak! Great for strength exercises.' : 'Incorporate fiber and limit sugar to prevent mood swings.'}</p>
                </div>
              </div>

              {/* Symptoms quick selector */}
              <div className="md:col-span-5 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted">Log Daily Symptoms</h4>
                <div className="flex flex-wrap gap-2">
                  {['Cramps', 'Fatigue', 'Bloating', 'Headache', 'Mood Swings'].map(symptom => {
                    const isChecked = loggedSymptoms.includes(symptom)
                    return (
                      <button
                        key={symptom}
                        onClick={() => toggleSymptom(symptom)}
                        className={`py-2 px-3 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                          isChecked
                            ? 'bg-danger/25 text-danger border-danger/40'
                            : 'bg-bg-surface-2 text-text-secondary border-border hover:bg-bg-surface-3 hover:text-text-primary'
                        }`}>
                        {symptom}
                      </button>
                    )
                  })}
                </div>

                {loggedSymptoms.length > 0 && (
                  <div className="p-3 bg-bg-surface-2 rounded-xl border border-border text-xs text-text-secondary italic">
                    📢 For {loggedSymptoms[0]}: rest, stay hydrated, and limit carbonated drinks.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Lifestyle & Metabolic Panel */}
        {cat === 'lifestyle' && (
          <div className="bg-bg-surface p-6 rounded-3xl border border-border shadow-sm space-y-6">
            <div className="flex items-center gap-2 mb-4 border-b border-border pb-3">
              <Activity className="w-5 h-5 text-text-secondary" />
              <h3 className="text-lg font-bold text-text-primary">Vitals & Calorie Log</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
              
              {/* Blood sugar & blood pressure fields */}
              <div className="md:col-span-7 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted">Vitals Log Form</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Sugar input */}
                  <div className="p-4.5 rounded-2xl bg-bg-surface-2 border border-border space-y-2">
                    <label className="block text-[10px] font-bold text-text-muted uppercase tracking-wider">Blood Sugar (mg/dL)</label>
                    <input
                      type="number"
                      value={bloodSugar || ''}
                      onChange={(e) => setBloodSugar(parseInt(e.target.value) || 0)}
                      placeholder="e.g. 96"
                      className="input-field"
                    />
                    <span className="text-[10px] text-text-secondary font-bold block text-center mt-1 uppercase">
                      {bloodSugar === 0 ? 'Not Logged' : bloodSugar < 100 ? 'Normal Fasting' : bloodSugar <= 125 ? 'Prediabetes' : 'High sugar'}
                    </span>
                  </div>

                  {/* BP input */}
                  <div className="p-4.5 rounded-2xl bg-bg-surface-2 border border-border space-y-2">
                    <label className="block text-[10px] font-bold text-text-muted uppercase tracking-wider">Blood Pressure (mmHg)</label>
                    <div className="flex gap-2 items-center">
                      <input
                        type="number"
                        value={systolic || ''}
                        onChange={(e) => setSystolic(parseInt(e.target.value) || 0)}
                        placeholder="Sys (120)"
                        className="w-full bg-bg-surface-3 border border-border text-text-primary rounded-xl p-2.5 text-xs text-center focus:outline-none focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan"
                      />
                      <span className="text-text-muted font-bold">/</span>
                      <input
                        type="number"
                        value={diastolic || ''}
                        onChange={(e) => setDiastolic(parseInt(e.target.value) || 0)}
                        placeholder="Dia (80)"
                        className="w-full bg-bg-surface-3 border border-border text-text-primary rounded-xl p-2.5 text-xs text-center focus:outline-none focus:border-brand-cyan focus:ring-1 focus:ring-brand-cyan"
                      />
                    </div>
                    <span className="text-[10px] text-text-secondary font-bold block text-center mt-1 uppercase">
                      {systolic === 0 || diastolic === 0 ? 'Not Logged' : systolic < 120 && diastolic < 80 ? 'Normal Blood Pressure' : 'Elevated / Stage 1'}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleSaveVitals}
                  disabled={syncingVitals || (!bloodSugar && !systolic && !diastolic)}
                  className="w-full py-3 bg-bg-surface-2 hover:bg-bg-surface-3 border border-border text-text-primary rounded-xl font-bold text-xs disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-1.5 cursor-pointer">
                  {syncingVitals ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                  <span>Save Vitals to Database</span>
                </button>
              </div>

              {/* Active Calorie Ring */}
              <div className="md:col-span-5 flex flex-col items-center justify-center p-5 rounded-2xl bg-bg-surface-2 border border-border">
                <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted self-start mb-4">Calorie Progress</h4>
                
                <div className="relative w-28 h-28 flex items-center justify-center mb-4">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="var(--bg-surface-3)"
                      strokeWidth="6"
                      fill="transparent"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="var(--cyan)"
                      strokeWidth="7.5"
                      fill="transparent"
                      strokeDasharray={2 * Math.PI * 40}
                      strokeDashoffset={2 * Math.PI * 40 * (1 - Math.min(calorieTarget, caloriesBurned) / calorieTarget)}
                      strokeLinecap="round"
                      className="transition-all duration-700 ease-out"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-xl font-black text-white font-mono">{caloriesBurned || 0}</span>
                    <span className="text-[9px] text-text-secondary font-bold uppercase">/ {calorieTarget} kcal</span>
                  </div>
                </div>

                <div className="flex gap-2 w-full">
                  <button
                    onClick={() => addCalories(50)}
                    className="flex-1 py-1.5 bg-bg-surface-3 border border-border rounded-lg text-[10px] font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-colors cursor-pointer">
                    +50 Kcal
                  </button>
                  <button
                    onClick={() => addCalories(150)}
                    className="flex-1 py-1.5 bg-bg-surface-3 border border-border rounded-lg text-[10px] font-bold text-text-secondary hover:text-white hover:border-brand-cyan transition-colors cursor-pointer">
                    +150 Kcal
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Mental health breathing coach */}
        {cat === 'mental' && (
          <div className="bg-bg-surface p-6 rounded-3xl border border-border shadow-sm space-y-6">
            <div className="flex items-center gap-2 mb-4 border-b border-border pb-3">
              <Smile className="w-5 h-5 text-text-secondary" />
              <h3 className="text-lg font-bold text-text-primary">Guided Box Breathing Coach</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              {/* Interactive Coach Circle */}
              <div className="flex flex-col items-center justify-center p-4">
                <div 
                  className={`w-36 h-36 rounded-full border border-border bg-bg-surface-2 flex flex-col items-center justify-center transition-all duration-[4000ms] ${
                    breathingState === 'inhale' ? 'scale-120 bg-success/20 border-success' :
                    breathingState === 'hold-in' ? 'scale-120 bg-brand-cyan/20 border-brand-cyan' :
                    breathingState === 'exhale' ? 'scale-100 bg-warning/20 border-warning' :
                    breathingState === 'hold-out' ? 'scale-100 bg-bg-surface-3' : 'scale-100'
                  }`}>
                  <span className="text-xs font-bold text-text-secondary uppercase tracking-widest">
                    {breathingState === 'idle' ? 'Ready' : breathingState.toUpperCase()}
                  </span>
                  <span className="text-2xl font-black text-white font-mono mt-1">
                    {breathingActive ? `${breathingSeconds}s` : '—'}
                  </span>
                </div>

                <button
                  onClick={() => setBreathingActive(!breathingActive)}
                  className="btn-primary mt-6 text-xs font-semibold rounded-xl cursor-pointer py-2.5 px-5">
                  {breathingActive ? 'Stop Breath Coach' : 'Start 4-4-4-4 Breath Coach'}
                </button>
              </div>

              {/* Instructions */}
              <div className="p-4.5 rounded-2xl bg-bg-surface-2 border border-border space-y-3.5 text-xs leading-relaxed text-text-secondary">
                <h4 className="text-xs font-bold text-text-primary uppercase border-b border-border pb-1 flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-brand-cyan" />
                  <span>How Box Breathing works</span>
                </h4>
                <p>1. 🧘 <strong>Inhale:</strong> Breathe in slowly through your nose for 4 seconds (watch circle expand).</p>
                <p>2. 🧘 <strong>Hold:</strong> Keep air inside your lungs for 4 seconds.</p>
                <p>3. 🧘 <strong>Exhale:</strong> Release air slowly from your mouth for 4 seconds (watch circle shrink).</p>
                <p>4. 🧘 <strong>Hold:</strong> Maintain empty lungs for 4 seconds before starting next inhale.</p>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Quick Action buttons */}
      <div className="bg-bg-surface p-5 rounded-3xl border border-border shadow-sm">
        <h3 className="text-xs font-bold uppercase tracking-wider text-text-muted mb-4 flex items-center gap-2">
          <Plus className="w-4.5 h-4.5 text-text-muted" />
          <span>Quick Actions</span>
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <button
            onClick={() => setShowUploadModal(true)}
            className="p-4 rounded-xl border border-border bg-bg-surface-2 hover:bg-bg-surface-3 hover:border-brand-cyan transition-all text-left flex items-start gap-3 cursor-pointer">
            <Upload className="w-5 h-5 text-brand-cyan mt-0.5 shrink-0" />
            <div>
              <p className="font-bold text-sm text-text-primary">Upload Lab Report</p>
              <p className="text-xs text-text-muted mt-0.5">Upload new blood panel or urine screening PDF</p>
            </div>
          </button>

          <Link
            href="/user/appointments"
            className="p-4 rounded-xl border border-border bg-bg-surface-2 hover:bg-bg-surface-3 hover:border-brand-cyan transition-all text-left flex items-start gap-3">
            <Calendar className="w-5 h-5 text-brand-purple mt-0.5 shrink-0" />
            <div>
              <p className="font-bold text-sm text-text-primary">Book Consultation</p>
              <p className="text-xs text-text-muted mt-0.5">Schedule a video consult with a verified doctor</p>
            </div>
          </Link>

          <Link
            href="/user/records"
            className="p-4 rounded-xl border border-border bg-bg-surface-2 hover:bg-bg-surface-3 hover:border-brand-cyan transition-all text-left flex items-start gap-3">
            <FileText className="w-5 h-5 text-brand-cyan mt-0.5 shrink-0" />
            <div>
              <p className="font-bold text-sm text-text-primary">View Medical Records</p>
              <p className="text-xs text-text-muted mt-0.5">Access prescriptions, history, and uploaded reports</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Upload Biomarkers Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="relative w-full max-w-md bg-bg-surface p-6 border border-border-bright shadow-2xl rounded-3xl animate-scale-in">
            <button
              onClick={() => setShowUploadModal(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-bg-surface-2 border border-border flex items-center justify-center text-text-secondary hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-lg font-bold text-text-primary mb-1 flex items-center gap-2">
              <Upload className="w-5 h-5 text-brand-cyan" /> Upload Lab Report
            </h3>
            <p className="text-xs text-text-muted mb-6">
              Select your lab PDF or image to sync it with your wellness biomarkers.
            </p>

            {uploadSuccess ? (
              <div className="py-8 text-center space-y-4 animate-fade-in">
                <div className="w-12 h-12 rounded-full bg-success/20 border border-success/40 text-success flex items-center justify-center mx-auto animate-bounce">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-text-primary text-sm uppercase tracking-wider">Report uploaded successfully!</h4>
              </div>
            ) : (
              <form onSubmit={handleUploadSubmit} className="space-y-4">
                <div className="border-2 border-dashed border-border bg-bg-surface-2 p-6 rounded-2xl text-center cursor-pointer hover:border-brand-cyan transition-colors relative">
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) setBiomarkerFile(file.name)
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <FileText className="w-8 h-8 text-text-muted mx-auto mb-2" />
                  <span className="block text-xs font-bold text-text-primary">
                    {biomarkerFile ? biomarkerFile : 'Click to select report file'}
                  </span>
                  <span className="block text-[10px] text-text-muted mt-1">
                    PDF, PNG, or JPG up to 10MB
                  </span>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowUploadModal(false)
                      setBiomarkerFile(null)
                    }}
                    className="flex-1 py-3 bg-bg-surface-2 hover:bg-bg-surface-3 text-text-secondary hover:text-white border border-border font-semibold rounded-xl text-sm transition-all cursor-pointer">
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={uploadingFile || !biomarkerFile}
                    className="flex-1 py-3 bg-gradient-to-r from-brand-cyan to-brand-purple text-bg-base font-bold rounded-xl text-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                    {uploadingFile && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>Upload Report</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Add Child Profile Modal */}
      {showChildModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="relative w-full max-w-md bg-bg-surface p-6 border border-border-bright shadow-2xl rounded-3xl animate-scale-in">
            <button
              onClick={() => setShowChildModal(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-bg-surface-2 border border-border flex items-center justify-center text-text-secondary hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-lg font-bold text-text-primary mb-1 flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-brand-cyan" /> Create Child Profile
            </h3>
            <p className="text-xs text-text-muted mb-6">
              Enter your child's information below to create a growth and immunization tracking profile.
            </p>

            {childSuccess ? (
              <div className="py-8 text-center space-y-4 animate-fade-in">
                <div className="w-12 h-12 rounded-full bg-success/20 border border-success/40 text-success flex items-center justify-center mx-auto animate-bounce">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-text-primary text-sm uppercase tracking-wider font-mono">Profile saved!</h4>
              </div>
            ) : (
              <form onSubmit={handleChildSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider">
                    Child's Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={childNameInput}
                    onChange={(e) => setChildNameInput(e.target.value)}
                    placeholder="e.g. Leo Mitchell"
                    className="input-field"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      required
                      value={childDobInput}
                      onChange={(e) => setChildDobInput(e.target.value)}
                      className="input-field"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider">
                      Gender
                    </label>
                    <select
                      required
                      value={childGenderInput}
                      onChange={(e: any) => setChildGenderInput(e.target.value)}
                      className="input-field cursor-pointer">
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider">
                      Initial Height (cm)
                    </label>
                    <input
                      type="number"
                      value={childHeightInput}
                      onChange={(e) => setChildHeightInput(e.target.value)}
                      placeholder="e.g. 86"
                      className="input-field"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider">
                      Initial Weight (kg)
                    </label>
                    <input
                      type="number"
                      value={childWeightInput}
                      onChange={(e) => setChildWeightInput(e.target.value)}
                      placeholder="e.g. 12"
                      className="input-field"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowChildModal(false)
                    }}
                    className="flex-1 py-3 bg-bg-surface-2 hover:bg-bg-surface-3 text-text-secondary hover:text-white border border-border font-semibold rounded-xl text-sm transition-all cursor-pointer">
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-gradient-to-r from-brand-cyan to-brand-purple text-bg-base font-bold rounded-xl text-sm transition-all cursor-pointer">
                    Save Profile
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  )
}
