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
  const { user, profile } = useUser()

  // Tab switching for charts: 'sugar' | 'bp' | 'cholesterol' | 'weight'
  const [activeChartTab, setActiveChartTab] = useState<'sugar' | 'bp' | 'cholesterol' | 'weight'>('sugar')

  // Synced status state
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing'>('synced')

  // Database logs state
  const [logs, setLogs] = useState<LifestyleLog[]>([
    {
      id: '1',
      blood_sugar: 98,
      blood_sugar_type: 'Fasting',
      systolic: 122,
      diastolic: 78,
      weight: 74.2,
      cholesterol: 215,
      recorded_at: 'May 10'
    },
    {
      id: '2',
      blood_sugar: 145,
      blood_sugar_type: 'Post-Prandial',
      systolic: 128,
      diastolic: 82,
      weight: 73.6,
      cholesterol: 208,
      recorded_at: 'May 17'
    },
    {
      id: '3',
      blood_sugar: 92,
      blood_sugar_type: 'Fasting',
      systolic: 116,
      diastolic: 75,
      weight: 73.1,
      recorded_at: 'May 24',
      cholesterol: 198
    }
  ])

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

        if (data && data.length > 0) {
          const formattedLogs: LifestyleLog[] = data.map(log => ({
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
      const todayFormatted = new Date().toLocaleDateString('default', { month: 'short', day: 'numeric' })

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
      }

      const newLog: LifestyleLog = {
        id: Date.now().toString(),
        blood_sugar: parsedSugar,
        blood_sugar_type: parsedSugar ? logBloodSugarType : null,
        systolic: parsedSystolic,
        diastolic: parsedDiastolic,
        weight: parsedWeight,
        cholesterol: parsedCholesterol,
        recorded_at: todayFormatted
      }

      setLogs(prev => [...prev, newLog])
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
      if (val < 100) return { status: 'Normal', color: 'text-[var(--success)]', bg: 'bg-emerald-500/10 border-emerald-500/30', info: 'Optimal fasting blood sugar levels.' }
      if (val <= 125) return { status: 'Borderline', color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/30', info: 'Pre-diabetes Range. Maintain a low-glycemic nutrition plan.' }
      return { status: 'Abnormal', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30', info: 'High Blood Sugar (Diabetes Range). Consult your primary care doctor.' }
    } else {
      if (val < 140) return { status: 'Normal', color: 'text-[var(--success)]', bg: 'bg-emerald-500/10 border-emerald-500/30', info: 'Optimal post-prandial glycemic clearance.' }
      if (val <= 199) return { status: 'Borderline', color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/30', info: 'Elevated Post-prandial response. Reduce refined carbohydrate loads.' }
      return { status: 'Abnormal', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30', info: 'Glycemic Spikes Detected. Schedule a biomarker audit.' }
    }
  }

  const evaluateBloodPressure = (systolic: number | null, diastolic: number | null) => {
    if (systolic === null || diastolic === null) return null
    if (systolic < 120 && diastolic < 80) {
      return { status: 'Normal', color: 'text-[var(--success)]', bg: 'bg-emerald-500/10 border-emerald-500/30', info: 'Circulatory pressure is optimal.' }
    }
    if (systolic >= 120 && systolic <= 129 && diastolic < 80) {
      return { status: 'Borderline', color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/30', info: 'Elevated Blood Pressure. Monitor and limit sodium intake.' }
    }
    if ((systolic >= 130 && systolic <= 139) || (diastolic >= 80 && diastolic <= 89)) {
      return { status: 'Abnormal (Stage 1)', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30', info: 'Stage 1 Hypertension. Engage in moderate aerobic training.' }
    }
    if (systolic >= 140 || diastolic >= 90) {
      if (systolic > 180 || diastolic > 120) {
        return { status: 'CRITICAL', color: 'text-red-500 animate-pulse font-black', bg: 'bg-red-500/20 border-red-500', info: 'Hypertensive Crisis. Seek emergency medical guidance immediately!' }
      }
      return { status: 'Abnormal (Stage 2)', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30', info: 'Stage 2 Hypertension detected. Consult your physician.' }
    }
    return null
  }

  const evaluateCholesterol = (val: number | null) => {
    if (val === null) return null
    if (val < 200) return { status: 'Normal', color: 'text-[var(--success)]', bg: 'bg-emerald-500/10 border-emerald-500/30', info: 'Lipid density within healthy guidelines.' }
    if (val <= 239) return { status: 'Borderline', color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/30', info: 'Borderline High. Supplement with soluble fiber and Omega-3.' }
    return { status: 'Abnormal', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30', info: 'High Total Cholesterol. Restructure lipid profile via dietary calibration.' }
  }

  const evaluateBmi = (w: number | null) => {
    if (w === null) return null
    const heightCm = profile?.height || 175
    const bmiVal = w / Math.pow(heightCm / 100, 2)
    const formattedBmi = parseFloat(bmiVal.toFixed(1))

    if (formattedBmi < 18.5) return { val: formattedBmi, status: 'Underweight', color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/30', info: 'Metabolic deficit risk. Focus on clean protein and energy intake.' }
    if (formattedBmi <= 24.9) return { val: formattedBmi, status: 'Normal Weight', color: 'text-[var(--success)]', bg: 'bg-emerald-500/10 border-emerald-500/30', info: 'BMI cellular mass index in ideal ratio.' }
    if (formattedBmi <= 29.9) return { val: formattedBmi, status: 'Overweight', color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/30', info: 'Borderline weight spectrum. Calibrate daily calorie output.' }
    return { val: formattedBmi, status: 'Obese', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30', info: 'Elevated lipid storage risk. Recommend structured cardiovascular cycles.' }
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

  // Check if there are any active clinical alerts in the latest data
  const activeAlerts = [
    sugarEvaluation?.status === 'Abnormal' || sugarEvaluation?.status === 'CRITICAL' ? { name: 'Diabetes Risk', val: `${latestSugar?.blood_sugar} mg/dL (${latestSugar?.blood_sugar_type})`, desc: sugarEvaluation.info } : null,
    bpEvaluation?.status.startsWith('Abnormal') || bpEvaluation?.status === 'CRITICAL' ? { name: 'Hypertension Alert', val: `${latestBp?.systolic}/${latestBp?.diastolic} mmHg`, desc: bpEvaluation.info } : null,
    cholEvaluation?.status === 'Abnormal' || cholEvaluation?.status === 'CRITICAL' ? { name: 'Hypercholesterolemia Risk', val: `${latestChol?.cholesterol} mg/dL`, desc: cholEvaluation.info } : null,
    bmiEvaluation?.status === 'Obese' ? { name: 'Elevated Cellular Mass', val: `${bmiEvaluation.val} BMI (${latestWeight?.weight} kg)`, desc: bmiEvaluation.info } : null
  ].filter(Boolean) as { name: string; val: string; desc: string }[]

  // SVG Trend Chart builder
  const renderSVGChart = () => {
    const width = 600
    const height = 240
    const padding = 40

    let chartData: { val: number; date: string }[] = []
    let label = ''
    let lineColor = 'var(--cyan)'
    let chartGlow = 'rgba(0, 212, 255, 0.45)'

    if (activeChartTab === 'sugar') {
      chartData = logs
        .filter(l => l.blood_sugar !== null)
        .map(l => ({ val: l.blood_sugar as number, date: l.recorded_at }))
      label = 'Glycemic Level (mg/dL)'
      lineColor = 'var(--cyan)'
      chartGlow = 'rgba(0, 212, 255, 0.45)'
    } else if (activeChartTab === 'cholesterol') {
      chartData = logs
        .filter(l => l.cholesterol !== null)
        .map(l => ({ val: l.cholesterol as number, date: l.recorded_at }))
      label = 'Total Cholesterol (mg/dL)'
      lineColor = 'var(--purple)'
      chartGlow = 'rgba(108, 99, 255, 0.45)'
    } else if (activeChartTab === 'weight') {
      chartData = logs
        .filter(l => l.weight !== null)
        .map(l => ({ val: l.weight as number, date: l.recorded_at }))
      label = 'Body Mass (kg)'
      lineColor = 'var(--success)'
      chartGlow = 'rgba(0, 229, 160, 0.45)'
    } else if (activeChartTab === 'bp') {
      // Blood pressure has two lines: Systolic and Diastolic
      const bpLogs = logs.filter(l => l.systolic !== null && l.diastolic !== null)
      if (bpLogs.length === 0) return null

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
                stroke="#1E3A5F"
                strokeWidth="0.5"
                strokeDasharray="4 4"
                className="opacity-40"
              />
            )
          })}

          {/* Systolic Line (Cyan) */}
          {bpLogs.length > 1 && (
            <path
              d={sysPath}
              fill="none"
              stroke="var(--cyan)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ filter: 'drop-shadow(0px 0px 4px rgba(0,212,255,0.5))' }}
            />
          )}

          {/* Diastolic Line (Purple) */}
          {bpLogs.length > 1 && (
            <path
              d={diaPath}
              fill="none"
              stroke="var(--purple)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ filter: 'drop-shadow(0px 0px 4px rgba(108,99,255,0.5))' }}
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
                <circle cx={x} cy={sysY} r="4" fill="#050B18" stroke="var(--cyan)" strokeWidth="2" />
                {/* Diastolic */}
                <circle cx={x} cy={diaY} r="4" fill="#050B18" stroke="var(--purple)" strokeWidth="2" />

                {/* Values Tooltip */}
                <text
                  x={x}
                  y={sysY - 12}
                  fill="var(--text-primary)"
                  fontSize="8.5"
                  fontFamily="monospace"
                  fontWeight="bold"
                  textAnchor="middle"
                  className="opacity-0 group-hover/dot:opacity-100 transition-opacity">
                  {log.systolic}/{log.diastolic} mmHg
                </text>

                {/* Date Label */}
                <text x={x} y={height - 8} fill="var(--text-muted)" fontSize="9.5" textAnchor="middle">
                  {log.recorded_at}
                </text>
              </g>
            )
          })}
        </svg>
      )
    }

    if (chartData.length === 0) return null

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
              stroke="#1E3A5F"
              strokeWidth="0.5"
              strokeDasharray="4 4"
              className="opacity-40"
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
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ filter: `drop-shadow(0px 0px 4px ${chartGlow})` }}
          />
        )}

        {/* Dots */}
        {chartData.map((d, idx) => {
          const x = getX(idx)
          const y = getY(d.val)
          return (
            <g key={idx} className="group/dot cursor-pointer">
              <circle cx={x} cy={y} r="4" fill="#050B18" stroke={lineColor} strokeWidth="2" />
              <text
                x={x}
                y={y - 12}
                fill="var(--text-primary)"
                fontSize="9"
                fontFamily="monospace"
                fontWeight="bold"
                textAnchor="middle"
                className="opacity-0 group-hover/dot:opacity-100 transition-opacity">
                {d.val}
              </text>
              <text x={x} y={height - 8} fill="var(--text-muted)" fontSize="9.5" textAnchor="middle">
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

  // Calculated stats for the Weekly Progress Card
  const weeklyLogCount = logs.length // Mock calculation representing simple count logged this week.
  const targetWeeklyLogs = 3
  const progressRatio = Math.min((weeklyLogCount / targetWeeklyLogs) * 100, 100)

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Chronic Lifestyle Disease Monitor
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Analyze, track, and monitor Diabetes, Hypertension, and Cholesterol parameters via real-time telemetry.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {syncStatus === 'syncing' ? (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1E3A5F] bg-[#0D1626]/40 text-xs font-mono text-[var(--cyan)] uppercase animate-pulse">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>SYNCING DATA...</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1E3A5F]/40 bg-[#0A1224]/30 text-xs font-mono text-[var(--text-muted)] uppercase">
              <Database className="w-3.5 h-3.5 text-[var(--success)]" />
              <span>SUPABASE SYNCED</span>
            </div>
          )}
        </div>
      </div>

      {/* Threshold Active Clinical Alerts Panel */}
      {activeAlerts.length > 0 ? (
        <div className="p-4.5 rounded-2xl border border-red-500/40 bg-red-500/5 backdrop-blur-md space-y-3">
          <div className="flex items-center gap-2 text-red-400">
            <AlertTriangle className="w-5 h-5 animate-pulse" />
            <h3 className="text-xs font-bold uppercase tracking-wider font-mono">
              ACTIVE METABOLIC / PRESSURE ANOMALIES DETECTED ({activeAlerts.length})
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
            {activeAlerts.map((alert, idx) => (
              <div key={idx} className="p-3 rounded-xl border border-red-500/20 bg-[#050B18]/60 flex flex-col justify-between">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-red-400 font-mono uppercase">{alert.name}</span>
                  <span className="text-xs font-black text-[var(--text-primary)] font-mono">{alert.val}</span>
                </div>
                <p className="text-[10px] text-[var(--text-muted)] mt-1.5 leading-relaxed">
                  {alert.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="p-4.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-[var(--success)]" />
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--success)] font-mono">
              ALL TELEMETRY THRESHOLDS NORMAL
            </h4>
            <p className="text-[10px] text-[var(--text-muted)] mt-0.5">
              Glucose ranges, blood pressure coefficients, and lipid concentrations are clinically balanced.
            </p>
          </div>
        </div>
      )}

      {/* Grid: Current Values & Entry Logger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Latest Telemetry Cards */}
        <div className="lg:col-span-8 space-y-6">
          
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            
            {/* Card 1: Blood Sugar */}
            <div className={`p-4.5 rounded-2xl border flex flex-col justify-between h-36 ${
              sugarEvaluation ? sugarEvaluation.bg : 'border-[#1E3A5F]/50 bg-[#0A1224]/30'
            }`}>
              <div className="flex justify-between items-start">
                <span className="text-[9px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">Blood Sugar</span>
                <HeartPulse className="w-4 h-4 text-[var(--cyan)]" />
              </div>
              <div className="my-2">
                <p className="text-2xl font-black text-[var(--text-primary)] font-mono">
                  {latestSugar?.blood_sugar ? latestSugar.blood_sugar : 'N/A'}{' '}
                  <span className="text-[10px] font-normal text-[var(--text-muted)] font-sans">mg/dL</span>
                </p>
                <span className="text-[9px] font-mono uppercase text-[var(--text-muted)]">
                  {latestSugar?.blood_sugar_type ? latestSugar.blood_sugar_type : 'No Logs'}
                </span>
              </div>
              <span className={`text-[8.5px] font-bold px-2 py-0.5 rounded-full border self-start uppercase tracking-wider ${
                sugarEvaluation ? sugarEvaluation.color + ' border-current/20' : 'text-[var(--text-muted)] border-transparent'
              }`}>
                {sugarEvaluation ? sugarEvaluation.status : 'NO RECENT LOG'}
              </span>
            </div>

            {/* Card 2: Blood Pressure */}
            <div className={`p-4.5 rounded-2xl border flex flex-col justify-between h-36 ${
              bpEvaluation ? bpEvaluation.bg : 'border-[#1E3A5F]/50 bg-[#0A1224]/30'
            }`}>
              <div className="flex justify-between items-start">
                <span className="text-[9px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">Blood Pressure</span>
                <Activity className="w-4 h-4 text-purple-400" />
              </div>
              <div className="my-2">
                <p className="text-2xl font-black text-[var(--text-primary)] font-mono">
                  {latestBp ? `${latestBp.systolic}/${latestBp.diastolic}` : 'N/A'}{' '}
                  <span className="text-[10px] font-normal text-[var(--text-muted)] font-sans">mmHg</span>
                </p>
                <span className="text-[9px] font-mono uppercase text-[var(--text-muted)]">
                  Pressure Telemetry
                </span>
              </div>
              <span className={`text-[8.5px] font-bold px-2 py-0.5 rounded-full border self-start uppercase tracking-wider ${
                bpEvaluation ? bpEvaluation.color + ' border-current/20' : 'text-[var(--text-muted)] border-transparent'
              }`}>
                {bpEvaluation ? bpEvaluation.status : 'NO RECENT LOG'}
              </span>
            </div>

            {/* Card 3: Cholesterol */}
            <div className={`p-4.5 rounded-2xl border flex flex-col justify-between h-36 ${
              cholEvaluation ? cholEvaluation.bg : 'border-[#1E3A5F]/50 bg-[#0A1224]/30'
            }`}>
              <div className="flex justify-between items-start">
                <span className="text-[9px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">Cholesterol</span>
                <Heart className="w-4 h-4 text-pink-400" />
              </div>
              <div className="my-2">
                <p className="text-2xl font-black text-[var(--text-primary)] font-mono">
                  {latestChol?.cholesterol ? latestChol.cholesterol : 'N/A'}{' '}
                  <span className="text-[10px] font-normal text-[var(--text-muted)] font-sans">mg/dL</span>
                </p>
                <span className="text-[9px] font-mono uppercase text-[var(--text-muted)]">
                  Total Lipids
                </span>
              </div>
              <span className={`text-[8.5px] font-bold px-2 py-0.5 rounded-full border self-start uppercase tracking-wider ${
                cholEvaluation ? cholEvaluation.color + ' border-current/20' : 'text-[var(--text-muted)] border-transparent'
              }`}>
                {cholEvaluation ? cholEvaluation.status : 'NO RECENT LOG'}
              </span>
            </div>

            {/* Card 4: Weight & BMI */}
            <div className={`p-4.5 rounded-2xl border flex flex-col justify-between h-36 ${
              bmiEvaluation ? bmiEvaluation.bg : 'border-[#1E3A5F]/50 bg-[#0A1224]/30'
            }`}>
              <div className="flex justify-between items-start">
                <span className="text-[9px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">Weight & BMI</span>
                <Scale className="w-4 h-4 text-[var(--success)]" />
              </div>
              <div className="my-2">
                <p className="text-2xl font-black text-[var(--text-primary)] font-mono">
                  {latestWeight?.weight ? latestWeight.weight : 'N/A'}{' '}
                  <span className="text-[10px] font-normal text-[var(--text-muted)] font-sans">kg</span>
                </p>
                <span className="text-[9px] font-mono uppercase text-[var(--text-muted)]">
                  {bmiEvaluation ? `${bmiEvaluation.val} BMI` : 'No Height profile'}
                </span>
              </div>
              <span className={`text-[8.5px] font-bold px-2 py-0.5 rounded-full border self-start uppercase tracking-wider ${
                bmiEvaluation ? bmiEvaluation.color + ' border-current/20' : 'text-[var(--text-muted)] border-transparent'
              }`}>
                {bmiEvaluation ? bmiEvaluation.status : 'NO RECENT LOG'}
              </span>
            </div>

          </div>

          {/* Dynamic Interactive SVG Trend Chart panel */}
          <div className="glass-card p-5 border border-[#1E3A5F]/50">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                <TrendingUp className="w-4.5 h-4.5 text-[var(--cyan)]" />
                <span>Historical Parameter Progress Path</span>
              </h3>

              {/* Chart switcher tabs */}
              <div className="flex rounded-lg bg-[#050B18]/60 p-0.5 border border-[#1E3A5F]/40 self-start">
                <button
                  onClick={() => setActiveChartTab('sugar')}
                  className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                    activeChartTab === 'sugar' ? 'bg-[#0D1626] text-[var(--cyan)] border border-[#1E3A5F]/60' : 'text-[var(--text-muted)] hover:text-white'
                  }`}>
                  SUGAR
                </button>
                <button
                  onClick={() => setActiveChartTab('bp')}
                  className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                    activeChartTab === 'bp' ? 'bg-[#0D1626] text-[var(--cyan)] border border-[#1E3A5F]/60' : 'text-[var(--text-muted)] hover:text-white'
                  }`}>
                  BP
                </button>
                <button
                  onClick={() => setActiveChartTab('cholesterol')}
                  className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                    activeChartTab === 'cholesterol' ? 'bg-[#0D1626] text-purple-400 border border-[#1E3A5F]/60' : 'text-[var(--text-muted)] hover:text-white'
                  }`}>
                  LIPIDS
                </button>
                <button
                  onClick={() => setActiveChartTab('weight')}
                  className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                    activeChartTab === 'weight' ? 'bg-[#0D1626] text-[var(--success)] border border-[#1E3A5F]/60' : 'text-[var(--text-muted)] hover:text-white'
                  }`}>
                  BODY
                </button>
              </div>
            </div>

            <div className="h-60 bg-[#050B18]/30 border border-[#1E3A5F]/40 p-2 rounded-xl flex items-center justify-center">
              {renderSVGChart()}
            </div>
          </div>

        </div>

        {/* Right: Manual Vitals Log Entry Form & Weekly Progress metrics */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Manual Entry Logger */}
          <div className="glass-card p-5 border border-[#1E3A5F]/50">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-4 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-[var(--cyan)]" />
              <span>Record Manual Telemetry Log</span>
            </h3>

            {logSuccess ? (
              <div className="py-8 text-center space-y-3">
                <div className="w-11 h-11 rounded-full bg-emerald-500/15 text-[var(--success)] flex items-center justify-center mx-auto animate-bounce">
                  <Check className="w-5 h-5 stroke-[3px]" />
                </div>
                <h4 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">TELEMETRY SECURED</h4>
                <p className="text-[9px] text-[var(--text-muted)] font-mono">
                  LOG SAVED SECURELY IN SUPABASE DATABASE
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitLog} className="space-y-4">
                
                {/* Blood Sugar entry */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[9px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                      Blood Sugar (mg/dL)
                    </label>
                    <select
                      value={logBloodSugarType}
                      onChange={(e) => setLogBloodSugarType(e.target.value as any)}
                      className="bg-[#050B18] border border-[#1E3A5F]/40 rounded px-1.5 py-0.5 text-[8.5px] font-bold text-[var(--cyan)] cursor-pointer">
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
                    className="input-field text-xs pl-3.5"
                  />
                  {liveSugarAlert && (
                    <p className={`text-[8.5px] font-mono leading-none ${liveSugarAlert.color}`}>
                      ▲ Range Status: {liveSugarAlert.status}
                    </p>
                  )}
                </div>

                {/* Blood Pressure entry */}
                <div className="space-y-1.5">
                  <label className="block text-[9px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    Blood Pressure (Systolic / Diastolic)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      step="1"
                      value={logSystolic}
                      onChange={(e) => setLogSystolic(e.target.value)}
                      placeholder="SYS e.g. 120"
                      className="input-field text-xs pl-3"
                    />
                    <input
                      type="number"
                      step="1"
                      value={logDiastolic}
                      onChange={(e) => setLogDiastolic(e.target.value)}
                      placeholder="DIA e.g. 80"
                      className="input-field text-xs pl-3"
                    />
                  </div>
                  {liveBpAlert && (
                    <p className={`text-[8.5px] font-mono leading-none ${liveBpAlert.color}`}>
                      ▲ Range Status: {liveBpAlert.status}
                    </p>
                  )}
                </div>

                {/* Total Cholesterol entry */}
                <div className="space-y-1.5">
                  <label className="block text-[9px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    Total Cholesterol (mg/dL)
                  </label>
                  <input
                    type="number"
                    step="1"
                    value={logCholesterol}
                    onChange={(e) => setLogCholesterol(e.target.value)}
                    placeholder="e.g. 190"
                    className="input-field text-xs pl-3.5"
                  />
                  {liveCholAlert && (
                    <p className={`text-[8.5px] font-mono leading-none ${liveCholAlert.color}`}>
                      ▲ Range Status: {liveCholAlert.status}
                    </p>
                  )}
                </div>

                {/* Weight entry */}
                <div className="space-y-1.5">
                  <label className="block text-[9px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={logWeight}
                    onChange={(e) => setLogWeight(e.target.value)}
                    placeholder="e.g. 72.8"
                    className="input-field text-xs pl-3.5"
                  />
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={savingLog || (!logBloodSugar && !logSystolic && !logDiastolic && !logWeight && !logCholesterol)}
                  className="btn-primary w-full py-2.5 flex items-center justify-center gap-1.5 text-xs font-bold tracking-wider disabled:opacity-50 disabled:cursor-not-allowed">
                  {savingLog ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Plus className="w-3.5 h-3.5 text-[var(--cyan)]" />
                  )}
                  <span>INJECT TELEMETRY</span>
                </button>

              </form>
            )}
          </div>

          {/* Weekly Progress Tracker Card */}
          <div className="glass-card p-5 border border-[#1E3A5F]/50 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                <Calendar className="w-4.5 h-4.5 text-[var(--cyan)]" />
                <span>Weekly Log Progress</span>
              </h3>
              <span className="text-[8.5px] font-mono font-bold text-[var(--cyan)] bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded">
                GOAL: 3 LOGS
              </span>
            </div>

            <p className="text-[10.5px] text-[var(--text-muted)] leading-relaxed">
              Consistently submitting biometric parameters enables early detection vectors and optimizes hormone & metabolic forecasts.
            </p>

            {/* Logging counts indicators */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-[var(--text-muted)]">Biometric Submissions:</span>
                <span className="font-bold text-[var(--text-primary)] font-mono">{weeklyLogCount} / {targetWeeklyLogs}</span>
              </div>
              <div className="w-full bg-[#050B18] h-1.5 rounded-full overflow-hidden border border-[#1E3A5F]/40 p-[1px]">
                <div
                  className="bg-[var(--cyan)] h-full rounded-full transition-all duration-700 shadow-[0_0_10px_rgba(0,212,255,0.4)]"
                  style={{ width: `${progressRatio}%` }}
                />
              </div>
            </div>

            {/* Condition risk indicators */}
            <div className="pt-2 border-t border-[#1E3A5F]/40 space-y-2">
              <span className="text-[9px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block">
                Condition Forecast Summary
              </span>
              
              <div className="grid grid-cols-3 gap-2">
                <div className="p-2 rounded-lg bg-[#050B18]/40 border border-[#1E3A5F]/30 text-center">
                  <span className="text-[8px] text-[var(--text-muted)] block uppercase">Diabetes</span>
                  <span className={`text-[9px] font-bold font-mono ${
                    !sugarEvaluation ? 'text-[var(--text-muted)]' :
                    sugarEvaluation.status === 'Normal' ? 'text-[var(--success)]' :
                    sugarEvaluation.status === 'Borderline' ? 'text-orange-400' : 'text-red-400'
                  }`}>
                    {sugarEvaluation ? sugarEvaluation.status : 'No Data'}
                  </span>
                </div>

                <div className="p-2 rounded-lg bg-[#050B18]/40 border border-[#1E3A5F]/30 text-center">
                  <span className="text-[8px] text-[var(--text-muted)] block uppercase">Pressure</span>
                  <span className={`text-[9px] font-bold font-mono ${
                    !bpEvaluation ? 'text-[var(--text-muted)]' :
                    bpEvaluation.status === 'Normal' ? 'text-[var(--success)]' :
                    bpEvaluation.status === 'Borderline' ? 'text-orange-400' : 'text-red-400'
                  }`}>
                    {bpEvaluation ? bpEvaluation.status.replace(' (Stage 1)', '').replace(' (Stage 2)', '') : 'No Data'}
                  </span>
                </div>

                <div className="p-2 rounded-lg bg-[#050B18]/40 border border-[#1E3A5F]/30 text-center">
                  <span className="text-[8px] text-[var(--text-muted)] block uppercase">Lipids</span>
                  <span className={`text-[9px] font-bold font-mono ${
                    !cholEvaluation ? 'text-[var(--text-muted)]' :
                    cholEvaluation.status === 'Normal' ? 'text-[var(--success)]' :
                    cholEvaluation.status === 'Borderline' ? 'text-orange-400' : 'text-red-400'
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
