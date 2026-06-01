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
  Settings,
  Sparkle,
  Send,
  Dumbbell,
  Zap,
  MessageSquare
} from 'lucide-react'
import Link from 'next/link'
import StatsCard from '@/components/dashboard/StatsCard'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/hooks/useUser'

export default function UserDashboard() {
  const { user, profile, loading: userLoading } = useUser()
  const supabase = createClient()

  // Physiological States
  const [water, setWater] = useState(2.1)
  const [maxWater] = useState(3.0)
  const [weight, setWeight] = useState(72.4)
  const [sleep, setSleep] = useState(7.5)
  const [mood, setMood] = useState<'Energetic' | 'Calm' | 'Focused' | 'Tired'>('Focused')
  
  // AI Neural Advisor States
  const [advisoryText, setAdvisoryText] = useState<string>('')
  const [isGeneratingAI, setIsGeneratingAI] = useState<boolean>(false)
  const [aiStepText, setAiStepText] = useState<string>('')
  const [syncingVitals, setSyncingVitals] = useState<boolean>(false)
  const [aiChatInput, setAiChatInput] = useState<string>('')
  const [isChatting, setIsChatting] = useState<boolean>(false)
  const terminalRef = useRef<HTMLDivElement>(null)

  // Modals Toggles
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [showChildModal, setShowChildModal] = useState(false)
  const [showCycleModal, setShowCycleModal] = useState(false)
  
  // Biomarker Upload States
  const [uploadingFile, setUploadingFile] = useState(false)
  const [uploadSuccess, setUploadSuccess] = useState(false)
  const [biomarkerFile, setBiomarkerFile] = useState<string | null>(null)
  
  // Child Profile States
  const [childName, setChildName] = useState('')
  const [childAge, setChildAge] = useState('')
  const [childGender, setChildGender] = useState('')
  const [childSuccess, setChildSuccess] = useState(false)

  // Gender-specific initial activity logs
  const getInitialActivities = () => {
    const commonActivities = [
      { id: 2, text: 'Lipid biomarker analysis complete - optimal markers', time: '2 hours ago', type: 'biomarker' },
      { id: 3, text: 'Cardiac resting heart rate synced - 58 bpm average', time: '4 hours ago', type: 'heart' }
    ]

    if (profile?.gender === 'Female') {
      return [
        { id: 1, text: 'Hormonal balance tracking synced - estrogen within range', time: '10 mins ago', type: 'cycle' },
        ...commonActivities,
        { id: 4, text: 'Follicular phase nutrient plan calibrated', time: 'Yesterday', type: 'cycle' }
      ]
    } else if (profile?.gender === 'Male') {
      return [
        { id: 1, text: 'Testosterone baseline synced - optimal anabolic markers', time: '10 mins ago', type: 'heart' },
        ...commonActivities,
        { id: 4, text: 'Muscle recovery index: 94% - Progressive overload ready', time: 'Yesterday', type: 'profile' }
      ]
    } else {
      return [
        { id: 1, text: 'Circadian sync complete - 92% recovery score', time: '10 mins ago', type: 'sleep' },
        ...commonActivities,
        { id: 4, text: 'Endocrine wellness baseline established - all markers green', time: 'Yesterday', type: 'profile' }
      ]
    }
  }

  // Live Activity Log list state (receives updates from logging water, etc.)
  const [activities, setActivities] = useState<Array<{id: number, text: string, time: string, type: string}>>([])

  // Initialize gender-specific activities when profile loads
  useEffect(() => {
    if (profile) {
      setActivities(getInitialActivities())
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.gender])

  // Hydrate initial state values from Supabase profile on load
  useEffect(() => {
    if (profile) {
      if (profile.weight) setWeight(profile.weight)
      if (profile.sleep_hours) setSleep(profile.sleep_hours)
    }
  }, [profile])

  // Mifflin-St Jeor BMR & TDEE Calculations based on active profile
  const ageVal = profile?.age || 30
  const heightVal = profile?.height || 175
  const genderVal = profile?.gender || 'Male'
  const activityVal = profile?.activity_level || 'Moderate'
  const healthGoals = profile?.health_goals || []
  const medicalConditions = profile?.medical_conditions || []

  // Basal Metabolic Rate
  let bmr = Math.round(10 * weight + 6.25 * heightVal - 5 * ageVal)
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

  // Water Target (Liters)
  const waterTarget = parseFloat((weight * 0.035 + (activityVal === 'Active' || activityVal === 'Very Active' ? 0.8 : 0.3)).toFixed(1))

  // Protein Target (grams)
  let proteinFactor = 1.2
  if (healthGoals.includes('Muscle Gain') || healthGoals.includes('Sports Performance')) proteinFactor = 1.8
  else if (healthGoals.includes('Weight Loss')) proteinFactor = 1.5
  const proteinTarget = Math.round(weight * proteinFactor)

  // Dynamic Cellular Health Score Index calculation
  const getCellularScore = () => {
    let baseScore = 82
    if (sleep >= 7 && sleep <= 9) baseScore += 5
    else baseScore -= Math.round(Math.abs(8 - sleep) * 4)

    if (activityVal === 'Very Active') baseScore += 8
    else if (activityVal === 'Active') baseScore += 5
    else if (activityVal === 'Moderate') baseScore += 2
    else if (activityVal === 'Sedentary') baseScore -= 8

    if (medicalConditions.length > 0) {
      baseScore -= (medicalConditions.length * 6)
    }

    return Math.max(45, Math.min(98, baseScore))
  }

  const cellularScore = getCellularScore()

  // Dynamic Biological Age calculation
  const getBiologicalAge = () => {
    let ageModifier = 0
    if (sleep >= 7.5 && sleep <= 8.5) ageModifier -= 1.2
    else if (sleep < 6) ageModifier += 1.8

    if (activityVal === 'Active' || activityVal === 'Very Active') ageModifier -= 2.0
    else if (activityVal === 'Sedentary') ageModifier += 2.2

    ageModifier += (medicalConditions.length * 1.5)
    return parseFloat((ageVal + ageModifier).toFixed(1))
  }

  const biologicalAge = getBiologicalAge()

  // Sync vitals to Supabase profiles
  const syncTelemetry = async (updatedWeight: number, updatedSleep: number) => {
    if (!user) return
    setSyncingVitals(true)
    try {
      await supabase
        .from('profiles')
        .update({
          weight: updatedWeight,
          sleep_hours: updatedSleep,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id)
    } catch (err) {
      console.error('Failed to sync telemetry:', err)
    } finally {
      setSyncingVitals(false)
    }
  }

  // Hydration increase trigger
  const addWater = (amount: number) => {
    const nextWater = Math.min(water + amount, maxWater)
    setWater(parseFloat(nextWater.toFixed(2)))
    
    // Add dynamic activity log
    const newAct = {
      id: Date.now(),
      text: `Hydration logged: +${amount * 1000}ml (Telemetry Sync)`,
      time: 'Just now',
      type: 'water'
    }
    setActivities([newAct, ...activities])
  }

  // Weight decrease/increase triggers
  const adjustWeight = async (amount: number) => {
    const nextWeight = parseFloat((weight + amount).toFixed(1))
    setWeight(nextWeight)
    await syncTelemetry(nextWeight, sleep)
  }

  // Sleep adjustment
  const adjustSleep = async (amount: number) => {
    const nextSleep = Math.max(3, Math.min(12, parseFloat((sleep + amount).toFixed(1))))
    setSleep(nextSleep)
    await syncTelemetry(weight, nextSleep)
  }

  // Biomarker File select trigger
  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!biomarkerFile) return
    setUploadingFile(true)
    
    // Sci-fi upload simulation
    setTimeout(() => {
      setUploadingFile(false)
      setUploadSuccess(true)
      
      const newAct = {
        id: Date.now(),
        text: `New Biomarker Panel Analyzed: "${biomarkerFile}" - Calibrated profiles`,
        time: 'Just now',
        type: 'biomarker'
      }
      setActivities([newAct, ...activities])
      
      setTimeout(() => {
        setShowUploadModal(false)
        setUploadSuccess(false)
        setBiomarkerFile(null)
      }, 1500)
    }, 2000)
  }

  // Add Child trigger
  const handleChildSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!childName || !childAge || !childGender) return
    
    setChildSuccess(true)
    
    const newAct = {
      id: Date.now(),
      text: `Linked Child Profile: ${childName} (${childAge} yo, ${childGender}) to Account`,
      time: 'Just now',
      type: 'profile'
    }
    setActivities([newAct, ...activities])
    
    setTimeout(() => {
      setShowChildModal(false)
      setChildSuccess(false)
      setChildName('')
      setChildAge('')
      setChildGender('')
    }, 1500)
  }

  // Mood color maps
  const getMoodColor = (m: string) => {
    switch (m) {
      case 'Energetic': return 'text-orange-400 bg-orange-500/10 border-orange-500/30'
      case 'Calm': return 'text-[var(--success)] bg-emerald-500/10 border-emerald-500/30'
      case 'Focused': return 'text-[var(--cyan)] bg-cyan-500/10 border-cyan-500/30'
      case 'Tired': return 'text-purple-400 bg-purple-500/10 border-purple-500/30'
      default: return 'text-[var(--text-muted)] bg-[#0A1224] border-[#1E3A5F]'
    }
  }

  // Dual-Engine AI Advisor Run function (Secure Server-Side Route)
  const runNeuralAdvisory = async () => {
    setIsGeneratingAI(true)
    setAdvisoryText('')
    
    const stages = [
      'INTERFACING NEURAL COGNITIVE PATHWAY...',
      'HARVESTING BIO-METRIC METADATA...',
      'DECRYPTING ENDOCRINE TELEMETRY...',
      'CALIBRATING METABOLIC BASES...',
      'SYNTHESIZING CELLULAR ACTION BLUEPRINTS...'
    ]
    
    for (let i = 0; i < stages.length; i++) {
      setAiStepText(stages[i])
      await new Promise(resolve => setTimeout(resolve, 500))
    }

    let rawText = ''
    let usedLLM = false

    // 1. Try Secure Server-Side Groq AI Route
    try {
      setAiStepText('ESTABLISHING SECURE LINK TO GROQ NEURAL CORE...')
      const response = await fetch('/api/ai/advisory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          age: ageVal,
          gender: genderVal,
          weight,
          height: heightVal,
          sleep,
          activityLevel: activityVal,
          healthGoals,
          medicalConditions,
          bmr,
          tdee,
          waterTarget,
          proteinTarget
        })
      })

      if (response.ok) {
        const data = await response.json()
        rawText = data.content || ''
        usedLLM = true
      } else {
        const errData = await response.json().catch(() => ({}))
        console.warn('Server advisory failed:', errData.error || response.status)
      }
    } catch (err) {
      console.warn('Advisory API unreachable, trying browser AI:', err)
    }

    // 2. Try Browser AI Gemini Nano Core (Experimental)
    if (!usedLLM) {
      try {
        const w = window as any
        if (w.ai && w.ai.assistant) {
          setAiStepText('INVOKING BROWSER GEMINI NANO CORE...')
          const capabilities = await w.ai.assistant.capabilities()
          if (capabilities.available !== 'no') {
            const session = await w.ai.assistant.create({
              systemPrompt: "You are Praan's clinical AI bio-advisor. Analyze the patient's metrics and offer custom chronobiology, metabolic, and clinical guidance."
            })
            const prompt = `Analyze patient: Age: ${ageVal}, Gender: ${genderVal}, Weight: ${weight}kg, Height: ${heightVal}cm, Sleep: ${sleep}h, Activity Level: ${activityVal}, Health Goals: ${healthGoals.join(', ')}, Medical Conditions: ${medicalConditions.join(', ')}. Target Water: ${waterTarget}L, BMR: ${bmr}kcal, TDEE: ${tdee}kcal. Give structured advisory including metabolic focus, target macronutrients (protein ${proteinTarget}g), chronobiology tips, and medical precautions if any.`
            rawText = await session.prompt(prompt)
            usedLLM = true
          }
        }
      } catch (e) {
        console.warn('Browser AI not available, using Clinical Synthesis Pipeline:', e)
      }
    }

    // 3. Fallback to Premium Clinical Synthesis Engine (Offline / Safe execution)
    if (!usedLLM) {
      setAiStepText('COMPILE SYSTEM: CLINICAL SYNTHESIS PIPELINE')
      await new Promise(resolve => setTimeout(resolve, 500))
      
      const fastingWindow = healthGoals.includes('Weight Loss') ? '16/8 Circadian Fast (12:00 PM - 8:00 PM)' : '14/10 Homeostatic Fast (9:00 AM - 7:00 PM)'
      const recoveryProtocol = sleep < 6.5 ? 'REM Phase Recovery: 20-min non-sleep deep rest (NSDR) afternoon sync' : 'Optimal endocrine recharge: 10 mins morning sun tracking + breathwork'
      
      let goalsSection = ''
      if (healthGoals.length > 0) {
        goalsSection = `\n• METABOLIC PROTOCOL [${healthGoals.join(' & ')}]:\n`
        if (healthGoals.includes('Weight Loss')) {
          goalsSection += `  - Lipolysis Trigger: Target caloric deficit enforced at -350 kcal/day (Target: ${tdee - 350} kcal).\n  - Fat Oxidation Focus: Low-intensity steady state (LISS) exercise in a fasted circadian window.\n`
        }
        if (healthGoals.includes('Muscle Gain') || healthGoals.includes('Sports Performance') || healthGoals.includes('Sports Endurance')) {
          goalsSection += `  - Hypertrophy Target: Energy surplus calibrated at +300 kcal/day (Target: ${tdee + 300} kcal).\n  - Muscle Synthesis: Synthesize ${proteinTarget}g daily protein. Sync resistance training to morning testosterone surge.\n`
        }
        if (healthGoals.includes('Cardio Fitness') || healthGoals.includes('Sports Endurance')) {
          goalsSection += `  - Cardiovascular Drift: Train at lactate threshold (Zone 2 cardio) twice weekly.\n  - Vascular Health: Supplement Omega-3 fatty acids to optimize nitric oxide bioavailability.\n`
        }
        if (healthGoals.includes('Better Sleep')) {
          goalsSection += `  - Melatonin Protocol: Dim blue light 2h before bed. Target 7.5-9h sleep.\n  - Magnesium Glycinate: 400mg 30 mins before sleep for deep REM enhancement.\n`
        }
        if (healthGoals.includes('Diabetes Control')) {
          goalsSection += `  - Glucose Management: Pre-load meals with 10g soluble fiber.\n  - Post-Prandial Protocol: 10-min walk within 30 mins after meals for insulin-independent glucose uptake.\n`
        }
        if (healthGoals.includes('BP Regulation')) {
          goalsSection += `  - Sodium Cap: Max 1,500mg/day. Increase potassium to 4,700mg/day.\n  - DASH Aligned: 4-5 servings fruits, 4-5 servings vegetables daily.\n`
        }
      } else {
        goalsSection = `\n• METABOLIC BASICS [GENERAL WELLNESS]:\n  - Caloric Balance: Sync intake with TDEE (~${tdee} kcal).\n  - Balanced Macronutrients: 40% clean carbs, 30% lean proteins, 30% healthy lipids.\n`
      }

      // Gender-specific fallback sections
      let genderSection = ''
      if (genderVal === 'Female') {
        genderSection = `\n• HORMONAL PROTOCOL [FEMALE]:\n  - Track estrogen/progesterone via cycle phase awareness.\n  - Iron optimization: Include heme-iron sources (lean meat, spinach) with vitamin C.\n  - Calcium target: 1,000mg/day for bone density maintenance.\n`
        if (healthGoals.includes('PCOS Management')) {
          genderSection += `  - PCOS Protocol: Anti-inflammatory diet, inositol supplementation, 150min moderate exercise/week.\n`
        }
      } else if (genderVal === 'Male') {
        genderSection = `\n• ANABOLIC PROTOCOL [MALE]:\n  - Testosterone Optimization: Prioritize zinc (11mg/day), vitamin D3, compound lifts.\n  - Sleep-Testosterone Axis: 7-9h sleep critical for nocturnal testosterone synthesis.\n  - Creatine Monohydrate: 5g/day for ATP regeneration and lean mass support.\n`
      } else {
        genderSection = `\n• ENDOCRINE BALANCE [INDIVIDUAL]:\n  - Monitor stress-cortisol interactions with adaptogenic support.\n  - Comprehensive micronutrient panel recommended quarterly.\n  - Focus on metabolic flexibility through varied training modalities.\n`
      }

      let medicalSection = ''
      if (medicalConditions.length > 0) {
        medicalSection = `\n[⚠️ CLINICAL WARNING OVERLAYS DETECTED]\n`
        medicalConditions.forEach(cond => {
          if (cond.toLowerCase().includes('hypertension') || cond.toLowerCase().includes('blood pressure')) {
            medicalSection += `• DANGER [HYPERTENSION ALERT]: Cap sodium intake at 1,500mg/day. Keep daily magnesium at 400mg. Do not perform high-intensity valsalva isometric maneuvers without telemetry screening.\n`
          } else if (cond.toLowerCase().includes('diabetes') || cond.toLowerCase().includes('sugar')) {
            medicalSection += `• DANGER [GLUCOSE BASELINE DEVIATION]: Pre-load high-carb meals with soluble fiber. Perform mandatory 10-minute active movement immediately after meals to maximize insulin-independent muscle glucose uptake.\n`
          } else if (cond.toLowerCase().includes('asthma') || cond.toLowerCase().includes('copd')) {
            medicalSection += `• CAUTION [BRONCHIAL STRICTION RISK]: Maintain bronchial warmth; avoid cold-dry high intensity interval stress. Sync medication times to circadian triggers.\n`
          } else if (cond.toLowerCase().includes('thyroid')) {
            medicalSection += `• CAUTION [THYROID DYSREGULATION]: Monitor TSH/T4 quarterly. Avoid soy-heavy meals near medication. Prioritize selenium (55μg/day) and iodine.\n`
          } else if (cond.toLowerCase().includes('pcos') || cond.toLowerCase().includes('pcod')) {
            medicalSection += `• WARNING [PCOS ENDOCRINE ALERT]: Anti-inflammatory protocol active. Reduce refined carbs. Include inositol and chromium supplementation.\n`
          } else if (cond.toLowerCase().includes('cholesterol')) {
            medicalSection += `• WARNING [LIPID PROFILE DEVIATION]: Increase soluble fiber to 10-25g/day. Omega-3 supplementation recommended. Limit saturated fat to <7% of total calories.\n`
          } else {
            medicalSection += `• WARNING [${cond.toUpperCase()} RISK]: Ensure hydration remains in green zone. Tailor athletic loading indices and monitor symptoms before physical exertion.\n`
          }
        })
      } else {
        medicalSection = `\n• BIO-SYSTEM INTEGRITY: Optimal cellular profiles. Zero immediate systemic risk vectors identified in active onboarding telemetry.\n`
      }

      rawText = `[PRAAN NEURAL BIO-ADVISOR • CLINICAL SYNTHESIS v3.0]
SYSTEM STATUS: DECRYPTED & SYNCED
PATIENT: ${genderVal} • ${ageVal} years • ${weight}kg • ${heightVal}cm

• BIO-METRIC TELEMETRY CONSOLE:
  - Estimated Basal Metabolic Rate (BMR): ${bmr} kcal/day
  - Active Total Energy Expenditure (TDEE): ${tdee} kcal/day
  - Personalized Hydration Target: ${waterTarget} Liters/day
  - Protein Synthesis Target: ${proteinTarget} grams/day
${goalsSection}${genderSection}${medicalSection}
• DAILY CIRCADIAN BLUEPRINT:
  - Recommended Circadian Fasting Window: ${fastingWindow}
  - Recommended Cellular Recovery Protocol: ${recoveryProtocol}
  
[DISCLAIMER: AI-synthesized telemetry dashboard for informational purposes. Sync with your Praan doctor on /user/appointments before altering high-risk therapies.]`
    }

    // Typewriter animation
    let currentIndex = 0
    const interval = setInterval(() => {
      if (currentIndex <= rawText.length) {
        setAdvisoryText(rawText.substring(0, currentIndex))
        currentIndex += 3
        // Auto-scroll terminal
        if (terminalRef.current) {
          terminalRef.current.scrollTop = terminalRef.current.scrollHeight
        }
      } else {
        clearInterval(interval)
        setIsGeneratingAI(false)
        
        const newAct = {
          id: Date.now(),
          text: `Generated AI bio-synthesis advisory (${usedLLM ? 'Groq Neural Core' : 'Clinical Synthesis'}).`,
          time: 'Just now',
          type: 'mood'
        }
        setActivities(prev => [newAct, ...prev])
      }
    }, 12)
  }

  // Follow-up AI Chat function
  const sendFollowUp = async () => {
    if (!aiChatInput.trim() || isChatting) return
    const question = aiChatInput.trim()
    setAiChatInput('')
    setIsChatting(true)

    // Append the question to terminal
    setAdvisoryText(prev => prev + `\n\n━━━ FOLLOW-UP QUERY ━━━\n> ${question}\n\n[PROCESSING...]`)
    
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight
    }

    try {
      const response = await fetch('/api/ai/advisory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          age: ageVal,
          gender: genderVal,
          weight,
          height: heightVal,
          sleep,
          activityLevel: activityVal,
          healthGoals,
          medicalConditions,
          bmr,
          tdee,
          waterTarget,
          proteinTarget,
          followUpQuestion: question,
          previousContext: advisoryText.substring(0, 2000)
        })
      })

      if (response.ok) {
        const data = await response.json()
        const answer = data.content || 'Unable to generate response.'
        // Replace [PROCESSING...] with the actual answer via typewriter
        setAdvisoryText(prev => prev.replace('\n[PROCESSING...]', ''))
        let idx = 0
        const chatInterval = setInterval(() => {
          if (idx <= answer.length) {
            setAdvisoryText(prev => {
              const base = prev.endsWith('\n') ? prev : prev
              return base.substring(0, base.length) + answer.substring(0, idx)
            })
            idx += 2
            if (terminalRef.current) {
              terminalRef.current.scrollTop = terminalRef.current.scrollHeight
            }
          } else {
            clearInterval(chatInterval)
            setIsChatting(false)
          }
        }, 12)
      } else {
        setAdvisoryText(prev => prev.replace('[PROCESSING...]', '[ERROR: Unable to reach AI service. Try again later.]'))
        setIsChatting(false)
      }
    } catch (err) {
      setAdvisoryText(prev => prev.replace('[PROCESSING...]', '[ERROR: Network error. Check connection.]'))
      setIsChatting(false)
    }
  }

  // Dynamic Health Alerts based on real user data
  const getHealthAlerts = () => {
    const alerts: Array<{ severity: 'critical' | 'warning' | 'optimal'; title: string; description: string }> = []

    // Sleep-based alerts
    if (sleep < 6) {
      alerts.push({
        severity: 'critical',
        title: 'Critical Sleep Deficit Detected',
        description: `Sleep logged at ${sleep}h — significantly below the 7-9h optimal range. This impacts cortisol, testosterone, and immune function. Prioritize sleep hygiene immediately.`
      })
    } else if (sleep < 7) {
      alerts.push({
        severity: 'warning',
        title: 'Sub-Optimal Sleep Duration',
        description: `Sleep at ${sleep}h is below optimal. Target 7.5-8.5h for complete REM cycles and hormonal recovery.`
      })
    }

    // Hydration alerts
    if (water < waterTarget * 0.5) {
      alerts.push({
        severity: 'critical',
        title: 'Severe Dehydration Risk',
        description: `Water intake at ${water}L is ${Math.round((1 - water / waterTarget) * 100)}% below your ${waterTarget}L target. This impacts kidney function and cognitive performance.`
      })
    } else if (water < waterTarget * 0.7) {
      alerts.push({
        severity: 'warning',
        title: 'Hydration Below Target',
        description: `Current intake ${water}L needs ${(waterTarget - water).toFixed(1)}L more to reach your ${waterTarget}L daily target.`
      })
    }

    // Medical condition alerts
    medicalConditions.forEach(cond => {
      const c = cond.toLowerCase()
      if (c.includes('diabetes') || c.includes('sugar')) {
        alerts.push({
          severity: 'warning',
          title: 'Glucose Monitoring Active',
          description: 'Diabetes management requires consistent post-meal walks and fiber pre-loading. Log your glucose readings in Lifestyle tracker.'
        })
      }
      if (c.includes('hypertension') || c.includes('blood pressure')) {
        alerts.push({
          severity: 'warning',
          title: 'Blood Pressure Monitoring Active',
          description: 'Maintain sodium below 1,500mg/day. Log BP readings regularly in Lifestyle tracker.'
        })
      }
      if ((c.includes('pcos') || c.includes('pcod')) && genderVal === 'Female') {
        alerts.push({
          severity: 'warning',
          title: 'PCOS Endocrine Management',
          description: 'Anti-inflammatory diet recommended. Track cycle regularity and hormonal symptoms.'
        })
      }
    })

    // Activity level alerts
    if (activityVal === 'Sedentary') {
      alerts.push({
        severity: 'warning',
        title: 'Sedentary Lifestyle Warning',
        description: 'Your activity level increases cardiovascular and metabolic risk. Start with 20-min daily walks.'
      })
    }

    // Optimal confirmations
    if (sleep >= 7 && sleep <= 9) {
      alerts.push({
        severity: 'optimal',
        title: 'Sleep Duration Optimal',
        description: `${sleep}h sleep aligns with circadian optimization targets. REM and deep sleep cycles are properly supported.`
      })
    }

    if (water >= waterTarget * 0.8) {
      alerts.push({
        severity: 'optimal',
        title: 'Hydration Status Excellent',
        description: `Water intake at ${water}L is well-aligned with your ${waterTarget}L target. Cellular function optimized.`
      })
    }

    if (medicalConditions.length === 0) {
      alerts.push({
        severity: 'optimal',
        title: 'Bio-System Integrity Confirmed',
        description: 'No active clinical risk vectors detected. Maintain regular checkups every 6 months.'
      })
    }

    return alerts
  }

  const healthAlerts = getHealthAlerts()
  const criticalAlertCount = healthAlerts.filter(a => a.severity === 'critical' || a.severity === 'warning').length

  // Personalized greeting
  const getGreeting = () => {
    const hour = new Date().getHours()
    const firstName = profile?.full_name?.split(' ')[0] || 'User'
    if (hour < 12) return `Good Morning, ${firstName}`
    if (hour < 17) return `Good Afternoon, ${firstName}`
    return `Good Evening, ${firstName}`
  }

  // Gender-specific subtitle
  const getSubtitle = () => {
    if (genderVal === 'Female') return 'Hormonal & Metabolic Telemetry Active'
    if (genderVal === 'Male') return 'Anabolic & Cardiovascular Telemetry Active'
    return 'Bio-metrics Calibrated: Optimal Telemetry'
  }


  // Premium Cyber-Biology Loading Core
  if (userLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="relative w-20 h-20">
          <div className="absolute inset-0 rounded-full border-4 border-[var(--cyan)]/20 animate-pulse" />
          <div className="absolute inset-0 rounded-full border-4 border-t-[var(--cyan)] border-r-[var(--purple)] animate-spin" />
        </div>
        <p className="text-xs text-[var(--cyan)] font-mono uppercase tracking-widest animate-pulse">
          INTERFACING CELLULAR BIOLOGY BASES...
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      
      {/* Dynamic Welcome Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {getGreeting()} 👋
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-1 font-mono uppercase tracking-widest flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-[var(--cyan)] rounded-full animate-ping" />
            <span>{getSubtitle()}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowUploadModal(true)}
            className="btn-primary py-2.5 px-4 text-xs font-bold tracking-wider flex items-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(0,212,255,0.15)]">
            <Upload className="w-3.5 h-3.5" />
            <span>UPLOAD BIOMARKERS</span>
          </button>
        </div>
      </div>

      {/* Dynamic Onboarding Disclaimer Bar if not fully onboarded */}
      {(!profile || !profile.onboarding_completed) && (
        <div className="p-4 rounded-xl border border-[#1E3A5F] bg-gradient-to-r from-cyan-950/40 to-purple-950/40 backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-4 shadow-[0_0_20px_rgba(0,212,255,0.05)] border-l-4 border-l-[var(--cyan)]">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-[var(--cyan)] animate-pulse shrink-0" />
            <div>
              <p className="text-xs font-bold text-[var(--text-primary)]">
                NEURAL PROTOCOL: PENDING CALIBRATION
              </p>
              <p className="text-[10px] text-[var(--text-muted)] mt-0.5">
                Onboarding telemetry is uncalibrated. Complete your clinical profile to enable full neural advising vectors and customized metabolic targets.
              </p>
            </div>
          </div>
          <Link
            href="/onboarding"
            className="btn-primary py-1.5 px-4 text-[10px] font-bold tracking-widest shrink-0 cursor-pointer shadow-[0_0_10px_rgba(0,212,255,0.1)]">
            CALIBRATE PROFILE NOW
          </Link>
        </div>
      )}

      {/* Hero Layout: Section 1 & Section 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* 1. HEALTH SCORE CARD (Circular Progress) */}
        <div className="lg:col-span-4 glass-card p-6 border border-[#1E3A5F]/50 flex flex-col items-center text-center relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--cyan-glow)] rounded-full blur-[60px] opacity-20 pointer-events-none group-hover:opacity-40 transition-opacity duration-500" />
          
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-6 self-start flex items-center gap-1.5">
            <Heart className="w-4 h-4 text-[var(--cyan)] animate-pulse" />
            <span>My Cellular Health Index</span>
          </h3>

          {/* Radial Glowing Circular Progress Ring */}
          <div className="relative w-40 h-40 flex items-center justify-center mb-5">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="#1E3A5F"
                strokeWidth="5"
                fill="transparent"
                className="opacity-20"
              />
              <circle
                cx="50"
                cy="50"
                r="40"
                stroke="url(#scoreGradient)"
                strokeWidth="6.5"
                fill="transparent"
                strokeDasharray={2 * Math.PI * 40}
                strokeDashoffset={2 * Math.PI * 40 * (1 - cellularScore / 100)}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
                style={{ filter: 'drop-shadow(0px 0px 8px rgba(0, 212, 255, 0.45))' }}
              />
              <defs>
                <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="var(--cyan)" />
                  <stop offset="100%" stopColor="var(--purple)" />
                </linearGradient>
              </defs>
            </svg>
            
            {/* Centered Score */}
            <div className="absolute flex flex-col items-center">
              <span className="text-3xl font-black text-[var(--text-primary)] font-mono tracking-tighter">
                {cellularScore}<span className="text-xs text-[var(--text-muted)] font-normal">/100</span>
              </span>
              <span className="text-[9px] uppercase tracking-widest text-[var(--success)] font-semibold mt-0.5">
                {cellularScore >= 80 ? 'OPTIMAL' : cellularScore >= 60 ? 'STABLE' : 'ACTION REQUIRED'}
              </span>
            </div>
          </div>

          <div className="w-full space-y-3 mt-2 text-left bg-[#0A1224]/30 border border-[#1E3A5F]/30 p-3 rounded-xl">
            <div className="flex justify-between items-center text-xs">
              <span className="text-[var(--text-muted)]">Biological Age:</span>
              <span className="font-semibold text-[var(--cyan)] font-mono">{biologicalAge} Years</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-[var(--text-muted)]">Biomarker Matches:</span>
              <span className="font-semibold text-[var(--text-primary)] font-mono">42 / 45</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-[var(--text-muted)]">Profile Status:</span>
              <span className="text-[var(--success)] font-semibold flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> Fully Calibrated
              </span>
            </div>
          </div>
        </div>

        {/* 2. DAILY SUMMARY (Weight, Sleep, Water, Mood) */}
        <div className="lg:col-span-8 glass-card p-6 border border-[#1E3A5F]/50 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-[var(--purple)]" />
              <span>Physiological Summary</span>
            </h3>
            <span className="text-[10px] font-mono uppercase text-[var(--text-muted)] bg-[#0D1626] border border-[#1E3A5F] px-2 py-0.5 rounded">
              Today
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            
            {/* Weight card */}
            <div className="p-4 rounded-xl border border-[#1E3A5F]/50 bg-[#0A1224]/30 flex flex-col justify-between h-32 relative group">
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span>Weight</span>
                <Scale className="w-3.5 h-3.5 text-[var(--cyan)]" />
              </div>
              <div className="my-2">
                <p className="text-xl font-bold text-[var(--text-primary)] font-mono">
                  {weight} <span className="text-xs font-normal text-[var(--text-muted)]">kg</span>
                </p>
                <span className="text-[9px] text-[var(--success)] font-semibold flex items-center gap-0.5">
                  <TrendingDown className="w-2.5 h-2.5" /> Synchronized DB
                </span>
              </div>
              <div className="flex gap-1.5">
                <button onClick={() => adjustWeight(-0.1)} className="flex-1 py-1 rounded bg-[#0D1626] border border-[#1E3A5F] text-[10px] font-semibold text-[var(--text-muted)] hover:border-[var(--cyan)]/40 hover:text-[var(--cyan)] transition-colors cursor-pointer">
                  -0.1
                </button>
                <button onClick={() => adjustWeight(0.1)} className="flex-1 py-1 rounded bg-[#0D1626] border border-[#1E3A5F] text-[10px] font-semibold text-[var(--text-muted)] hover:border-[var(--cyan)]/40 hover:text-[var(--cyan)] transition-colors cursor-pointer">
                  +0.1
                </button>
              </div>
            </div>

            {/* Sleep card */}
            <div className="p-4 rounded-xl border border-[#1E3A5F]/50 bg-[#0A1224]/30 flex flex-col justify-between h-32 relative group">
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span>Sleep Hours</span>
                <Moon className="w-3.5 h-3.5 text-[var(--purple)]" />
              </div>
              <div className="my-2">
                <p className="text-xl font-bold text-[var(--text-primary)] font-mono">
                  {sleep} <span className="text-xs font-normal text-[var(--text-muted)]">hrs</span>
                </p>
                <span className="text-[9px] text-[var(--cyan)] font-mono uppercase tracking-wider">
                  Circadian Ok
                </span>
              </div>
              <div className="flex gap-1.5">
                <button onClick={() => adjustSleep(-0.5)} className="flex-1 py-1 rounded bg-[#0D1626] border border-[#1E3A5F] text-[10px] font-semibold text-[var(--text-muted)] hover:border-[var(--cyan)]/40 hover:text-[var(--cyan)] transition-colors cursor-pointer">
                  -0.5
                </button>
                <button onClick={() => adjustSleep(0.5)} className="flex-1 py-1 rounded bg-[#0D1626] border border-[#1E3A5F] text-[10px] font-semibold text-[var(--text-muted)] hover:border-[var(--cyan)]/40 hover:text-[var(--cyan)] transition-colors cursor-pointer">
                  +0.5
                </button>
              </div>
            </div>

            {/* Water card - Interactive logging */}
            <div className="p-4 rounded-xl border border-[#1E3A5F]/50 bg-[#0A1224]/30 flex flex-col justify-between h-32 relative group">
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span>Water Intake</span>
                <Droplet className="w-3.5 h-3.5 text-[var(--cyan)]" />
              </div>
              <div className="my-1">
                <p className="text-lg font-bold text-[var(--text-primary)] font-mono">
                  {water} / {maxWater} <span className="text-xs font-normal text-[var(--text-muted)]">L</span>
                </p>
                <div className="w-full bg-[#0D1626] h-1 rounded-full overflow-hidden mt-1 p-[1px] border border-[#1E3A5F]/50">
                  <div className="bg-[var(--cyan)] h-full rounded-full transition-all duration-500 shadow-[0_0_10px_rgba(0,212,255,0.5)]" style={{ width: `${(water / maxWater) * 100}%` }} />
                </div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => addWater(0.25)} className="flex-1 py-1 rounded bg-[#0D1626] border border-[#1E3A5F] text-[9px] font-semibold text-[var(--text-muted)] hover:border-[var(--cyan)]/40 hover:text-[var(--cyan)] transition-colors cursor-pointer">
                  +250ml
                </button>
                <button onClick={() => addWater(0.5)} className="flex-1 py-1 rounded bg-[#0D1626] border border-[#1E3A5F] text-[9px] font-semibold text-[var(--text-muted)] hover:border-[var(--cyan)]/40 hover:text-[var(--cyan)] transition-colors cursor-pointer">
                  +500ml
                </button>
              </div>
            </div>

            {/* Mood card - Selector */}
            <div className="p-4 rounded-xl border border-[#1E3A5F]/50 bg-[#0A1224]/30 flex flex-col justify-between h-32 relative group">
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span>Neurological Mood</span>
                <Brain className="w-3.5 h-3.5 text-pink-400 animate-pulse" />
              </div>
              <div className="my-2">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border transition-all ${getMoodColor(mood)}`}>
                  {mood}
                </span>
                <p className="text-[9px] text-[var(--text-muted)] font-mono mt-1.5 uppercase">
                  {mood === 'Focused' && 'Alpha Brainwaves (82%)'}
                  {mood === 'Calm' && 'Theta Waves Optimal'}
                  {mood === 'Energetic' && 'Beta Spikes Synchronized'}
                  {mood === 'Tired' && 'Delta Levels Creeping'}
                </p>
              </div>
              <div className="relative">
                <select
                  value={mood}
                  onChange={(e: any) => {
                    setMood(e.target.value)
                    const newAct = {
                      id: Date.now(),
                      text: `Neuromodulator Mood calibrated: "${e.target.value}"`,
                      time: 'Just now',
                      type: 'mood'
                    }
                    setActivities([newAct, ...activities])
                  }}
                  className="w-full py-1 px-1.5 rounded bg-[#0D1626] border border-[#1E3A5F] text-[9px] font-semibold text-[var(--text-muted)] appearance-none cursor-pointer hover:border-[var(--cyan)]/40 text-center uppercase"
                  style={{ backgroundPosition: 'right 4px center', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%238BA3C7'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`, backgroundSize: '10px', backgroundRepeat: 'no-repeat' }}>
                  <option value="Focused">Focused</option>
                  <option value="Calm">Serene</option>
                  <option value="Energetic">Active</option>
                  <option value="Tired">Fatigue</option>
                </select>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* 2.5. PRAAN NEURAL AI BIO-ADVISOR PANEL */}
      <div className="glass-card p-6 border border-[#1E3A5F]/50 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--purple-glow)] rounded-full blur-[80px] opacity-10 pointer-events-none group-hover:opacity-20 transition-opacity duration-700" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[var(--cyan-glow)] rounded-full blur-[80px] opacity-10 pointer-events-none group-hover:opacity-20 transition-opacity duration-700" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 border-b border-[#1E3A5F]/35 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-[var(--cyan-glow)] border border-[var(--cyan)]/20 shadow-[0_0_10px_rgba(0,212,255,0.1)]">
              <Brain className="w-5 h-5 text-[var(--cyan)] animate-pulse" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[var(--text-primary)]">
                Praan Neural AI Bio-Advisor
              </h3>
              <p className="text-[9px] text-[var(--text-muted)] font-mono uppercase tracking-widest mt-0.5">
                Clinical Synthesis Core • Status: Synchronized
              </p>
            </div>
          </div>
          <button
            onClick={runNeuralAdvisory}
            disabled={isGeneratingAI}
            className="btn-primary py-2 px-5 text-xs font-bold tracking-wider flex items-center gap-2 shadow-[0_0_15px_rgba(0,212,255,0.12)] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer">
            {isGeneratingAI ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>SYNTHESIZING...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-[var(--cyan)] animate-pulse" />
                <span>RUN NEURAL ADVISORY</span>
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Active Bio-vector inputs summary */}
          <div className="lg:col-span-4 space-y-4">
            <div className="p-4 rounded-xl bg-[#0A1224]/30 border border-[#1E3A5F]/30 space-y-3">
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] border-b border-[#1E3A5F]/20 pb-1.5 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-[var(--cyan)]" />
                <span>ACTIVE BIO-VECTORS</span>
              </h4>
              
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-[var(--text-muted)]">Age & Gender:</span>
                  <span className="font-mono font-semibold text-[var(--text-primary)]">{ageVal} y/o • {genderVal}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[var(--text-muted)]">Activity Level:</span>
                  <span className="font-mono font-semibold text-[var(--cyan)] uppercase tracking-wide text-[10px]">{activityVal}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[var(--text-muted)]">Basal Metabolic:</span>
                  <span className="font-mono font-semibold text-[var(--text-primary)]">{bmr} kcal/day</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[var(--text-muted)]">Hydration Target:</span>
                  <span className="font-mono font-semibold text-[var(--success)]">{waterTarget} Liters/day</span>
                </div>
              </div>
            </div>

            {/* Health Goals & Risks Pills */}
            <div className="p-4 rounded-xl bg-[#0A1224]/30 border border-[#1E3A5F]/30 space-y-3">
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] border-b border-[#1E3A5F]/20 pb-1.5 flex items-center gap-1.5">
                <Sparkle className="w-3.5 h-3.5 text-[var(--purple)]" />
                <span>Calibrated Goals</span>
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {healthGoals.length > 0 ? (
                  healthGoals.map((goal, idx) => (
                    <span key={idx} className="text-[9px] font-bold px-2 py-0.5 rounded-full border border-[var(--cyan)]/20 text-[var(--cyan)] bg-[var(--cyan)]/5 tracking-wider uppercase font-mono">
                      {goal}
                    </span>
                  ))
                ) : (
                  <span className="text-[9px] text-[var(--text-muted)] italic font-mono">No specific goals set</span>
                )}
              </div>

              <h4 className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] border-b border-[#1E3A5F]/20 pb-1.5 flex items-center gap-1.5 mt-4">
                <AlertTriangle className="w-3.5 h-3.5 text-orange-400" />
                <span>Clinical Risks</span>
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {medicalConditions.length > 0 ? (
                  medicalConditions.map((cond, idx) => (
                    <span key={idx} className="text-[9px] font-bold px-2 py-0.5 rounded-full border border-orange-500/20 text-orange-400 bg-orange-500/5 tracking-wider uppercase font-mono">
                      {cond}
                    </span>
                  ))
                ) : (
                  <span className="text-[9px] text-[var(--success)] font-semibold font-mono flex items-center gap-1">
                    <CheckCircle className="w-2.5 h-2.5" /> Optimal Baseline
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* AI Advisor interactive Terminal Screen */}
          <div className="lg:col-span-8 flex flex-col">
            <div className="w-full bg-[#040813] border border-[#1E3A5F]/60 rounded-xl flex-1 flex flex-col overflow-hidden font-mono shadow-[inset_0_0_20px_rgba(0,0,0,0.8)] relative">
              <div className="bg-[#070E20] border-b border-[#1E3A5F]/40 px-3 py-1.5 flex justify-between items-center text-[10px] text-[var(--text-muted)] select-none">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[var(--cyan)] animate-pulse" />
                  <span>NEURAL_BIO_ADVISOR.LOG</span>
                </span>
                <span>CTRL+ALT+AI</span>
              </div>
              
              <div ref={terminalRef} className="p-4 flex-1 overflow-y-auto text-[10px] md:text-[11px] text-cyan-300 leading-relaxed whitespace-pre-wrap select-text selection:bg-[var(--cyan)] selection:text-black h-[240px] max-h-[240px]">
                {isGeneratingAI && !advisoryText ? (
                  <div className="flex flex-col items-center justify-center h-full space-y-3">
                    <Loader2 className="w-6 h-6 animate-spin text-[var(--cyan)]" />
                    <p className="text-[10px] text-[var(--cyan)] uppercase tracking-widest animate-pulse font-bold">
                      {aiStepText}
                    </p>
                  </div>
                ) : advisoryText ? (
                  advisoryText
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center space-y-2.5 px-4 text-[var(--text-muted)] font-sans">
                    <Brain className="w-8 h-8 text-[#1E3A5F] group-hover:scale-105 transition-transform duration-500" />
                    <div>
                      <p className="text-xs font-bold text-[var(--text-secondary)]">Neural Core Ready</p>
                      <p className="text-[10px] mt-1">
                        Click the <strong className="text-[var(--cyan)]">RUN NEURAL ADVISORY</strong> button above to feed your metrics, age, conditions, and goals into the AI neural pathway.
                      </p>
                    </div>
                  </div>
                )}
                {(isGeneratingAI || isChatting) && advisoryText && (
                  <span className="inline-block w-1.5 h-3.5 bg-[var(--cyan)] ml-0.5 animate-pulse" />
                )}
              </div>

              {/* AI Follow-up Chat Input */}
              {advisoryText && !isGeneratingAI && (
                <div className="border-t border-[#1E3A5F]/40 bg-[#070E20] p-2 flex gap-2 items-center">
                  <MessageSquare className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                  <input
                    type="text"
                    value={aiChatInput}
                    onChange={(e) => setAiChatInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') sendFollowUp() }}
                    placeholder="Ask a follow-up health question..."
                    disabled={isChatting}
                    className="flex-1 bg-transparent text-[10px] text-cyan-300 placeholder:text-[var(--text-muted)]/50 outline-none font-mono disabled:opacity-50"
                  />
                  <button
                    onClick={sendFollowUp}
                    disabled={isChatting || !aiChatInput.trim()}
                    className="w-6 h-6 rounded flex items-center justify-center bg-[var(--cyan)]/10 border border-[var(--cyan)]/20 text-[var(--cyan)] hover:bg-[var(--cyan)]/20 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isChatting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                  </button>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>


      {/* 3. QUICK ACTIONS GRID SECTION */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-4 flex items-center gap-1.5">
          <Sparkle className="w-4 h-4 text-[var(--cyan)] animate-spin" />
          <span>Biometric Calibrators & Telemetry Triggers</span>
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          
          {/* Upload Biomarkers */}
          <button
            onClick={() => setShowUploadModal(true)}
            className="glass-card p-5 border border-[#1E3A5F]/50 flex flex-col items-center gap-3 text-center group transition-all duration-300 cursor-pointer hover:-translate-y-1 hover:border-[var(--cyan)]/40 hover:shadow-[0_0_20px_rgba(0,212,255,0.08)] w-full">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-[var(--cyan-glow)] border border-[var(--cyan)]/20 transition-transform group-hover:scale-105 shadow-[0_0_15px_rgba(0,212,255,0.15)]">
              <Upload className="w-5 h-5 text-[var(--cyan)]" />
            </div>
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-[var(--text-primary)]">Upload Biomarkers</span>
              <p className="text-[10px] text-[var(--text-muted)]">Inject lab PDF profiles</p>
            </div>
          </button>

          {/* Book Consultation */}
          <Link
            href="/user/appointments"
            className="glass-card p-5 border border-[#1E3A5F]/50 flex flex-col items-center gap-3 text-center group transition-all duration-300 cursor-pointer hover:-translate-y-1 hover:border-[var(--purple)]/40 hover:shadow-[0_0_20px_rgba(108,99,255,0.08)]">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-[var(--purple-glow)] border border-[var(--purple)]/20 transition-transform group-hover:scale-105 shadow-[0_0_15px_rgba(108,99,255,0.15)]">
              <Stethoscope className="w-5 h-5 text-[var(--purple)]" />
            </div>
            <div className="space-y-0.5">
              <span className="text-xs font-bold text-[var(--text-primary)]">Book Consultation</span>
              <p className="text-[10px] text-[var(--text-muted)]">Secure video link session</p>
            </div>
          </Link>

          {/* Child Health (Dynamic check: female or family goals) */}
          {(profile?.gender === 'Female' || profile?.health_goals?.some(g => g.toLowerCase().includes('family') || g.toLowerCase().includes('child') || g.toLowerCase().includes('pediatric'))) && (
            <Link
              href="/user/child"
              className="glass-card p-5 border border-[#1E3A5F]/50 flex flex-col items-center gap-3 text-center group transition-all duration-300 cursor-pointer hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-[0_0_20px_rgba(0,229,160,0.08)]">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-emerald-500/10 border border-emerald-500/20 transition-transform group-hover:scale-105 shadow-[0_0_15px_rgba(0,229,160,0.15)]">
                <UserPlus className="w-5 h-5 text-[var(--success)]" />
              </div>
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-[var(--text-primary)]">Child Health</span>
                <p className="text-[10px] text-[var(--text-muted)]">Extend family wellness</p>
              </div>
            </Link>
          )}

          {/* Track Menstrual Cycle (Dynamic check: Female only) */}
          {profile?.gender === 'Female' && (
            <Link
              href="/user/cycle"
              className="glass-card p-5 border border-[#1E3A5F]/50 flex flex-col items-center gap-3 text-center group transition-all duration-300 cursor-pointer hover:-translate-y-1 hover:border-pink-500/40 hover:shadow-[0_0_20px_rgba(236,72,153,0.08)]">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-pink-500/10 border border-pink-500/20 transition-transform group-hover:scale-105 shadow-[0_0_15px_rgba(236,72,153,0.15)]">
                <Heart className="w-5 h-5 text-pink-400" />
              </div>
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-[var(--text-primary)]">Hormonal Curve</span>
                <p className="text-[10px] text-[var(--text-muted)]">Circulate follicular curves</p>
              </div>
            </Link>
          )}

        </div>
      </div>

      {/* Bottom Layout: Section 4 (Activity) & Section 5 (Alerts) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* 4. RECENT ACTIVITY FEED */}
        <div className="glass-card p-6 border border-[#1E3A5F]/50">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[var(--cyan)]" />
              <span>Bio-Telemetry Events</span>
            </h3>
            <span className="text-[10px] text-[var(--cyan)] font-semibold uppercase tracking-wider">
              Live Feed
            </span>
          </div>

          <div className="space-y-3.5">
            {activities.map((act) => (
              <div
                key={act.id}
                className="flex items-start justify-between gap-3 p-3.5 rounded-xl border border-[#1E3A5F]/40 bg-[#0A1224]/30 hover:border-[var(--cyan)]/20 hover:bg-[#0D1626]/30 transition-all duration-300 animate-scale-in">
                <div className="flex gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    act.type === 'sleep' ? 'bg-purple-500/10 text-purple-400' :
                    act.type === 'biomarker' ? 'bg-cyan-500/10 text-[var(--cyan)]' :
                    act.type === 'heart' ? 'bg-emerald-500/10 text-[var(--success)]' :
                    act.type === 'cycle' ? 'bg-pink-500/10 text-pink-400' :
                    act.type === 'water' ? 'bg-sky-500/10 text-sky-400' :
                    'bg-orange-500/10 text-orange-400'
                  }`}>
                    {act.type === 'sleep' && <Moon className="w-4 h-4" />}
                    {act.type === 'biomarker' && <FileText className="w-4 h-4" />}
                    {act.type === 'heart' && <Activity className="w-4 h-4" />}
                    {act.type === 'cycle' && <Heart className="w-4 h-4" />}
                    {act.type === 'water' && <Droplet className="w-4 h-4" />}
                    {act.type === 'mood' && <Brain className="w-4 h-4" />}
                    {act.type === 'profile' && <UserPlus className="w-4 h-4" />}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)] leading-normal">
                      {act.text}
                    </p>
                    <p className="text-[9px] text-[var(--text-muted)] font-mono mt-0.5">
                      TELEMETRY ENCRYPTED • {act.time}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0 self-center" />
              </div>
            ))}
          </div>
        </div>

        {/* 5. HEALTH ALERTS PANEL */}
        <div className="glass-card p-6 border border-[#1E3A5F]/50 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-orange-400" />
                <span>Diagnostics & Wellness Anomalies</span>
              </h3>
              <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                criticalAlertCount > 0 ? 'text-orange-400 bg-orange-500/15' : 'text-[var(--success)] bg-emerald-500/15'
              }`}>
                {criticalAlertCount} {criticalAlertCount === 1 ? 'Alert' : 'Alerts'} Active
              </span>
            </div>

            <div className="space-y-3.5 max-h-[360px] overflow-y-auto pr-1">
              {healthAlerts.map((alert, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-xl border transition-colors flex gap-3.5 ${
                    alert.severity === 'critical' ? 'border-red-500/30 bg-red-500/5 hover:bg-red-500/10' :
                    alert.severity === 'warning' ? 'border-orange-500/30 bg-orange-500/5 hover:bg-orange-500/10' :
                    'border-emerald-500/30 bg-emerald-500/5 hover:bg-emerald-500/10'
                  }`}
                >
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                    alert.severity === 'critical' ? 'bg-red-500/15 text-red-400' :
                    alert.severity === 'warning' ? 'bg-orange-500/15 text-orange-400' :
                    'bg-emerald-500/15 text-[var(--success)]'
                  }`}>
                    {alert.severity === 'critical' && <AlertTriangle className="w-5 h-5 animate-pulse" />}
                    {alert.severity === 'warning' && <Activity className="w-5 h-5" />}
                    {alert.severity === 'optimal' && <CheckCircle className="w-5 h-5" />}
                  </div>
                  <div className="space-y-0.5">
                    <p className={`text-xs font-bold ${
                      alert.severity === 'critical' ? 'text-red-400' :
                      alert.severity === 'warning' ? 'text-orange-400' :
                      'text-[var(--success)]'
                    }`}>
                      {alert.title}
                    </p>
                    <p className="text-[10px] text-[var(--text-muted)] leading-relaxed">
                      {alert.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#1E3A5F]/20 flex items-center justify-end">
            <span className="text-[9px] text-[var(--text-muted)] font-mono uppercase tracking-widest flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-[var(--cyan)]" /> Diagnostics recalibrated automatically every 24h
            </span>
          </div>
        </div>

      </div>

      {/* 🚀 GLOWING PROTOTYPE MODAL: UPLOAD BIOMARKERS */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050B18]/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md glass-card p-6 border border-[#1E3A5F] shadow-[0_0_40px_rgba(0,212,255,0.15)] rounded-2xl animate-scale-in">
            <button
              onClick={() => setShowUploadModal(false)}
              className="absolute top-4 right-4 text-[var(--text-muted)] hover:text-red-400 transition-colors cursor-pointer">
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-sm font-bold uppercase tracking-widest text-[var(--cyan)] mb-4 flex items-center gap-2">
              <Upload className="w-4.5 h-4.5" /> Inject Biomarker Diagnostics
            </h3>

            {uploadSuccess ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-500/15 text-[var(--success)] flex items-center justify-center mx-auto shadow-[0_0_15px_rgba(0,229,160,0.3)] animate-bounce">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-[var(--text-primary)]">Biomarkers Synchronized!</h4>
                <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-mono">
                  Calibrating cellular health profiles...
                </p>
              </div>
            ) : (
              <form onSubmit={handleUploadSubmit} className="space-y-4">
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  Inject molecular biomarker panel details (blood panel, hormone screen, metabolic outputs in PDF format) to calibrate wellness algorithms.
                </p>

                <div className="border border-dashed border-[#1E3A5F] bg-[#0A1224]/50 p-6 rounded-xl text-center cursor-pointer hover:border-[var(--cyan)]/40 transition-colors relative">
                  <input
                    type="file"
                    accept=".pdf,.png"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) setBiomarkerFile(file.name)
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <FileText className="w-8 h-8 text-[var(--text-muted)] mx-auto mb-2 group-hover:text-[var(--cyan)]" />
                  <span className="block text-xs font-bold text-[var(--text-primary)]">
                    {biomarkerFile ? biomarkerFile : 'Drag & Drop PDF or Click to Select'}
                  </span>
                  <span className="block text-[10px] text-[var(--text-muted)] mt-1">
                    Acceptable files: Diagnostics PDF, Panel Images up to 10MB
                  </span>
                </div>

                <div className="flex gap-3 justify-end mt-6">
                  <button
                    type="button"
                    onClick={() => {
                      setShowUploadModal(false)
                      setBiomarkerFile(null)
                    }}
                    className="py-2 px-4 rounded-xl border border-[#1E3A5F] bg-transparent text-[var(--text-primary)] font-semibold text-xs transition-colors cursor-pointer">
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    disabled={uploadingFile || !biomarkerFile}
                    className="btn-primary py-2 px-5 text-xs font-bold flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed">
                    {uploadingFile ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>ANALYZING PANEL...</span>
                      </>
                    ) : (
                      <>
                        <span>ANALYZE DIAGNOSTICS</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 🚀 GLOWING PROTOTYPE MODAL: ADD CHILD PROFILE */}
      {showChildModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050B18]/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md glass-card p-6 border border-[#1E3A5F] shadow-[0_0_40px_rgba(0,229,160,0.15)] rounded-2xl animate-scale-in">
            <button
              onClick={() => setShowChildModal(false)}
              className="absolute top-4 right-4 text-[var(--text-muted)] hover:text-red-400 transition-colors cursor-pointer">
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-sm font-bold uppercase tracking-widest text-[var(--success)] mb-4 flex items-center gap-2">
              <UserPlus className="w-4.5 h-4.5" /> Extend Family Wellness Profile
            </h3>

            {childSuccess ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-500/15 text-[var(--success)] flex items-center justify-center mx-auto shadow-[0_0_15px_rgba(0,229,160,0.3)] animate-bounce">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-[var(--text-primary)]">Child Profile Linked!</h4>
                <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-mono">
                  Syncing pediatric health vectors...
                </p>
              </div>
            ) : (
              <form onSubmit={handleChildSubmit} className="space-y-4">
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  Link your child's medical account under your parental guard. This creates a dedicated biometric timeline for pediatric analysis.
                </p>

                {/* Child Name */}
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Child's Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={childName}
                    onChange={(e) => setChildName(e.target.value)}
                    placeholder="e.g. Leo Sterling"
                    className="input-field"
                  />
                </div>

                {/* Age & Gender Row */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                      Age (Years)
                    </label>
                    <input
                      type="number"
                      required
                      value={childAge}
                      onChange={(e) => setChildAge(e.target.value)}
                      placeholder="e.g. 6"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                      Gender
                    </label>
                    <select
                      required
                      value={childGender}
                      onChange={(e) => setChildGender(e.target.value)}
                      className="input-field cursor-pointer"
                      style={{ backgroundPosition: 'right 8px center', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%238BA3C7'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`, backgroundSize: '12px', backgroundRepeat: 'no-repeat' }}>
                      <option value="" disabled className="bg-[#050B18]">Select</option>
                      <option value="Male" className="bg-[#0D1626]">Male</option>
                      <option value="Female" className="bg-[#0D1626]">Female</option>
                      <option value="Other" className="bg-[#0D1626]">Other</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-3 justify-end mt-6">
                  <button
                    type="button"
                    onClick={() => setShowChildModal(false)}
                    className="py-2 px-4 rounded-xl border border-[#1E3A5F] bg-transparent text-[var(--text-primary)] font-semibold text-xs transition-colors cursor-pointer">
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    className="btn-primary py-2 px-5 text-xs font-bold">
                    LINK PROFILE
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 🚀 GLOWING PROTOTYPE MODAL: TRACK HORMONAL CYCLE */}
      {showCycleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050B18]/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md glass-card p-6 border border-[#1E3A5F] shadow-[0_0_40px_rgba(236,72,153,0.15)] rounded-2xl animate-scale-in">
            <button
              onClick={() => setShowCycleModal(false)}
              className="absolute top-4 right-4 text-[var(--text-muted)] hover:text-red-400 transition-colors cursor-pointer">
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-sm font-bold uppercase tracking-widest text-pink-400 mb-4 flex items-center gap-2">
              <Heart className="w-4.5 h-4.5" /> Estrogen & Hormonal Calibrator
            </h3>

            <div className="space-y-4">
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Track estrogen curves, metabolic thresholds, and phase transitions. Below is the telemetry tracking output for your active phase.
              </p>

              {/* High Tech Phases Graph Visual */}
              <div className="p-4 rounded-xl bg-[#0A1224]/50 border border-[#1E3A5F]/50 space-y-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[var(--text-muted)]">Active Phase:</span>
                  <span className="font-bold text-pink-400 font-mono uppercase tracking-wider bg-pink-500/10 px-2 py-0.5 rounded border border-pink-500/20">
                    Follicular Phase (Day 9)
                  </span>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] text-[var(--text-muted)] font-mono">
                    <span>Estrogen Rise</span>
                    <span>Progesterone Low</span>
                  </div>
                  {/* Glowing progress line simulating high-tech hormonal waves */}
                  <div className="w-full bg-[#0D1626] h-2 rounded-full overflow-hidden border border-[#1E3A5F] p-[1px]">
                    <div className="bg-gradient-to-r from-pink-500 to-rose-400 h-full rounded-full shadow-[0_0_10px_rgba(236,72,153,0.5)]" style={{ width: '65%' }} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 mt-2">
                  <div className="p-2.5 rounded bg-[#0D1626]/50 border border-[#1E3A5F]/40 text-center">
                    <p className="text-[9px] text-[var(--text-muted)] uppercase font-mono">Estrogen Metric</p>
                    <p className="text-sm font-bold text-pink-400 font-mono mt-0.5">142 pg/mL</p>
                  </div>
                  <div className="p-2.5 rounded bg-[#0D1626]/50 border border-[#1E3A5F]/40 text-center">
                    <p className="text-[9px] text-[var(--text-muted)] uppercase font-mono">Metabolic Drift</p>
                    <p className="text-sm font-bold text-[var(--success)] font-mono mt-0.5">Optimal</p>
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-pink-500/5 border border-pink-500/20 text-[10px] text-pink-300 leading-relaxed">
                📢 <strong>Endocrine Advisory:</strong> Energy outputs will peak in the next 72 hours. Excellent window for high-intensity athletic calibrations and biomarker screens.
              </div>

              <div className="flex justify-end mt-4">
                <button
                  onClick={() => setShowCycleModal(false)}
                  className="py-2.5 px-5 rounded-xl bg-pink-500/10 border border-pink-500/30 text-pink-300 hover:bg-pink-500/20 transition-all font-semibold text-xs tracking-wider cursor-pointer">
                  DISMISS VIEW
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
