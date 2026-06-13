'use client'

import { useState, useEffect, useRef } from 'react'
import { useUser } from '@/hooks/useUser'
import {
  Sparkles,
  Send,
  Brain,
  Activity,
  Heart,
  Baby,
  Smile,
  AlertCircle,
  HelpCircle,
  User
} from 'lucide-react'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export default function AiCoachPage() {
  const { profile, loading: profileLoading } = useUser()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isSending, setIsSending] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  const [weight, setWeight] = useState(70)
  const [sleep, setSleep] = useState(7.5)

  useEffect(() => {
    if (profileLoading || !profile) return

    setWeight(profile.weight || 70)

    const cat = profile.health_category || 'lifestyle'
    let greeting = ''

    if (cat === 'child') {
      greeting = `Hi there! I am your Praan Pediatric & Growth Coach. 👶\n\nI'm ready to help you track your child's growth percentiles, nutrition, sleeping habits, or vaccine timeline. How can I help you today?`
    } else if (cat === 'female') {
      greeting = `Hello! I am your Praan Menstrual & Hormonal Wellness Coach. 🌸\n\nI can assist you with cycle-syncing tips, cycle nutrition, symptom management, or general tracking queries. What's on your mind?`
    } else if (cat === 'mental') {
      greeting = `Welcome! I am your Praan Mindfulness Coach. 🧘\n\nI am here to help you manage stress, structure mindfulness routines, improve sleep hygiene, or walk through guided exercises. Let's chat!`
    } else {
      greeting = `Hello! I am your Praan Health & Lifestyle Coach. ⚡\n\nI can calculate metabolic numbers, suggest workout patterns, analyze your habits, or help you structure a personalized hydration/diet plan. What would you like to build today?`
    }

    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content: greeting,
        timestamp: new Date()
      }
    ])
  }, [profile, profileLoading])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  if (profileLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 rounded-full border-2 border-t-[var(--cyan)] border-r-transparent border-b-transparent border-l-transparent animate-spin mb-4" />
        <span className="text-[var(--text-muted)] font-medium">Loading Coach...</span>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="glass-card p-8 text-center max-w-md mx-auto my-12 space-y-4">
        <AlertCircle className="w-12 h-12 text-[var(--danger)] mx-auto" />
        <h2 className="text-xl font-bold text-white">Profile Not Found</h2>
        <p className="text-sm text-[var(--text-muted)]">Please complete your onboarding setup first.</p>
      </div>
    )
  }

  const cat = profile.health_category || 'lifestyle'
  const ageVal = profile.age || 30
  const heightVal = profile.height || 175
  const genderVal = profile.gender || 'Male'
  const activityVal = profile.activity_level || 'Moderate'
  const healthGoals = profile.health_goals || []
  const medicalConditions = profile.medical_conditions || []

  let bmr = Math.round(10 * weight + 6.25 * heightVal - 5 * ageVal)
  if (genderVal === 'Male') bmr += 5
  else if (genderVal === 'Female') bmr -= 161
  else bmr -= 78

  let activityMultiplier = 1.375
  if (activityVal === 'Sedentary') activityMultiplier = 1.2
  else if (activityVal === 'Light') activityMultiplier = 1.375
  else if (activityVal === 'Moderate') activityMultiplier = 1.55
  else if (activityVal === 'Active') activityMultiplier = 1.725
  else if (activityVal === 'Very Active') activityMultiplier = 1.9

  const tdee = Math.round(bmr * activityMultiplier)
  const waterTarget = parseFloat((weight * 0.035 + (activityVal === 'Active' || activityVal === 'Very Active' ? 0.8 : 0.3)).toFixed(1))
  const proteinTarget = Math.round(weight * (healthGoals.includes('Muscle Gain') ? 1.8 : 1.2))

  const handleSend = async (textToSend?: string) => {
    const messageText = textToSend || input
    if (!messageText.trim() || isSending) return

    setInput('')
    setIsSending(true)

    const userMessage: Message = {
      id: Math.random().toString(),
      role: 'user',
      content: messageText,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])

    const fullHistory = messages
      .map(m => `${m.role === 'user' ? '— Your Question —' : '— AI Response —'}\n${m.content}`)
      .join('\n\n')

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
          healthCategory: cat,
          followUpQuestion: messageText,
          chatHistory: fullHistory
        })
      })

      if (response.ok) {
        const data = await response.json()
        const aiMessage: Message = {
          id: Math.random().toString(),
          role: 'assistant',
          content: data.content || 'I could not synthesize an answer right now.',
          timestamp: new Date()
        }
        setMessages(prev => [...prev, aiMessage])
      } else {
        throw new Error('API returned error status')
      }
    } catch (err) {
      console.error(err)
      let offlineText = ''
      if (cat === 'child') {
        offlineText = `Here is some quick advice regarding "${messageText}":\n\nEnsure children maintain normal sleep limits (~9-11 hours), eat meals dense in macro-nutrients, and keep hydrated.`
      } else if (cat === 'female') {
        offlineText = `Regarding "${messageText}":\n\nFocus on warm foods, iron-rich meals, and cycle-synced low glycemic snacks during Luteal phases.`
      } else if (cat === 'mental') {
        offlineText = `About "${messageText}":\n\nTry the Box Breathing exercise on the Home dashboard (4s inhale, 4s hold, 4s exhale, 4s hold).`
      } else {
        offlineText = `Regarding "${messageText}":\n\nKeep to a steady BMR of ${bmr} calories/day, complete 10-minute active walks following meals, and target ${waterTarget} liters of water.`
      }

      setMessages(prev => [
        ...prev,
        {
          id: Math.random().toString(),
          role: 'assistant',
          content: `${offlineText}\n\n*(Offline Mode: Connected to local synthesis engine)*`,
          timestamp: new Date()
        }
      ])
    } finally {
      setIsSending(false)
    }
  }

  const getSuggestions = () => {
    if (cat === 'child') {
      return [
        'How can I help my child sleep better?',
        'Suggest a simple diet chart for a growing child',
        'What vaccines are crucial in early childhood?',
      ]
    }
    if (cat === 'female') {
      return [
        'Give me cycle-syncing nutrition recommendations',
        'How do I relieve intense menstrual cramps naturally?',
        'What symptoms indicate hormonal imbalances?',
      ]
    }
    if (cat === 'mental') {
      return [
        'Give me a 5-minute mindfulness breathing script',
        'How do I manage anxiety when it spikes?',
        'What is a solid wind-down sleep protocol?',
      ]
    }
    return [
      'Give me a workout structure to build endurance',
      'Suggest a target meal plan to hit my calorie goals',
      'Explain BMR and how to leverage it to lose weight',
    ]
  }

  const getCategoryTheme = () => {
    if (cat === 'child') return { name: 'Child Care', color: 'var(--danger)', icon: Baby }
    if (cat === 'female') return { name: 'Female Wellness', color: 'var(--purple)', icon: Heart }
    if (cat === 'mental') return { name: 'Mental Wellness', color: 'var(--warning)', icon: Smile }
    return { name: 'General Health', color: 'var(--cyan)', icon: Activity }
  }

  const theme = getCategoryTheme()
  const CategoryIcon = theme.icon

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)] min-h-[500px] animate-fade-in">
      
      {/* Sidebar Info (Left) */}
      <div className="lg:w-80 flex flex-col gap-4 shrink-0">
        <div className="border border-white/60 bg-white/45 backdrop-blur shadow-sm rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{ background: 'var(--cyan-glow)', border: '1px solid rgba(2, 132, 199, 0.2)' }}>
              <Brain className="w-6 h-6 text-sky-700" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Praan AI Coach</h3>
              <p className="text-xs text-slate-500 font-medium">Active • Powered by Llama 3.3</p>
            </div>
          </div>
          <div className="h-px bg-slate-200/60 my-4" />
          <div className="space-y-2.5">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-500">Focus:</span>
              <span className="font-bold flex items-center gap-1" style={{ color: theme.color }}>
                <CategoryIcon className="w-3.5 h-3.5" />
                {theme.name}
              </span>
            </div>
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-500">Calculated BMR:</span>
              <span className="font-bold text-slate-700">{bmr} kcal/day</span>
            </div>
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-500">TDEE Target:</span>
              <span className="font-bold text-slate-700">{tdee} kcal/day</span>
            </div>
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-500">Daily Water:</span>
              <span className="font-bold text-slate-700">{waterTarget} L</span>
            </div>
          </div>
        </div>

        {/* Adjustments */}
        <div className="border border-white/60 bg-white/45 backdrop-blur shadow-sm rounded-2xl p-5 space-y-4">
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-500">Current Metrics</h4>
          <div className="space-y-3">
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-600">Current Weight</span>
                <span className="font-bold text-sky-700">{weight} kg</span>
              </div>
              <input
                type="range"
                min="30"
                max="150"
                value={weight}
                onChange={(e) => setWeight(parseInt(e.target.value))}
                className="w-full accent-emerald-600 bg-slate-200 h-1.5 rounded-lg cursor-pointer"
              />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-600">Sleep Hours</span>
                <span className="font-bold text-sky-700">{sleep} hrs</span>
              </div>
              <input
                type="range"
                min="4"
                max="12"
                step="0.5"
                value={sleep}
                onChange={(e) => setSleep(parseFloat(e.target.value))}
                className="w-full accent-emerald-600 bg-slate-200 h-1.5 rounded-lg cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Chat Workspace (Right) */}
      <div className="flex-1 border border-white/60 bg-white/45 backdrop-blur shadow-sm rounded-2xl flex flex-col overflow-hidden relative">
        <div className="absolute top-0 inset-x-0 h-1 z-10 animate-pulse-glow" style={{ background: 'var(--grad-primary)' }} />
        
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/20">
          {messages.map((m) => {
            const isUser = m.role === 'user'
            return (
              <div key={m.id} className={`flex gap-3 max-w-[85%] ${isUser ? 'ml-auto flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                  isUser 
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-600' 
                    : 'bg-white border-slate-200 text-slate-400'
                }`}>
                  {isUser ? <User className="w-4 h-4" /> : <Brain className="w-4 h-4 text-sky-700" />}
                </div>
                <div className={`p-4 rounded-2xl text-xs font-semibold leading-relaxed whitespace-pre-line shadow-sm ${
                  isUser
                    ? 'bg-emerald-600 text-white rounded-tr-none'
                    : 'bg-white text-slate-800 rounded-tl-none border border-slate-100'
                }`}>
                  {m.content}
                </div>
              </div>
            )
          })}
          
          {isSending && (
            <div className="flex gap-3 max-w-[85%] animate-pulse">
              <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-white border border-slate-200">
                <Brain className="w-4 h-4 text-sky-700" />
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-100 rounded-tl-none flex items-center gap-2 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-bounce delay-100" />
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-bounce delay-200" />
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-bounce delay-300" />
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Suggestion Chips */}
        {messages.length === 1 && (
          <div className="px-6 py-3 flex flex-wrap gap-2 bg-white/20 border-t border-slate-100/50">
            {getSuggestions().map((s) => (
              <button
                key={s}
                onClick={() => handleSend(s)}
                className="text-xs bg-white/70 hover:bg-white text-slate-700 border border-slate-200/80 px-3.5 py-2 rounded-full cursor-pointer transition-all flex items-center gap-1.5 shadow-sm font-semibold active:scale-95">
                <HelpCircle className="w-3.5 h-3.5 text-sky-700 shrink-0" />
                <span>{s}</span>
              </button>
            ))}
          </div>
        )}

        {/* Input Bar */}
        <div className="p-4 border-t border-slate-200/60 bg-white/40">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSend()
            }}
            className="flex items-center gap-3">
            <input
              type="text"
              placeholder="Ask anything about your health, exercise, diet, or habits..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isSending}
              className="flex-1 bg-white/70 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-emerald-500 placeholder:text-slate-400"
            />
            <button
              type="submit"
              disabled={isSending || !input.trim()}
              className="p-3.5 rounded-xl flex items-center justify-center shrink-0 disabled:opacity-40 disabled:cursor-not-allowed transition-all text-white hover:scale-105 active:scale-95"
              style={{ background: 'var(--grad-primary)' }}>
              <Send className="w-4 h-4 text-white" />
            </button>
          </form>
        </div>
      </div>
      
    </div>
  )
}
