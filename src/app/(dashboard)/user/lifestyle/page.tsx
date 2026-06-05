'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import {
  HeartPulse,
  Plus,
  TrendingUp,
  Activity,
  Heart,
  TrendingDown,
  ChevronRight,
  Database,
  Loader2,
  AlertTriangle,
  CheckCircle,
  Calendar,
  Sparkles,
  Info,
  Scale,
  Brain,
  ShieldCheck,
  Check
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/hooks/useUser'

interface LifestyleLog {
  id: string
  blood_sugar: number | null
  blood_sugar_type: 'Fasting' | 'Post-Prandial' | null
  systolic: number | null
  diastolic: number | null
  weight: number | null
  cholesterol: number | null
  recorded_at: string
}

export default function LifestyleDiseaseMonitoringPage() {
  const supabase = createClient()
  const router = useRouter()
  const { user, profile, loading } = useUser()

  useEffect(() => {
    if (!loading && profile) {
      const cat = profile?.health_category || profile?.medical_conditions?.find(c => c.startsWith('Category:'))?.split(': ')[1] || 'lifestyle'
      if (cat !== 'lifestyle') {
        router.replace('/user/dashboard')
      }
    }
  }, [profile, loading, router])

  // Tab switching for charts: 'sugar' | 'bp' | 'cholesterol' | 'weight'
  const [activeChartTab, setActiveChartTab] = useState<'sugar' | 'bp' | 'cholesterol' | 'weight'>('sugar')

  // Synced status state
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing'>('synced')

  // Database logs state
  const [logs, setLogs] = useState<LifestyleLog[]>([])

  // Form states
  const [logBloodSugar, setLogBloodSugar] = useState('')
  const [logBloodSugarType, setLogBloodSugarType] = useState<'Fasting' | 'Post-Prandial'>('Fasting')
  const [logSystolic, setLogSystolic] = useState('')
  const [logDiastolic, setLogDiastolic] = useState('')
  const [logWeight, setLogWeight] = useState('')
  const [logCholesterol, setLogCholesterol] = useState('')

  const [savingLog, setSavingLog] = useState(false)
  const [logSuccess, setLogSuccess] = useState(false)

  // Fetch lifestyle logs from Supabase
  useEffect(() => {
    if (!user) return

    const fetchLogs = async () => {
      setSyncStatus('syncing')
      try {
        const { data, error } = await supabase
          .from('lifestyle_logs')
          .select('*')
          .order('recorded_at', { ascending: true })

        if (error) throw error

        const formattedLogs: LifestyleLog[] = (data || []).map(log => ({
          id: log.id,
          blood_sugar: log.blood_sugar ? parseFloat(log.blood_sugar) : null,
          blood_sugar_type: log.blood_sugar_type,
          systolic: log.systolic,
          diastolic: log.diastolic,
          weight: log.weight ? parseFloat(log.weight) : null,
          cholesterol: log.cholesterol ? parseFloat(log.cholesterol) : null,
          recorded_at: new Date(log.recorded_at).toLocaleDateString('default', { month: 'short', day: 'numeric' })
        }))
        setLogs(formattedLogs)
      } catch (err) {
        console.error('Error fetching lifestyle logs:', err)
      } finally {
        setSyncStatus('synced')
      }
    }

    fetchLogs()
  }, [user, supabase])

  // Submit lifestyle log
  const handleSubmitLog = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!logBloodSugar && !logSystolic && !logDiastolic && !logWeight && !logCholesterol) return

    setSavingLog(true)
    setSyncStatus('syncing')

    try {
      const parsedSugar = logBloodSugar ? parseFloat(logBloodSugar) : null
      const parsedSystolic = logSystolic ? parseInt(logSystolic) : null
      const parsedDiastolic = logDiastolic ? parseInt(logDiastolic) : null
      const parsedWeight = logWeight ? parseFloat(logWeight) : null
      const parsedCholesterol = logCholesterol ? parseFloat(logCholesterol) : null

      if (user) {
        const { error } = await supabase
          .from('lifestyle_logs')
          .insert({
            user_id: user.id,
            blood_sugar: parsedSugar,
            blood_sugar_type: parsedSugar ? logBloodSugarType : null,
            systolic: parsedSystolic,
            diastolic: parsedDiastolic,
            weight: parsedWeight,
            cholesterol: parsedCholesterol
          })

        if (error) throw error

        // Re-fetch lifestyle logs to update UI with live database entries
        const { data, error: fetchError } = await supabase
          .from('lifestyle_logs')
          .select('*')
          .order('recorded_at', { ascending: true })

        if (fetchError) throw fetchError

        const formattedLogs: LifestyleLog[] = (data || []).map(log => ({
          id: log.id,
          blood_sugar: log.blood_sugar ? parseFloat(log.blood_sugar) : null,
          blood_sugar_type: log.blood_sugar_type,
          systolic: log.systolic,
          diastolic: log.diastolic,
          weight: log.weight ? parseFloat(log.weight) : null,
          cholesterol: log.cholesterol ? parseFloat(log.cholesterol) : null,
          recorded_at: new Date(log.recorded_at).toLocaleDateString('default', { month: 'short', day: 'numeric' })
        }))
        setLogs(formattedLogs)
      }

      setLogSuccess(true)

      // Reset fields
      setLogBloodSugar('')
      setLogSystolic('')
      setLogDiastolic('')
      setLogWeight('')
      setLogCholesterol('')

      setTimeout(() => {
        setLogSuccess(false)
      }, 2000)
    } catch (err) {
      console.error('Error saving lifestyle log:', err)
    } finally {
      setSavingLog(false)
      setSyncStatus('synced')
    }
  }

  // Predefined Threshold Evaluators & Alerts Engine
  const evaluateBloodSugar = (val: number | null, type: 'Fasting' | 'Post-Prandial') => {
    if (val === null) return null
    if (type === 'Fasting') {
      if (val < 100) return { status: 'Normal', color: 'text-emerald-500', bg: 'bg-emerald-500/10 border-emerald-500/30', info: 'Normal fasting blood sugar.' }
      if (val <= 125) return { status: 'Borderline', color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/30', info: 'Slightly high. Try adjusting nutrition.' }
      return { status: 'High', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30', info: 'High Blood Sugar. Consult your doctor.' }
    } else {
      if (val < 140) return { status: 'Normal', color: 'text-emerald-500', bg: 'bg-emerald-500/10 border-emerald-500/30', info: 'Normal blood sugar levels.' }
      if (val <= 199) return { status: 'Borderline', color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/30', info: 'Slightly elevated. Monitor carbohydrate intake.' }
      return { status: 'High', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30', info: 'High Blood Sugar. Schedule a checkup.' }
    }
  }

  const evaluateBloodPressure = (systolic: number | null, diastolic: number | null) => {
    if (systolic === null || diastolic === null) return null
    if (systolic < 120 && diastolic < 80) {
      return { status: 'Normal', color: 'text-emerald-500', bg: 'bg-emerald-500/10 border-emerald-500/30', info: 'Blood pressure is normal.' }
    }
    if (systolic >= 120 && systolic <= 129 && diastolic < 80) {
      return { status: 'Borderline', color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/30', info: 'Slightly elevated blood pressure. Monitor and limit salt intake.' }
    }
    if ((systolic >= 130 && systolic <= 139) || (diastolic >= 80 && diastolic <= 89)) {
      return { status: 'High (Stage 1)', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30', info: 'High blood pressure. Try walking and consult a doctor.' }
    }
    if (systolic >= 140 || diastolic >= 90) {
      if (systolic > 180 || diastolic > 120) {
        return { status: 'CRITICAL', color: 'text-red-500 font-bold', bg: 'bg-red-500/20 border-red-500', info: 'Very high blood pressure. Seek medical help immediately!' }
      }
      return { status: 'High (Stage 2)', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30', info: 'High blood pressure. Consult your doctor.' }
    }
    return null
  }

  const evaluateCholesterol = (val: number | null) => {
    if (val === null) return null
    if (val < 200) return { status: 'Normal', color: 'text-emerald-500', bg: 'bg-emerald-500/10 border-emerald-500/30', info: 'Cholesterol levels are normal.' }
    if (val <= 239) return { status: 'Borderline', color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/30', info: 'Borderline high. Eat more fiber and healthy fats.' }
    return { status: 'High', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30', info: 'High Cholesterol. Consult your doctor for dietary planning.' }
  }

  const evaluateBmi = (w: number | null) => {
    if (w === null) return null
    const heightCm = profile?.height || 175
    const bmiVal = w / Math.pow(heightCm / 100, 2)
    const formattedBmi = parseFloat(bmiVal.toFixed(1))

    if (formattedBmi < 18.5) return { val: formattedBmi, status: 'Underweight', color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/30', info: 'Below recommended weight range.' }
    if (formattedBmi <= 24.9) return { val: formattedBmi, status: 'Normal Weight', color: 'text-emerald-500', bg: 'bg-emerald-500/10 border-emerald-500/30', info: 'Healthy weight range.' }
    if (formattedBmi <= 29.9) return { val: formattedBmi, status: 'Overweight', color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/30', info: 'Slightly above weight range.' }
    return { val: formattedBmi, status: 'Obese', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30', info: 'Above weight range. Try daily walking.' }
  }

  // Get current status alerts
  const latestSugar = logs.filter(l => l.blood_sugar !== null).slice(-1)[0]
  const latestBp = logs.filter(l => l.systolic !== null && l.diastolic !== null).slice(-1)[0]
  const latestChol = logs.filter(l => l.cholesterol !== null).slice(-1)[0]
  const latestWeight = logs.filter(l => l.weight !== null).slice(-1)[0]

  const sugarEvaluation = latestSugar ? evaluateBloodSugar(latestSugar.blood_sugar, latestSugar.blood_sugar_type || 'Fasting') : null
  const bpEvaluation = latestBp ? evaluateBloodPressure(latestBp.systolic, latestBp.diastolic) : null
  const cholEvaluation = latestChol ? evaluateCholesterol(latestChol.cholesterol) : null
  const bmiEvaluation = latestWeight ? evaluateBmi(latestWeight.weight) : null

  // Active form threshold alerts (live update as user types!)
  const liveSugarVal = logBloodSugar ? parseFloat(logBloodSugar) : null
  const liveSystolicVal = logSystolic ? parseInt(logSystolic) : null
  const liveDiastolicVal = logDiastolic ? parseInt(logDiastolic) : null
  const liveCholVal = logCholesterol ? parseFloat(logCholesterol) : null

  const liveSugarAlert = liveSugarVal ? evaluateBloodSugar(liveSugarVal, logBloodSugarType) : null
  const liveBpAlert = (liveSystolicVal && liveDiastolicVal) ? evaluateBloodPressure(liveSystolicVal, liveDiastolicVal) : null
  const liveCholAlert = liveCholVal ? evaluateCholesterol(liveCholVal) : null

  // Check if there are any active alerts in the latest data
  const activeAlerts = [
    sugarEvaluation?.status === 'High' || sugarEvaluation?.status === 'CRITICAL' ? { name: 'Blood Sugar Alert', val: `${latestSugar?.blood_sugar} mg/dL (${latestSugar?.blood_sugar_type})`, desc: sugarEvaluation.info } : null,
    bpEvaluation?.status.startsWith('High') || bpEvaluation?.status === 'CRITICAL' ? { name: 'Blood Pressure Alert', val: `${latestBp?.systolic}/${latestBp?.diastolic} mmHg`, desc: bpEvaluation.info } : null,
    cholEvaluation?.status === 'High' || cholEvaluation?.status === 'CRITICAL' ? { name: 'Cholesterol Alert', val: `${latestChol?.cholesterol} mg/dL`, desc: cholEvaluation.info } : null,
    bmiEvaluation?.status === 'Obese' ? { name: 'Weight Alert', val: `${bmiEvaluation.val} BMI (${latestWeight?.weight} kg)`, desc: bmiEvaluation.info } : null
  ].filter(Boolean) as { name: string; val: string; desc: string }[]

  // SVG Trend Chart builder
  const renderSVGChart = () => {
    const width = 600
    const height = 240
    const padding = 40

    let chartData: { val: number; date: string }[] = []
    let label = ''
    let lineColor = '#00B4D8'
    let chartGlow = 'rgba(0, 180, 216, 0.3)'

    if (activeChartTab === 'sugar') {
      chartData = logs
        .filter(l => l.blood_sugar !== null)
        .map(l => ({ val: l.blood_sugar as number, date: l.recorded_at }))
      label = 'Sugar Level (mg/dL)'
      lineColor = '#00B4D8'
      chartGlow = 'rgba(0, 180, 216, 0.3)'
    } else if (activeChartTab === 'cholesterol') {
      chartData = logs
        .filter(l => l.cholesterol !== null)
        .map(l => ({ val: l.cholesterol as number, date: l.recorded_at }))
      label = 'Cholesterol (mg/dL)'
      lineColor = '#9B5DE5'
      chartGlow = 'rgba(155, 93, 229, 0.3)'
    } else if (activeChartTab === 'weight') {
      chartData = logs
        .filter(l => l.weight !== null)
        .map(l => ({ val: l.weight as number, date: l.recorded_at }))
      label = 'Weight (kg)'
      lineColor = '#06D6A0'
      chartGlow = 'rgba(6, 214, 160, 0.3)'
    } else if (activeChartTab === 'bp') {
      // Blood pressure has two lines: Systolic and Diastolic
      const bpLogs = logs.filter(l => l.systolic !== null && l.diastolic !== null)
      if (bpLogs.length === 0) {
        return (
          <div className="flex flex-col items-center justify-center h-full text-stone-500 py-12">
            <p className="text-sm">No blood pressure readings saved yet.</p>
          </div>
        )
      }

      const getX = (idx: number) => {
        if (bpLogs.length <= 1) return width / 2
        return padding + (idx / (bpLogs.length - 1)) * (width - padding * 2)
      }

      const allVals = [
        ...bpLogs.map(l => l.systolic as number),
        ...bpLogs.map(l => l.diastolic as number)
      ]
      const maxVal = Math.max(...allVals, 140) * 1.05
      const minVal = Math.min(...allVals, 60) * 0.95

      const getY = (val: number) => {
        return height - padding - ((val - minVal) / (maxVal - minVal)) * (height - padding * 2)
      }

      let sysPath = ''
      let diaPath = ''

      bpLogs.forEach((log, idx) => {
        const x = getX(idx)
        const sysY = getY(log.systolic as number)
        const diaY = getY(log.diastolic as number)

        if (idx === 0) {
          sysPath = `M ${x} ${sysY}`
          diaPath = `M ${x} ${diaY}`
        } else {
          sysPath += ` L ${x} ${sysY}`
          diaPath += ` L ${x} ${diaY}`
        }
      })

      return (
        <svg className="w-full h-full" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
          {/* Grids lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
            const y = padding + r * (height - padding * 2)
            return (
              <line
                key={i}
                x1={padding}
                y1={y}
                x2={width - padding}
                y2={y}
                stroke="#E2E8F0"
                strokeWidth="1"
                strokeDasharray="4 4"
                className="opacity-50"
              />
            )
          })}

          {/* Systolic Line */}
          {bpLogs.length > 1 && (
            <path
              d={sysPath}
              fill="none"
              stroke="#00B4D8"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Diastolic Line */}
          {bpLogs.length > 1 && (
            <path
              d={diaPath}
              fill="none"
              stroke="#9B5DE5"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Dots */}
          {bpLogs.map((log, idx) => {
            const x = getX(idx)
            const sysY = getY(log.systolic as number)
            const diaY = getY(log.diastolic as number)

            return (
              <g key={log.id} className="group/dot cursor-pointer">
                {/* Systolic */}
                <circle cx={x} cy={sysY} r="5" fill="#FFFFFF" stroke="#00B4D8" strokeWidth="3" />
                {/* Diastolic */}
                <circle cx={x} cy={diaY} r="5" fill="#FFFFFF" stroke="#9B5DE5" strokeWidth="3" />

                {/* Values Tooltip */}
                <text
                  x={x}
                  y={sysY - 12}
                  fill="#1E293B"
                  fontSize="11"
                  fontWeight="bold"
                  textAnchor="middle"
                  className="opacity-0 group-hover/dot:opacity-100 transition-opacity">
                  {log.systolic}/{log.diastolic} mmHg
                </text>

                {/* Date Label */}
                <text x={x} y={height - 8} fill="#64748B" fontSize="11" textAnchor="middle">
                  {log.recorded_at}
                </text>
              </g>
            )
          })}
        </svg>
      )
    }

    if (chartData.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-stone-500 py-12">
          <p className="text-sm">No readings saved for this chart yet.</p>
        </div>
      )
    }

    const getX = (idx: number) => {
      if (chartData.length <= 1) return width / 2
      return padding + (idx / (chartData.length - 1)) * (width - padding * 2)
    }

    const vals = chartData.map(d => d.val)
    const maxVal = Math.max(...vals) * 1.05
    const minVal = Math.min(...vals) * 0.95

    const getY = (val: number) => {
      return height - padding - ((val - minVal) / (maxVal - minVal)) * (height - padding * 2)
    }

    let linePath = ''
    chartData.forEach((d, idx) => {
      const x = getX(idx)
      const y = getY(d.val)
      if (idx === 0) linePath = `M ${x} ${y}`
      else linePath += ` L ${x} ${y}`
    })

    return (
      <svg className="w-full h-full" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        {/* Grids lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
          const y = padding + r * (height - padding * 2)
          return (
            <line
              key={i}
              x1={padding}
              y1={y}
              x2={width - padding}
              y2={y}
              stroke="#E2E8F0"
              strokeWidth="1"
              strokeDasharray="4 4"
              className="opacity-50"
            />
          )
        })}

        {/* Shaded Area */}
        {chartData.length > 1 && (
          <path
            d={`${linePath} L ${getX(chartData.length - 1)} ${height - padding} L ${getX(0)} ${height - padding} Z`}
            fill={`url(#areaGlow)`}
            className="opacity-10"
          />
        )}

        {/* Data Line */}
        {chartData.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke={lineColor}
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Dots */}
        {chartData.map((d, idx) => {
          const x = getX(idx)
          const y = getY(d.val)
          return (
            <g key={idx} className="group/dot cursor-pointer">
              <circle cx={x} cy={y} r="5" fill="#FFFFFF" stroke={lineColor} strokeWidth="3" />
              <text
                x={x}
                y={y - 12}
                fill="#1E293B"
                fontSize="11"
                fontWeight="bold"
                textAnchor="middle"
                className="opacity-0 group-hover/dot:opacity-100 transition-opacity">
                {d.val}
              </text>
              <text x={x} y={height - 8} fill="#64748B" fontSize="11" textAnchor="middle">
                {d.date}
              </text>
            </g>
          )
        })}

        <defs>
          <linearGradient id="areaGlow" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={lineColor} />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>
        </defs>
      </svg>
    )
  }

  const weeklyLogCount = logs.length
  const targetWeeklyLogs = 3
  const progressRatio = Math.min((weeklyLogCount / targetWeeklyLogs) * 100, 100)

  return (
    <div className="space-y-8 animate-fade-in pb-12 max-w-7xl mx-auto px-4 sm:px-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-text-primary">
            Lifestyle Health Tracker
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            Easily record and track your blood sugar, blood pressure, cholesterol, and weight.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {syncStatus === 'syncing' ? (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-bg-surface-2 text-xs font-semibold text-text-muted uppercase animate-pulse">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Saving changes...</span>
            </div>
          ) : (
            <div className="badge badge-success">
              <Database className="w-3 h-3" />
              <span>Saved to Database</span>
            </div>
          )}
        </div>
      </div>

      {/* Alerts Panel */}
      {activeAlerts.length > 0 ? (
        <div className="p-5 rounded-2xl border border-danger/30 bg-danger/5 space-y-3">
          <div className="flex items-center gap-2 text-danger">
            <AlertTriangle className="w-5 h-5" />
            <h3 className="text-sm font-bold uppercase tracking-wider">
              Health Alerts Detected ({activeAlerts.length})
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
            {activeAlerts.map((alert, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-border bg-bg-surface flex flex-col justify-between shadow-sm">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-danger uppercase">{alert.name}</span>
                  <span className="text-sm font-bold text-white">{alert.val}</span>
                </div>
                <p className="text-xs text-text-secondary mt-1.5 leading-relaxed">
                  {alert.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="p-5 rounded-2xl border border-success/30 bg-success/5 flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-success shrink-0" />
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-success">
              All Baselines Normal
            </h4>
            <p className="text-xs text-text-secondary mt-0.5">
              Your blood sugar, blood pressure, and cholesterol levels are in a healthy range.
            </p>
          </div>
        </div>
      )}

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Latest Cards & Chart */}
        <div className="lg:col-span-8 space-y-8">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Card 1: Blood Sugar */}
            <div className={`p-5 rounded-2xl border flex flex-col justify-between h-40 shadow-sm transition-all ${
              sugarEvaluation ? sugarEvaluation.bg : 'border-border bg-bg-surface'
            }`}>
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-text-muted uppercase tracking-wider">Blood Sugar</span>
                <HeartPulse className="w-5 h-5 text-sky-500" />
              </div>
              <div className="my-2">
                <p className="text-2xl font-black text-white font-mono">
                  {latestSugar?.blood_sugar ? latestSugar.blood_sugar : 'N/A'}{' '}
                  <span className="text-xs font-normal text-text-secondary">mg/dL</span>
                </p>
                <span className="text-xs text-text-muted">
                  {latestSugar?.blood_sugar_type ? latestSugar.blood_sugar_type : 'No logs recorded yet'}
                </span>
              </div>
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border self-start uppercase tracking-wider ${
                sugarEvaluation ? sugarEvaluation.color + ' border-current/20 bg-current/5' : 'text-text-muted border-border'
              }`}>
                {sugarEvaluation ? sugarEvaluation.status : 'No Data'}
              </span>
            </div>

            {/* Card 2: Blood Pressure */}
            <div className={`p-5 rounded-2xl border flex flex-col justify-between h-40 shadow-sm transition-all ${
              bpEvaluation ? bpEvaluation.bg : 'border-border bg-bg-surface'
            }`}>
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-text-muted uppercase tracking-wider">Blood Pressure</span>
                <Activity className="w-5 h-5 text-indigo-500" />
              </div>
              <div className="my-2">
                <p className="text-2xl font-black text-white font-mono">
                  {latestBp ? `${latestBp.systolic}/${latestBp.diastolic}` : 'N/A'}{' '}
                  <span className="text-xs font-normal text-text-secondary">mmHg</span>
                </p>
                <span className="text-xs text-text-muted">
                  {latestBp ? 'Blood pressure levels' : 'No logs recorded yet'}
                </span>
              </div>
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border self-start uppercase tracking-wider ${
                bpEvaluation ? bpEvaluation.color + ' border-current/20 bg-current/5' : 'text-text-muted border-border'
              }`}>
                {bpEvaluation ? bpEvaluation.status : 'No Data'}
              </span>
            </div>

            {/* Card 3: Cholesterol */}
            <div className={`p-5 rounded-2xl border flex flex-col justify-between h-40 shadow-sm transition-all ${
              cholEvaluation ? cholEvaluation.bg : 'border-border bg-bg-surface'
            }`}>
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-text-muted uppercase tracking-wider">Cholesterol</span>
                <Heart className="w-5 h-5 text-rose-500" />
              </div>
              <div className="my-2">
                <p className="text-2xl font-black text-white font-mono">
                  {latestChol?.cholesterol ? latestChol.cholesterol : 'N/A'}{' '}
                  <span className="text-xs font-normal text-text-secondary">mg/dL</span>
                </p>
                <span className="text-xs text-text-muted">
                  {latestChol ? 'Total Cholesterol' : 'No logs recorded yet'}
                </span>
              </div>
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border self-start uppercase tracking-wider ${
                cholEvaluation ? cholEvaluation.color + ' border-current/20 bg-current/5' : 'text-text-muted border-border'
              }`}>
                {cholEvaluation ? cholEvaluation.status : 'No Data'}
              </span>
            </div>

            {/* Card 4: Weight & BMI */}
            <div className={`p-5 rounded-2xl border flex flex-col justify-between h-40 shadow-sm transition-all ${
              bmiEvaluation ? bmiEvaluation.bg : 'border-border bg-bg-surface'
            }`}>
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-text-muted uppercase tracking-wider">Weight & BMI</span>
                <Scale className="w-5 h-5 text-emerald-500" />
              </div>
              <div className="my-2">
                <p className="text-2xl font-black text-white font-mono">
                  {latestWeight?.weight ? latestWeight.weight : 'N/A'}{' '}
                  <span className="text-xs font-normal text-text-secondary">kg</span>
                </p>
                <span className="text-xs text-text-muted">
                  {bmiEvaluation ? `${bmiEvaluation.val} BMI` : 'No logs recorded yet'}
                </span>
              </div>
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border self-start uppercase tracking-wider ${
                bmiEvaluation ? bmiEvaluation.color + ' border-current/20 bg-current/5' : 'text-text-muted border-border'
              }`}>
                {bmiEvaluation ? bmiEvaluation.status : 'No Data'}
              </span>
            </div>

          </div>

          {/* Interactive Chart */}
          <div className="bg-bg-surface p-6 rounded-2xl border border-border shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <h3 className="text-md font-bold text-text-primary flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-text-muted" />
                <span>Your Health Trends</span>
              </h3>

              {/* Chart switcher tabs */}
              <div className="flex rounded-lg bg-bg-surface-2 p-1 border border-border self-start">
                <button
                  onClick={() => setActiveChartTab('sugar')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
                    activeChartTab === 'sugar' ? 'bg-bg-surface-3 text-white shadow-sm border border-border' : 'text-text-secondary hover:text-white'
                  }`}>
                  Sugar
                </button>
                <button
                  onClick={() => setActiveChartTab('bp')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
                    activeChartTab === 'bp' ? 'bg-bg-surface-3 text-white shadow-sm border border-border' : 'text-text-secondary hover:text-white'
                  }`}>
                  BP
                </button>
                <button
                  onClick={() => setActiveChartTab('cholesterol')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
                    activeChartTab === 'cholesterol' ? 'bg-bg-surface-3 text-white shadow-sm border border-border' : 'text-text-secondary hover:text-white'
                  }`}>
                  Cholesterol
                </button>
                <button
                  onClick={() => setActiveChartTab('weight')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
                    activeChartTab === 'weight' ? 'bg-bg-surface-3 text-white shadow-sm border border-border' : 'text-text-secondary hover:text-white'
                  }`}>
                  Weight
                </button>
              </div>
            </div>

            <div className="h-64 bg-bg-surface-2 border border-border p-4 rounded-xl flex items-center justify-center">
              {renderSVGChart()}
            </div>
          </div>

        </div>

        {/* Right Column: Entry Form & Weekly goal */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Manual Entry Form */}
          <div className="bg-bg-surface p-6 rounded-2xl border border-border shadow-sm">
            <h3 className="text-md font-bold text-text-primary mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-brand-cyan" />
              <span>Log New Readings</span>
            </h3>

            {logSuccess ? (
              <div className="py-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-success/20 text-success flex items-center justify-center mx-auto border border-success/40">
                  <Check className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-text-primary uppercase tracking-wider">READINGS SAVED</h4>
                <p className="text-xs text-text-secondary">
                  Log saved successfully
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitLog} className="space-y-4">
                
                {/* Blood Sugar entry */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                      Blood Sugar (mg/dL)
                    </label>
                    <select
                      value={logBloodSugarType}
                      onChange={(e) => setLogBloodSugarType(e.target.value as any)}
                      className="bg-bg-surface-2 border border-border rounded px-2 py-1 text-xs font-bold text-text-primary cursor-pointer focus:outline-none focus:border-brand-cyan">
                      <option value="Fasting">Fasting</option>
                      <option value="Post-Prandial">Post-Prandial</option>
                    </select>
                  </div>
                  <input
                    type="number"
                    step="1"
                    value={logBloodSugar}
                    onChange={(e) => setLogBloodSugar(e.target.value)}
                    placeholder="e.g. 96"
                    className="input-field text-xs w-full"
                  />
                  {liveSugarAlert && (
                    <p className={`text-xs leading-none ${liveSugarAlert.color}`}>
                      ▲ Range Status: {liveSugarAlert.status}
                    </p>
                  )}
                </div>

                {/* Blood Pressure entry */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary">
                    Blood Pressure (Systolic / Diastolic)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      step="1"
                      value={logSystolic}
                      onChange={(e) => setLogSystolic(e.target.value)}
                      placeholder="SYS e.g. 120"
                      className="input-field text-xs w-full"
                    />
                    <input
                      type="number"
                      step="1"
                      value={logDiastolic}
                      onChange={(e) => setLogDiastolic(e.target.value)}
                      placeholder="DIA e.g. 80"
                      className="input-field text-xs w-full"
                    />
                  </div>
                  {liveBpAlert && (
                    <p className={`text-xs leading-none ${liveBpAlert.color}`}>
                      ▲ Range Status: {liveBpAlert.status}
                    </p>
                  )}
                </div>

                {/* Total Cholesterol entry */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary">
                    Total Cholesterol (mg/dL)
                  </label>
                  <input
                    type="number"
                    step="1"
                    value={logCholesterol}
                    onChange={(e) => setLogCholesterol(e.target.value)}
                    placeholder="e.g. 190"
                    className="input-field text-xs w-full"
                  />
                  {liveCholAlert && (
                    <p className={`text-xs leading-none ${liveCholAlert.color}`}>
                      ▲ Range Status: {liveCholAlert.status}
                    </p>
                  )}
                </div>

                {/* Weight entry */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={logWeight}
                    onChange={(e) => setLogWeight(e.target.value)}
                    placeholder="e.g. 72.8"
                    className="input-field text-xs w-full"
                  />
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={savingLog || (!logBloodSugar && !logSystolic && !logDiastolic && !logWeight && !logCholesterol)}
                  className="btn-primary w-full py-3 flex items-center justify-center gap-1.5 text-xs font-bold tracking-wider disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-all">
                  {savingLog ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Plus className="w-3.5 h-3.5 stroke-[3]" />
                  )}
                  <span>SAVE READINGS</span>
                </button>

              </form>
            )}
          </div>

          {/* Weekly Progress Card */}
          <div className="bg-bg-surface p-6 rounded-2xl border border-border shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted flex items-center gap-1.5">
                <Calendar className="w-4.5 h-4.5 text-text-muted" />
                <span>Weekly Logging Goal</span>
              </h3>
              <span className="badge badge-purple">
                GOAL: 3 LOGS
              </span>
            </div>

            <p className="text-xs text-text-secondary leading-relaxed">
              Logging your readings regularly helps you keep track of your health.
            </p>

            {/* Logging counts indicators */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-text-muted">Logged This Week:</span>
                <span className="font-bold text-white">{weeklyLogCount} / {targetWeeklyLogs}</span>
              </div>
              <div className="progress-bar w-full bg-bg-surface-2 border border-border">
                <div
                  className="progress-fill"
                  style={{ width: `${progressRatio}%` }}
                />
              </div>
            </div>

            {/* Health summary */}
            <div className="pt-3 border-t border-border space-y-2">
              <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider block">
                Health Category Summary
              </span>
              
              <div className="grid grid-cols-3 gap-2">
                <div className="p-2 rounded-lg bg-bg-surface-2 border border-border text-center">
                  <span className="text-[9px] text-text-muted block uppercase">Sugar</span>
                  <span className={`text-[10px] font-bold ${
                    !sugarEvaluation ? 'text-text-muted' :
                    sugarEvaluation.status === 'Normal' ? 'text-success' :
                    sugarEvaluation.status === 'Borderline' ? 'text-warning' : 'text-danger'
                  }`}>
                    {sugarEvaluation ? sugarEvaluation.status : 'No Data'}
                  </span>
                </div>

                <div className="p-2 rounded-lg bg-bg-surface-2 border border-border text-center">
                  <span className="text-[9px] text-text-muted block uppercase">BP</span>
                  <span className={`text-[10px] font-bold ${
                    !bpEvaluation ? 'text-text-muted' :
                    bpEvaluation.status === 'Normal' ? 'text-success' :
                    bpEvaluation.status === 'Borderline' ? 'text-warning' : 'text-danger'
                  }`}>
                    {bpEvaluation ? bpEvaluation.status.replace(' (Stage 1)', '').replace(' (Stage 2)', '') : 'No Data'}
                  </span>
                </div>

                <div className="p-2 rounded-lg bg-bg-surface-2 border border-border text-center">
                  <span className="text-[9px] text-text-muted block uppercase">Cholesterol</span>
                  <span className={`text-[10px] font-bold ${
                    !cholEvaluation ? 'text-text-muted' :
                    cholEvaluation.status === 'Normal' ? 'text-success' :
                    cholEvaluation.status === 'Borderline' ? 'text-warning' : 'text-danger'
                  }`}>
                    {cholEvaluation ? cholEvaluation.status : 'No Data'}
                  </span>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  )
}
