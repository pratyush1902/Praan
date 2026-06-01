'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import {
  Activity,
  Heart,
  Droplet,
  Moon,
  Upload,
  Calendar,
  FileText,
  Clock,
  Sparkles,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Info,
  ArrowRight,
  Database,
  Loader2,
  ChevronRight,
  Sparkle
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/hooks/useUser'
import {
  evaluateBiomarkerStatus,
  biomarkerConfigs,
  type BiomarkerName,
  type BiomarkerStatus
} from '@/lib/utils/biomarkerEvaluator'

export default function BiomarkerMetricsPage() {
  const supabase = createClient()
  const { user } = useUser()

  // Selected biomarker for trend analysis chart
  const [selectedMarker, setSelectedMarker] = useState<BiomarkerName>('vitamin_d')

  // History tracking (pre-populated with premium calibration readings)
  const [history, setHistory] = useState<Record<BiomarkerName, { id: number; value: number; date: string }[]>>({
    vitamin_d: [
      { id: 1, value: 16, date: 'Mar 10' },
      { id: 2, value: 24, date: 'Apr 15' },
      { id: 3, value: 32, date: 'May 30' }
    ],
    vitamin_b12: [
      { id: 1, value: 180, date: 'Mar 10' },
      { id: 2, value: 260, date: 'Apr 15' },
      { id: 3, value: 340, date: 'May 30' }
    ],
    hba1c: [
      { id: 1, value: 6.8, date: 'Mar 10' },
      { id: 2, value: 6.1, date: 'Apr 15' },
      { id: 3, value: 5.4, date: 'May 30' }
    ],
    cholesterol: [
      { id: 1, value: 248, date: 'Mar 10' },
      { id: 2, value: 218, date: 'Apr 15' },
      { id: 3, value: 190, date: 'May 30' }
    ],
    iron: [
      { id: 1, value: 48, date: 'Mar 10' },
      { id: 2, value: 55, date: 'Apr 15' },
      { id: 3, value: 110, date: 'May 30' }
    ],
    thyroid: [
      { id: 1, value: 5.8, date: 'Mar 10' },
      { id: 2, value: 4.2, date: 'Apr 15' },
      { id: 3, value: 2.4, date: 'May 30' }
    ]
  })

  // Manual entry states
  const [entryMarker, setEntryMarker] = useState<BiomarkerName>('vitamin_d')
  const [entryValue, setEntryValue] = useState('')
  const [entryDate, setEntryDate] = useState(() => {
    const today = new Date()
    const month = today.toLocaleString('default', { month: 'short' })
    const day = today.getDate()
    return `${month} ${day}`
  })
  const [savingEntry, setSavingEntry] = useState(false)
  const [entrySuccess, setEntrySuccess] = useState(false)

  // Live real-time validation visual evaluation feedback
  const [realtimeEval, setRealtimeEval] = useState<{ status: BiomarkerStatus; feedback: string } | null>(null)

  // Report uploader states
  const [reportFile, setReportFile] = useState<string | null>(null)
  const [uploadingReport, setUploadingReport] = useState(false)
  const [uploadSuccess, setUploadSuccess] = useState(false)
  const [reports, setReports] = useState([
    { id: 1, name: 'Biomarker_Panel_May2026.pdf', date: 'May 30, 2026', size: '2.4 MB' },
    { id: 2, name: 'Hormone_Screen_April2026.png', date: 'Apr 15, 2026', size: '4.8 MB' }
  ])

  // Sync state database indicator
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing'>('synced')

  // Real-time calculated status update as user types!
  useEffect(() => {
    const parsedVal = parseFloat(entryValue)
    if (!isNaN(parsedVal)) {
      const evaluation = evaluateBiomarkerStatus(entryMarker, parsedVal)
      setRealtimeEval(evaluation)
    } else {
      setRealtimeEval(null)
    }
  }, [entryValue, entryMarker])

  // Current values mapping derived from latest historical logging
  const currentBiomarkers = Object.keys(history).reduce((acc, key) => {
    const marker = key as BiomarkerName
    const logs = history[marker]
    const latest = logs[logs.length - 1]
    const evaluation = evaluateBiomarkerStatus(marker, latest.value)
    
    acc[marker] = {
      value: latest.value,
      date: latest.date,
      status: evaluation.status,
      feedback: evaluation.feedback
    }
    return acc;
  }, {} as Record<BiomarkerName, { value: number; date: string; status: BiomarkerStatus; feedback: string }>)

  // Submit manual biomarker entry
  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const parsedValue = parseFloat(entryValue)
    if (isNaN(parsedValue)) return

    setSavingEntry(true)
    setSyncStatus('syncing')

    // Simulate Supabase Database Insert
    await new Promise(resolve => setTimeout(resolve, 800))

    try {
      const evaluation = evaluateBiomarkerStatus(entryMarker, parsedValue)

      // If user exists, log in Supabase table
      if (user) {
        await supabase
          .from('biomarker_entries')
          .insert({
            patient_id: user.id,
            marker_name: entryMarker,
            value: parsedValue,
            unit: biomarkerConfigs[entryMarker].unit,
            status: evaluation.status
          })
      }

      // Add to local history timeline
      const newLog = {
        id: Date.now(),
        value: parsedValue,
        date: entryDate
      }

      setHistory(prev => ({
        ...prev,
        [entryMarker]: [...prev[entryMarker], newLog]
      }))

      setEntrySuccess(true)
      setEntryValue('')
      setSyncStatus('synced')

      setTimeout(() => {
        setEntrySuccess(false)
      }, 2000)

    } catch (err) {
      console.error('Error saving biomarker:', err)
      setSyncStatus('synced')
    } finally {
      setSavingEntry(false)
    }
  }

  // Trigger file report mock upload
  const handleReportUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!reportFile) return

    setUploadingReport(true)
    setSyncStatus('syncing')

    // Simulate Supabase Storage uploading and table logging
    await new Promise(resolve => setTimeout(resolve, 1500))

    if (user) {
      await supabase
        .from('biomarker_reports')
        .insert({
          patient_id: user.id,
          file_name: reportFile,
          file_url: 'https://mluvvnoutzaebobrytbm.supabase.co/storage/v1/object/public/biomarker-reports/' + reportFile
        })
    }

    const today = new Date().toLocaleDateString('default', { month: 'short', day: 'numeric', year: 'numeric' })
    const newReport = {
      id: Date.now(),
      name: reportFile,
      date: today,
      size: '1.8 MB'
    }

    setReports([newReport, ...reports])
    setUploadSuccess(true)
    setUploadingReport(false)
    setSyncStatus('synced')

    setTimeout(() => {
      setUploadSuccess(false)
      setReportFile(null)
    }, 2000)
  }

  // Delete a report
  const deleteReport = (id: number) => {
    setReports(reports.filter(r => r.id !== id))
  }

  // Custom SVG Trend Line Renderer
  const renderTrendChart = () => {
    const logs = history[selectedMarker]
    const config = biomarkerConfigs[selectedMarker]
    
    if (logs.length === 0) return null

    // Chart Dimensions
    const width = 500
    const height = 180
    const padding = 35

    const values = logs.map(l => l.value)
    const maxVal = Math.max(...values, 10) * 1.15
    const minVal = Math.min(...values, 0) * 0.85

    const getX = (index: number) => {
      if (logs.length <= 1) return width / 2
      return padding + (index / (logs.length - 1)) * (width - padding * 2)
    }

    const getY = (val: number) => {
      const scaleRange = maxVal - minVal
      if (scaleRange === 0) return height / 2
      return height - padding - ((val - minVal) / scaleRange) * (height - padding * 2)
    }

    // Generate Path points
    let pathD = ''
    let fillD = ''
    
    logs.forEach((log, idx) => {
      const x = getX(idx)
      const y = getY(log.value)
      
      if (idx === 0) {
        pathD = `M ${x} ${y}`
        fillD = `M ${x} ${height - padding} L ${x} ${y}`
      } else {
        pathD += ` L ${x} ${y}`
        fillD += ` L ${x} ${y}`
      }

      if (idx === logs.length - 1) {
        fillD += ` L ${x} ${height - padding} Z`
      }
    })

    // Status Colors mapping
    const activeStatus = currentBiomarkers[selectedMarker].status
    const chartStroke = 
      activeStatus === 'Normal' ? 'var(--cyan)' :
      activeStatus === 'Borderline' ? '#FFB347' : '#FF4D6D'

    const chartFillGlow = 
      activeStatus === 'Normal' ? 'url(#cyanGlowGrad)' :
      activeStatus === 'Borderline' ? 'url(#yellowGlowGrad)' : 'url(#redGlowGrad)'

    return (
      <svg className="w-full h-full" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="cyanGlowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--cyan)" stopOpacity="0.25" />
            <stop offset="100%" stopColor="var(--cyan)" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id="yellowGlowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFB347" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#FFB347" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id="redGlowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FF4D6D" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#FF4D6D" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {[0, 0.5, 1].map((r, i) => {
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

        {/* Shaded Area Under Curve */}
        {logs.length > 1 && (
          <path d={fillD} fill={chartFillGlow} className="animate-fade-in" />
        )}

        {/* Plot Line */}
        <path
          d={pathD}
          fill="none"
          stroke={chartStroke}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-all duration-500 shadow-[0_0_15px_rgba(0,212,255,0.4)]"
          style={{ filter: `drop-shadow(0px 0px 4px ${chartStroke})` }}
        />

        {/* Plot Dots and Labels */}
        {logs.map((log, idx) => {
          const x = getX(idx)
          const y = getY(log.value)
          return (
            <g key={log.id} className="group/dot cursor-pointer">
              {/* Inner Dot */}
              <circle
                cx={x}
                cy={y}
                r="4.5"
                fill="#050B18"
                stroke={chartStroke}
                strokeWidth="2.5"
              />
              
              {/* Outer Hover Ring */}
              <circle
                cx={x}
                cy={y}
                r="9"
                fill={chartStroke}
                className="opacity-0 group-hover/dot:opacity-20 transition-opacity duration-300"
              />
              
              {/* Value Label */}
              <text
                x={x}
                y={y - 12}
                fill="var(--text-primary)"
                fontSize="9"
                fontWeight="bold"
                fontFamily="monospace"
                textAnchor="middle"
                className="opacity-0 group-hover/dot:opacity-100 transition-opacity duration-300">
                {log.value} {config.unit}
              </text>
              
              {/* X Axis Label */}
              <text
                x={x}
                y={height - 10}
                fill="var(--text-muted)"
                fontSize="9.5"
                fontWeight="semibold"
                textAnchor="middle">
                {log.date}
              </text>
            </g>
          )
        })}
      </svg>
    )
  }

  // Get status color tokens
  const getStatusColor = (status: BiomarkerStatus) => {
    switch (status) {
      case 'Normal': return 'text-[var(--success)] bg-emerald-500/10 border-emerald-500/30'
      case 'Borderline': return 'text-orange-400 bg-orange-500/10 border-orange-500/30'
      case 'Abnormal': return 'text-red-400 bg-red-500/10 border-red-500/30'
    }
  }

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      
      {/* Title & Sync Indicators */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Molecular Biomarkers
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Map clinical laboratory vectors to calibrate metabolic health thresholds.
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

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: 6 Biomarker Cards Grid */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Molecular Panels
            </h3>
            <span className="text-[10px] text-[var(--text-muted)] uppercase italic">
              Click a card to draw history trend chart
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(Object.keys(currentBiomarkers) as BiomarkerName[]).map((name) => {
              const marker = currentBiomarkers[name]
              const config = biomarkerConfigs[name]
              const active = selectedMarker === name

              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => setSelectedMarker(name)}
                  className={`w-full text-left p-5 rounded-2xl border transition-all duration-300 cursor-pointer flex flex-col justify-between h-[180px] group relative ${
                    active
                      ? 'bg-[#0D1626] border-[var(--cyan)] shadow-[0_0_20px_rgba(0,212,255,0.08)]'
                      : 'bg-[#0A1224]/40 border-[#1E3A5F]/60 text-[var(--text-muted)] hover:bg-[#111E35]/40 hover:border-[#00D4FF]/30'
                  }`}>
                  
                  {/* Corner Active Glow Bar */}
                  {active && (
                    <div className="absolute top-4 left-0 w-[3px] h-10 bg-gradient-to-b from-[var(--cyan)] to-[var(--purple)] rounded-r" />
                  )}

                  {/* Card Top Title & Status */}
                  <div className="flex justify-between items-start w-full gap-2">
                    <div>
                      <p className={`text-xs font-bold transition-colors ${active ? 'text-[var(--cyan)]' : 'text-[var(--text-primary)] group-hover:text-[var(--cyan)]'}`}>
                        {config.title}
                      </p>
                      <p className="text-[9px] text-[var(--text-muted)] mt-0.5">
                        Norms: {config.normalRangeText}
                      </p>
                    </div>

                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border shrink-0 tracking-wide uppercase ${getStatusColor(marker.status)}`}>
                      {marker.status}
                    </span>
                  </div>

                  {/* Card Body Value */}
                  <div className="my-3">
                    <p className="text-3xl font-black text-[var(--text-primary)] font-mono tracking-tight flex items-baseline gap-1">
                      {marker.value}
                      <span className="text-xs font-normal text-[var(--text-muted)]">{config.unit}</span>
                    </p>
                    <p className="text-[10px] text-[var(--text-muted)] leading-relaxed mt-1 line-clamp-2">
                      {marker.feedback}
                    </p>
                  </div>

                  {/* Card Footer Last Updated */}
                  <div className="flex justify-between items-center w-full text-[9px] text-[var(--text-muted)] border-t border-[#1E3A5F]/20 pt-2.5 font-mono">
                    <span className="flex items-center gap-1 uppercase">
                      <Clock className="w-3 h-3" /> Updated: {marker.date}
                    </span>
                    <span className={`text-[10px] font-bold ${active ? 'text-[var(--cyan)] animate-pulse' : 'text-transparent group-hover:text-[var(--text-muted)]'} flex items-center gap-0.5`}>
                      Analyze <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>

                </button>
              )
            })}
          </div>
        </div>

        {/* Right Column: Trend Chart & Manual Entry Form */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Trend Chart Panel */}
          <div className="glass-card p-5 border border-[#1E3A5F]/50">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-[var(--cyan)]" />
                <span>Historical Telemetry Trends</span>
              </h3>
              <span className="text-[10px] font-mono text-[var(--cyan)] uppercase font-semibold">
                {biomarkerConfigs[selectedMarker].title}
              </span>
            </div>

            {/* SVG graph container */}
            <div className="h-44 bg-[#050B18]/30 border border-[#1E3A5F]/40 p-2 rounded-xl flex items-center justify-center">
              {renderTrendChart()}
            </div>
            
            <p className="text-[10px] text-[var(--text-muted)] text-center mt-2.5 italic">
              Hover over plot markers to verify logged concentration values.
            </p>
          </div>

          {/* Manual Biomarker Entry Panel */}
          <div className="glass-card p-5 border border-[#1E3A5F]/50">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-4 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-[var(--cyan)]" />
              <span>Log Manual Biomarker Parameter</span>
            </h3>

            <form onSubmit={handleManualSubmit} className="space-y-4">
              
              {/* Parameter Select & Value Input */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[9px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Biomarker
                  </label>
                  <select
                    value={entryMarker}
                    onChange={(e) => setEntryMarker(e.target.value as BiomarkerName)}
                    className="input-field cursor-pointer font-semibold text-xs"
                    style={{ backgroundPosition: 'right 8px center', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%238BA3C7'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`, backgroundSize: '12px', backgroundRepeat: 'no-repeat' }}>
                    {(Object.keys(biomarkerConfigs) as BiomarkerName[]).map((name) => (
                      <option key={name} value={name} className="bg-[#0D1626]">
                        {biomarkerConfigs[name].title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[9px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Concentration ({biomarkerConfigs[entryMarker].unit})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={entryValue}
                    onChange={(e) => setEntryValue(e.target.value)}
                    placeholder={`e.g. ${entryMarker === 'vitamin_d' ? '32.5' : entryMarker === 'hba1c' ? '5.6' : '150'}`}
                    className="input-field font-semibold text-xs pl-3.5"
                  />
                </div>
              </div>

              {/* Real-time calculated status preview feedback */}
              {realtimeEval && (
                <div className={`p-3 rounded-xl border flex items-start gap-2.5 animate-scale-in text-[10px] leading-relaxed transition-all ${
                  realtimeEval.status === 'Normal' ? 'border-emerald-500/20 bg-emerald-500/5 text-emerald-300' :
                  realtimeEval.status === 'Borderline' ? 'border-orange-500/20 bg-orange-500/5 text-orange-300' :
                  'border-red-500/20 bg-red-500/5 text-red-300'
                }`}>
                  <Info className="w-4.5 h-4.5 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold uppercase tracking-wider block mb-0.5">
                      PREVIEW ASSESSMENT: {realtimeEval.status}
                    </span>
                    <span>{realtimeEval.feedback}</span>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={savingEntry || !entryValue}
                className="btn-primary w-full py-2.5 flex items-center justify-center gap-2 text-xs font-bold tracking-widest cursor-pointer active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(0,212,255,0.1)]">
                {savingEntry ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>SYNCHRONIZING READOUT...</span>
                  </>
                ) : entrySuccess ? (
                  <>
                    <CheckCircle className="w-4 h-4 text-[var(--success)]" />
                    <span>READOUT RECORDED SUCCESSFULLY</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-[var(--cyan)]" />
                    <span>RECORD METRIC READOUT</span>
                  </>
                )}
              </button>

            </form>
          </div>

        </div>
      </div>

      {/* Upload Diagnostic Reports Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        
        {/* Upload Form Box */}
        <div className="glass-card p-6 border border-[#1E3A5F]/50 flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-4 flex items-center gap-1.5">
              <Upload className="w-4.5 h-4.5 text-[var(--cyan)]" />
              <span>Archive Clinical Diagnostic Document</span>
            </h3>

            {uploadSuccess ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-500/15 text-[var(--success)] flex items-center justify-center mx-auto shadow-[0_0_15px_rgba(0,229,160,0.3)] animate-bounce">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h4 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">Document Synchronized Successfully!</h4>
                <p className="text-[10px] text-[var(--text-muted)] font-mono">
                  ARCHIVED SECURELY ON PRAAN SYSTEMS
                </p>
              </div>
            ) : (
              <form onSubmit={handleReportUpload} className="space-y-4">
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  Upload laboratory panels (PDF, PNG, JPG files up to 10MB) to maintain an absolute health timeline. Diagnostic metrics are logged securely using RLS.
                </p>

                <div className="border border-dashed border-[#1E3A5F] bg-[#0A1224]/50 p-6 rounded-2xl text-center cursor-pointer hover:border-[var(--cyan)]/40 transition-colors relative group">
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) setReportFile(file.name)
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <FileText className="w-8 h-8 text-[var(--text-muted)] mx-auto mb-2 group-hover:text-[var(--cyan)] transition-colors" />
                  <span className="block text-xs font-bold text-[var(--text-primary)] group-hover:text-[var(--cyan)] transition-colors">
                    {reportFile ? reportFile : 'Drag & Drop PDF or Click to Select'}
                  </span>
                  <span className="block text-[10px] text-[var(--text-muted)] mt-1">
                    PDF, PNG, JPG files up to 10MB
                  </span>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={uploadingReport || !reportFile}
                    className="btn-primary py-2.5 px-5 text-xs font-bold flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed">
                    {uploadingReport ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>UPLOADING DOCUMENT...</span>
                      </>
                    ) : (
                      <>
                        <span>UPLOAD REPORT</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Archive List Box */}
        <div className="glass-card p-6 border border-[#1E3A5F]/50">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-4 flex items-center gap-1.5">
            <FileText className="w-4.5 h-4.5 text-[var(--cyan)]" />
            <span>Diagnostic Archive Catalog ({reports.length})</span>
          </h3>

          <div className="space-y-3.5 max-h-[220px] overflow-y-auto pr-1">
            {reports.map((rep) => (
              <div
                key={rep.id}
                className="flex items-center justify-between p-3 rounded-xl border border-[#1E3A5F]/40 bg-[#0A1224]/30 hover:bg-[#0D1626]/30 transition-all duration-300">
                <div className="flex gap-3">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-cyan-500/10 text-[var(--cyan)]">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[var(--text-primary)]">{rep.name}</p>
                    <p className="text-[9px] text-[var(--text-muted)] font-mono mt-0.5">
                      Archived: {rep.date} • {rep.size}
                    </p>
                  </div>
                </div>
                
                <button
                  onClick={() => deleteReport(rep.id)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#0D1626] border border-[#1E3A5F]/40 text-[var(--text-muted)] hover:text-red-400 hover:border-red-500/30 transition-all cursor-pointer active:scale-90">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  )
}
