'use client'

import { useState, useEffect } from 'react'
import { Download, FileText, Search, Plus, X, Loader2, Database, Calendar } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/hooks/useUser'

interface MedicalRecord {
  id: string
  title: string
  doctor: string
  date: string
  type: string
  description: string
  file_url: string
}

const TYPE_BADGES: Record<string, string> = {
  'Examination': 'badge badge-cyan',
  'Lab Report': 'badge badge-purple',
  'Imaging': 'badge badge-warning',
  'Consultation': 'badge badge-success',
  'Prescription': 'badge badge-danger',
  'Other': 'badge bg-bg-surface-2 border border-border text-text-secondary',
}

export default function MedicalRecordsPage() {
  const supabase = createClient()
  const { user } = useUser()

  const [records, setRecords] = useState<MedicalRecord[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing'>('synced')

  // Modal States
  const [showAddModal, setShowAddModal] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newDoctor, setNewDoctor] = useState('')
  const [newDate, setNewDate] = useState('')
  const [newType, setNewType] = useState('Lab Report')
  const [newDescription, setNewDescription] = useState('')
  const [savingRecord, setSavingRecord] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  const fetchRecords = async () => {
    if (!user) return
    setSyncStatus('syncing')
    try {
      const { data, error } = await supabase
        .from('medical_records')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error

      const formatted: MedicalRecord[] = (data || []).map(r => {
        // We serialized type and doctor into description as: "type | doctor | description"
        // Let's parse it back, falling back to defaults if not matching that pattern
        let type = 'Other'
        let doctor = 'Unknown Doctor'
        let desc = r.description || ''

        if (r.description && r.description.includes(' | ')) {
          const parts = r.description.split(' | ')
          if (parts.length >= 2) {
            type = parts[0]
            doctor = parts[1]
            desc = parts.slice(2).join(' | ')
          }
        }

        return {
          id: r.id,
          title: r.title,
          doctor: doctor,
          date: r.created_at ? new Date(r.created_at).toISOString().split('T')[0] : 'Unknown Date',
          type: type,
          description: desc,
          file_url: r.file_url || ''
        }
      })

      setRecords(formatted)
    } catch (err) {
      console.error('Error fetching medical records:', err)
    } finally {
      setLoading(false)
      setSyncStatus('synced')
    }
  }

  useEffect(() => {
    if (user) {
      fetchRecords()
    }
  }, [user])

  const handleAddRecord = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle || !newDoctor || !newDate) return

    setSavingRecord(true)
    setSyncStatus('syncing')

    try {
      if (user) {
        // Serialize type, doctor and description into the single description text field
        const serializedDescription = `${newType} | ${newDoctor} | ${newDescription}`

        // Insert into database, and let created_at store the date if needed, or we can use custom date.
        // The table schema has: title, description, file_url, patient_id.
        const { error } = await supabase
          .from('medical_records')
          .insert({
            patient_id: user.id,
            title: newTitle,
            description: serializedDescription,
            file_url: '',
            created_at: new Date(newDate).toISOString() // Set custom date
          })

        if (error) throw error

        setSaveSuccess(true)
        await fetchRecords()

        setTimeout(() => {
          setShowAddModal(false)
          setSaveSuccess(false)
          setNewTitle('')
          setNewDoctor('')
          setNewDate('')
          setNewType('Lab Report')
          setNewDescription('')
        }, 1500)
      }
    } catch (err) {
      console.error('Error saving medical record:', err)
    } finally {
      setSavingRecord(false)
      setSyncStatus('synced')
    }
  }

  const filteredRecords = records.filter(r => 
    r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.doctor.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.type.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-8 animate-fade-in pb-12 max-w-5xl mx-auto px-4 sm:px-6">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-text-primary">
            Medical Records
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            Your complete medical history and clinic reports, securely stored.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {syncStatus === 'syncing' ? (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-bg-surface-2 text-xs font-semibold text-text-muted uppercase animate-pulse">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Saving...</span>
            </div>
          ) : (
            <div className="badge badge-success">
              <Database className="w-3 h-3" />
              <span>Database Connected</span>
            </div>
          )}
          
          <button 
            onClick={() => setShowAddModal(true)}
            className="px-5 py-2.5 bg-gradient-to-r from-brand-cyan to-brand-purple hover:opacity-90 text-bg-base rounded-xl font-bold text-sm transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-brand-cyan/15">
            <Plus className="w-4 h-4 stroke-[3]" /> Add Record
          </button>
        </div>
      </div>

      {/* Search Input Card */}
      <div className="bg-bg-surface p-5 rounded-2xl border border-border shadow-sm">
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input 
            type="text"
            placeholder="Search records by title, doctor, or type..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field pl-10"
          />
        </div>
      </div>

      {/* Records List Container */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-brand-cyan" />
          <p className="text-sm text-text-secondary font-medium">Retrieving health records...</p>
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 bg-bg-surface rounded-2xl border border-border shadow-sm max-w-xl mx-auto text-center mt-6">
          <FileText className="w-12 h-12 text-border-bright mb-4" />
          <h3 className="text-lg font-bold text-text-primary">No medical records found</h3>
          <p className="text-sm text-text-muted mt-1 mb-6">
            {searchQuery ? 'No records match your search criteria.' : 'Keep all your medical reports, doctor prescriptions, and lab test results in one place.'}
          </p>
          {!searchQuery && (
            <button
              onClick={() => setShowAddModal(true)}
              className="px-5 py-2.5 bg-gradient-to-r from-brand-cyan to-brand-purple hover:opacity-90 text-bg-base rounded-xl font-bold text-sm transition-all flex items-center gap-2 cursor-pointer shadow-lg shadow-brand-cyan/15">
              <Plus className="w-4 h-4 stroke-[3]" /> Add Your First Record
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredRecords.map((r) => (
            <div key={r.id} className="bg-bg-surface p-5 rounded-2xl border border-border shadow-sm hover:border-border-bright transition-all flex flex-col justify-between space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-bg-surface-2 border border-border shrink-0">
                  <FileText className="w-6 h-6 text-brand-cyan" />
                </div>
                <div className="space-y-1">
                  <span className={TYPE_BADGES[r.type] || TYPE_BADGES['Other']}>
                    {r.type}
                  </span>
                  <h3 className="font-bold text-text-primary text-base leading-snug">
                    {r.title}
                  </h3>
                  <p className="text-xs text-text-muted font-semibold">
                    Provider: {r.doctor}
                  </p>
                </div>
              </div>

              {r.description && (
                <p className="text-xs text-text-secondary bg-bg-surface-2 p-2.5 rounded-xl border border-border italic leading-relaxed">
                  {r.description}
                </p>
              )}

              <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-text-muted">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-text-muted" />
                  {r.date}
                </span>
                <span className="font-medium text-text-muted">
                  Secure Storage
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Record Modal Dialog */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-bg-surface rounded-3xl max-w-lg w-full border border-border-bright shadow-2xl p-6 relative animate-fade-in-up">
            
            <button 
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-bg-surface-2 border border-border flex items-center justify-center text-text-secondary hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-lg font-bold text-text-primary mb-1">
              Add New Medical Record
            </h3>
            <p className="text-xs text-text-muted mb-6">
              Enter the details of your medical record below to sync it with your profile.
            </p>

            {saveSuccess ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-success/20 border border-success/40 flex items-center justify-center mx-auto text-success animate-bounce">
                  <svg className="w-6 h-6 stroke-[3]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h4 className="font-bold text-text-primary text-sm uppercase tracking-wider">
                  Record Saved Successfully!
                </h4>
              </div>
            ) : (
              <form onSubmit={handleAddRecord} className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider">
                    Record Title
                  </label>
                  <input 
                    type="text"
                    required
                    placeholder="e.g. Annual Blood Panel"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="input-field"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider">
                      Doctor / Clinic
                    </label>
                    <input 
                      type="text"
                      required
                      placeholder="e.g. Dr. Sarah Mitchell"
                      value={newDoctor}
                      onChange={(e) => setNewDoctor(e.target.value)}
                      className="input-field"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider">
                      Record Date
                    </label>
                    <input 
                      type="date"
                      required
                      value={newDate}
                      onChange={(e) => setNewDate(e.target.value)}
                      className="input-field"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider">
                    Record Category
                  </label>
                  <select 
                    value={newType}
                    onChange={(e) => setNewType(e.target.value)}
                    className="input-field cursor-pointer">
                    <option value="Lab Report">Lab Report</option>
                    <option value="Prescription">Prescription</option>
                    <option value="Imaging">Imaging (X-ray, MRI, etc.)</option>
                    <option value="Consultation">Doctor Consultation</option>
                    <option value="Examination">Physical Examination</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider">
                    Notes / Description (Optional)
                  </label>
                  <textarea 
                    placeholder="e.g. Routine sugar test and lipid panel review"
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    rows={3}
                    className="input-field resize-none"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button 
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 py-3 bg-bg-surface-2 border border-border text-text-secondary hover:text-white hover:bg-bg-surface-3 font-semibold rounded-xl text-sm transition-all cursor-pointer">
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={savingRecord || !newTitle || !newDoctor || !newDate}
                    className="flex-1 py-3 bg-gradient-to-r from-brand-cyan to-brand-purple text-bg-base font-bold rounded-xl text-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                    {savingRecord && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>Save Record</span>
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
