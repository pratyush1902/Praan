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
import { useRouter } from 'next/navigation'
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

  // Selected biomarker for trend analysis chart
  const [selectedMarker, setSelectedMarker] = useState<BiomarkerName>('vitamin_d')

  // History tracking
  const [history, setHistory] = useState<Record<BiomarkerName, { id: string; value: number; date: string }[]>>({
    vitamin_d: [],
    vitamin_b12: [],
    hba1c: [],
    cholesterol: [],
    iron: [],
    thyroid: []
  })

  // Manual entry states
  const [entryMarker, setEntryMarker] = useState<BiomarkerName>('vitamin_d')
  const [entryValue, setEntryValue] = useState('')
  const [savingEntry, setSavingEntry] = useState(false)
  const [entrySuccess, setEntrySuccess] = useState(false)

  // Real-time evaluation feedback
  const [realtimeEval, setRealtimeEval] = useState<{ status: BiomarkerStatus; feedback: string } | null>(null)

  // Report uploader states
  const [reportFile, setReportFile] = useState<string | null>(null)
  const [uploadingReport, setUploadingReport] = useState(false)
  const [uploadSuccess, setUploadSuccess] = useState(false)
  const [reports, setReports] = useState<{ id: string; name: string; date: string; size: string }[]>([])

  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing'>('synced')

  // Fetch biomarkers and reports from Supabase
  const fetchData = async () => {
    if (!user) return
    setSyncStatus('syncing')
    try {
      const { data: entryData, error: entryError } = await supabase
        .from('biomarker_entries')
        .select('*')
        .order('recorded_at', { ascending: true })

      if (entryError) throw entryError

      const groupedHistory: Record<BiomarkerName, { id: string; value: number; date: string }[]> = {
        vitamin_d: [],
        vitamin_b12: [],
        hba1c: [],
        cholesterol: [],
        iron: [],
        thyroid: []
      }

      entryData?.forEach(entry => {
        const markerName = entry.marker_name as BiomarkerName
        if (groupedHistory[markerName]) {
          groupedHistory[markerName].push({
            id: entry.id,
            value: Number(entry.value),
            date: new Date(entry.recorded_at).toLocaleDateString('default', { month: 'short', day: 'numeric' })
          })
        }
      })
      setHistory(groupedHistory)

      const { data: reportsData, error: reportsError } = await supabase
        .from('biomarker_reports')
        .select('*')
        .order('uploaded_at', { ascending: false })

      if (reportsError) throw reportsError

      setReports((reportsData || []).map(r => ({
        id: r.id,
        name: r.file_name,
        date: new Date(r.uploaded_at).toLocaleDateString('default', { month: 'short', day: 'numeric', year: 'numeric' }),
        size: '1.5 MB'
      })))

    } catch (err) {
      console.error('Error fetching biomarkers:', err)
    } finally {
      setSyncStatus('synced')
    }
  }

  useEffect(() => {
    if (user) {
      fetchData()
    }
  }, [user])

  // Real-time status update as user types
  useEffect(() => {
    const parsedVal = parseFloat(entryValue)
    if (!isNaN(parsedVal)) {
      const evaluation = evaluateBiomarkerStatus(entryMarker, parsedVal)
      setRealtimeEval(evaluation)
    } else {
      setRealtimeEval(null)
    }
  }, [entryValue, entryMarker])

  // Derived current values
  const currentBiomarkers = Object.keys(history).reduce((acc, key) => {
    const marker = key as BiomarkerName
    const logs = history[marker]
    const latest = logs[logs.length - 1]
    
    if (latest) {
      const evaluation = evaluateBiomarkerStatus(marker, latest.value)
      acc[marker] = {
        value: latest.value,
        date: latest.date,
        status: evaluation.status,
        feedback: evaluation.feedback
      }
    } else {
      acc[marker] = {
        value: 0,
        date: 'No logs',
        status: 'Normal',
        feedback: 'No readings logged yet.'
      }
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

    try {
      const evaluation = evaluateBiomarkerStatus(entryMarker, parsedValue)

      if (user) {
        const { error } = await supabase
          .from('biomarker_entries')
          .insert({
            patient_id: user.id,
            marker_name: entryMarker,
            value: parsedValue,
            unit: biomarkerConfigs[entryMarker].unit,
            status: evaluation.status
          })

        if (error) throw error
        await fetchData()
      }

      setEntrySuccess(true)
      setEntryValue('')
      
      setTimeout(() => {
        setEntrySuccess(false)
      }, 2000)

    } catch (err) {
      console.error('Error saving biomarker:', err)
    } finally {
      setSavingEntry(false)
      setSyncStatus('synced')
    }
  }

  // Upload report
  const handleReportUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!reportFile) return

    setUploadingReport(true)
    setSyncStatus('syncing')

    try {
      if (user) {
        const { error } = await supabase
          .from('biomarker_reports')
          .insert({
            patient_id: user.id,
            file_name: reportFile,
            file_url: 'https://mluvvnoutzaebobrytbm.supabase.co/storage/v1/object/public/biomarker-reports/' + reportFile
          })

        if (error) throw error
        await fetchData()
      }

      setUploadSuccess(true)
      
      setTimeout(() => {
        setUploadSuccess(false)
        setReportFile(null)
      }, 2000)

    } catch (err) {
      console.error('Error uploading report:', err)
    } finally {
      setUploadingReport(false)
      setSyncStatus('synced')
    }
  }

  // Delete report
  const deleteReport = async (id: string) => {
    setSyncStatus('syncing')
    try {
      const { error } = await supabase
        .from('biomarker_reports')
        .delete()
        .eq('id', id)

      if (error) throw error
      await fetchData()
    } catch (err) {
      console.error('Error deleting report:', err)
    } finally {
      setSyncStatus('synced')
    }
  }

  // Custom SVG Trend Line Renderer
  const renderTrendChart = () => {
    const logs = history[selectedMarker]
    const config = biomarkerConfigs[selectedMarker]
    
    if (logs.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-stone-500 py-12">
          <p className="text-sm">No readings logged yet.</p>
        </div>
      )
    }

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

    const activeStatus = currentBiomarkers[selectedMarker].status
    const chartStroke = 
      activeStatus === 'Normal' ? '#0EA5E9' :
      activeStatus === 'Borderline' ? '#FFB347' : '#FF4D6D'

    const chartFillGlow = 
      activeStatus === 'Normal' ? 'url(#cyanGlowGrad)' :
      activeStatus === 'Borderline' ? 'url(#yellowGlowGrad)' : 'url(#redGlowGrad)'

    return (
      <svg className="w-full h-full" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="cyanGlowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.0" />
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

        {[0, 0.5, 1].map((r, i) => {
          const y = padding + r * (height - padding * 2)
          return (
            <line
              key={i}
              x1={padding}
              y1={y}
              x2={width - padding}
              y2={y}
              stroke="var(--border)"
              strokeWidth="1"
              strokeDasharray="4 4"
              className="opacity-70"
            />
          )
        })}

        {logs.length > 1 && (
          <path d={fillD} fill={chartFillGlow} className="animate-fade-in" />
        )}

        <path
          d={pathD}
          fill="none"
          stroke={chartStroke}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {logs.map((log, idx) => {
          const x = getX(idx)
          const y = getY(log.value)
          return (
            <g key={log.id} className="group/dot cursor-pointer">
              <circle
                cx={x}
                cy={y}
                r="4.5"
                fill="var(--bg-surface)"
                stroke={chartStroke}
                strokeWidth="2.5"
              />
              <text
                x={x}
                y={y - 12}
                fill="var(--text-primary)"
                fontSize="10"
                fontWeight="bold"
                textAnchor="middle"
                className="opacity-0 group-hover/dot:opacity-100 transition-opacity">
                {log.value} {config.unit}
              </text>
              <text
                x={x}
                y={height - 10}
                fill="var(--text-secondary)"
                fontSize="10"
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

  const getStatusColor = (status: BiomarkerStatus) => {
    switch (status) {
      case 'Normal': return 'text-emerald-400 bg-emerald-950/20 border-emerald-900/30'
      case 'Borderline': return 'text-amber-400 bg-amber-950/20 border-amber-900/30'
      case 'Abnormal': return 'text-rose-400 bg-rose-950/20 border-rose-900/30'
    }
  }

  return (
    <div className="space-y-8 animate-fade-in pb-12 max-w-7xl mx-auto px-4 sm:px-6">
      
      {/* Title & Sync Indicators */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Biomarkers & Lab Results
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            Track your blood test results and lab reports in one place.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {syncStatus === 'syncing' ? (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-bg-surface-2 text-xs font-semibold text-text-muted uppercase animate-pulse">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Saving changes...</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-950/50 bg-emerald-950/20 text-xs font-semibold text-emerald-400 uppercase">
              <Database className="w-3.5 h-3.5 text-emerald-400" />
              <span>Database Connected</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: 6 Biomarker Cards Grid */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary">
              Biomarkers
            </h3>
            <span className="text-xs text-text-muted italic">
              Select a card to view its trend chart.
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
                  className={`w-full text-left p-5 rounded-2xl border transition-all duration-305 cursor-pointer flex flex-col justify-between h-[180px] group relative ${
                    active
                      ? 'bg-brand-cyan/10 border-brand-cyan shadow-[0_0_15px_rgba(0,212,255,0.1)]'
                      : 'bg-bg-surface border-border text-text-secondary hover:bg-bg-surface-2'
                  }`}>
                  
                  {active && (
                    <div className="absolute top-4 left-0 w-[3px] h-10 bg-brand-cyan rounded-r" />
                  )}

                  {/* Card Top Title & Status */}
                  <div className="flex justify-between items-start w-full gap-2">
                    <div>
                      <p className={`text-sm font-bold transition-colors ${active ? 'text-brand-cyan' : 'text-white'}`}>
                        {config.title}
                      </p>
                      <p className="text-xs text-text-muted mt-0.5 font-medium">
                        Normal Range: {config.normalRangeText}
                      </p>
                    </div>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 tracking-wide uppercase ${getStatusColor(marker.status)}`}>
                      {marker.status}
                    </span>
                  </div>

                  {/* Card Body Value */}
                  <div className="my-2">
                    <p className="text-3xl font-black text-white font-mono tracking-tight flex items-baseline gap-1">
                      {marker.value > 0 ? marker.value : '—'}
                      <span className="text-xs font-normal text-text-secondary">{config.unit}</span>
                    </p>
                    <p className="text-xs text-text-secondary leading-relaxed mt-1 line-clamp-2">
                      {marker.feedback}
                    </p>
                  </div>

                  {/* Card Footer Last Updated */}
                  <div className="flex justify-between items-center w-full text-xs text-text-muted border-t border-border pt-2.5">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> Updated: {marker.date}
                    </span>
                    <span className={`text-xs font-bold ${active ? 'text-brand-cyan' : 'text-transparent group-hover:text-text-secondary'} flex items-center gap-0.5`}>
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
          <div className="bg-bg-surface p-5 rounded-2xl border border-border shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-text-secondary" />
                <span>Measurement History</span>
              </h3>
              <span className="text-xs font-bold text-brand-cyan uppercase">
                {biomarkerConfigs[selectedMarker].title}
              </span>
            </div>

            <div className="h-44 bg-bg-surface-2 border border-border p-4 rounded-xl flex items-center justify-center">
              {renderTrendChart()}
            </div>
            
            <p className="text-xs text-text-muted text-center mt-2.5 italic">
              Move your mouse over the points to see individual readings.
            </p>
          </div>

          {/* Manual Biomarker Entry Panel */}
          <div className="bg-bg-surface p-5 rounded-2xl border border-border shadow-sm">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-4 flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-text-secondary" />
              <span>Add Lab Reading</span>
            </h3>

            <form onSubmit={handleManualSubmit} className="space-y-4">
              
              {/* Parameter Select & Value Input */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary">
                    Select Test
                  </label>
                  <select
                    value={entryMarker}
                    onChange={(e) => setEntryMarker(e.target.value as BiomarkerName)}
                    className="input-field cursor-pointer font-semibold text-xs w-full bg-bg-surface-2 border border-border p-2 rounded-lg text-text-primary">
                    {(Object.keys(biomarkerConfigs) as BiomarkerName[]).map((name) => (
                      <option key={name} value={name}>
                        {biomarkerConfigs[name].title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary">
                    Value ({biomarkerConfigs[entryMarker].unit})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={entryValue}
                    onChange={(e) => setEntryValue(e.target.value)}
                    placeholder={`e.g. ${entryMarker === 'vitamin_d' ? '32.5' : entryMarker === 'hba1c' ? '5.6' : '150'}`}
                    className="input-field font-semibold text-xs pl-3.5 w-full bg-bg-surface-2 border border-border p-2 rounded-lg text-white"
                  />
                </div>
              </div>

              {/* Real-time assessment preview */}
              {realtimeEval && (
                <div className={`p-3 rounded-xl border flex items-start gap-2.5 text-xs leading-relaxed transition-all ${
                  realtimeEval.status === 'Normal' ? 'border-emerald-900/50 bg-emerald-950/20 text-emerald-400' :
                  realtimeEval.status === 'Borderline' ? 'border-warning/30 bg-warning-glow text-warning' :
                  'border-danger/30 bg-danger-glow text-danger'
                }`}>
                  <Info className="w-4.5 h-4.5 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold uppercase tracking-wider block mb-0.5">
                      Assessment: {realtimeEval.status === 'Normal' ? 'Normal Reading' : realtimeEval.status === 'Borderline' ? 'Borderline Reading' : 'Action Required'}
                    </span>
                    <span>{realtimeEval.feedback}</span>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={savingEntry || !entryValue}
                className="btn-primary w-full py-2.5 flex items-center justify-center gap-2 text-xs font-bold text-white rounded-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                {savingEntry ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>SAVING...</span>
                  </>
                ) : entrySuccess ? (
                  <>
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span>SAVED!</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-white" />
                    <span>SAVE READING</span>
                  </>
                )}
              </button>

            </form>
          </div>

        </div>
      </div>

      {/* Upload Diagnostic Reports Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-6">
        
        {/* Upload Form Box */}
        <div className="bg-bg-surface p-6 rounded-2xl border border-border shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-4 flex items-center gap-1.5">
              <Upload className="w-4.5 h-4.5 text-text-secondary" />
              <span>Upload Lab Report PDF</span>
            </h3>

            {uploadSuccess ? (
              <div className="py-10 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-950/20 text-emerald-450 flex items-center justify-center mx-auto border border-emerald-900/50 animate-bounce">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Report Saved!</h4>
              </div>
            ) : (
              <form onSubmit={handleReportUpload} className="space-y-4">
                <p className="text-xs text-text-secondary leading-relaxed">
                  You can upload PDF files of your reports to keep them saved in your medical profile.
                </p>

                <div className="border border-dashed border-border bg-bg-surface-2 p-6 rounded-2xl text-center cursor-pointer hover:border-brand-cyan transition-colors relative group">
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) setReportFile(file.name)
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <FileText className="w-8 h-8 text-text-muted mx-auto mb-2 group-hover:text-brand-cyan transition-colors" />
                  <span className="block text-xs font-bold text-white group-hover:text-brand-cyan transition-colors">
                    {reportFile ? reportFile : 'Drag & Drop PDF or Click to Select'}
                  </span>
                  <span className="block text-[11px] text-text-muted mt-1">
                    PDF, PNG, JPG files up to 10MB
                  </span>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={uploadingReport || !reportFile}
                    className="btn-primary py-2.5 px-5 text-xs font-bold text-white rounded-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                    {uploadingReport ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>UPLOADING...</span>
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
        <div className="bg-bg-surface p-6 rounded-2xl border border-border shadow-sm">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-4 flex items-center gap-1.5">
            <FileText className="w-4.5 h-4.5 text-text-secondary" />
            <span>Saved Reports ({reports.length})</span>
          </h3>

          <div className="space-y-3.5 max-h-[220px] overflow-y-auto pr-1">
            {reports.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-text-muted py-12">
                <p className="text-sm">No reports uploaded yet.</p>
              </div>
            ) : (
              reports.map((rep) => (
                <div
                  key={rep.id}
                  className="flex items-center justify-between p-3 rounded-xl border border-border bg-bg-surface-2 hover:bg-bg-surface-3 transition-all duration-300">
                  <div className="flex gap-3">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">{rep.name}</p>
                      <p className="text-[10px] text-text-secondary font-semibold mt-0.5">
                        Uploaded: {rep.date} • {rep.size}
                      </p>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => deleteReport(rep.id)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center bg-bg-surface-3 border border-border text-text-muted hover:text-danger hover:border-danger/50 transition-all cursor-pointer active:scale-90">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  )
}
