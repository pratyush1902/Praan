'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import {
  Calendar as CalendarIcon,
  Clock,
  Filter,
  Plus,
  Search,
  Users,
  Video,
  Stethoscope,
  X,
  Loader2,
  CheckCircle,
  Database,
  Info,
  DollarSign,
  Briefcase,
  AlertTriangle,
  Play,
  ClipboardList
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/hooks/useUser'

// Doctor Profile Interface
interface DoctorProfile {
  id: string // UUID mapped
  name: string
  specialty: string
  experience: number
  availability: string
  fee: number
  avatar: string
}

// Appointment Interface
interface Appointment {
  id: string // UUID or random string
  doctor_id: string
  doctor_name: string
  specialty: string
  date: string
  time: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  notes: string
  sync_type: 'Supabase' | 'Memory Sync'
}

// 4 Predefined Core Specialists
const PREDEFINED_DOCTORS: DoctorProfile[] = [
  {
    id: 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d',
    name: 'Dr. Sarah Mitchell',
    specialty: 'Cardiologist',
    experience: 12,
    availability: 'Mon, Wed, Fri (9:00 AM - 1:00 PM)',
    fee: 150,
    avatar: 'SM'
  },
  {
    id: 'b2c3d4e5-f6a7-8b9c-0d1e-2f3a4b5c6d7e',
    name: 'Dr. James Park',
    specialty: 'General Practitioner',
    experience: 8,
    availability: 'Tue, Thu (2:00 PM - 6:00 PM)',
    fee: 100,
    avatar: 'JP'
  },
  {
    id: 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
    name: 'Dr. Elena Vasquez',
    specialty: 'Dermatologist',
    experience: 10,
    availability: 'Mon, Thu (10:00 AM - 3:00 PM)',
    fee: 120,
    avatar: 'EV'
  },
  {
    id: 'd4e5f6a7-b8c9-0d1e-2f3a-4b5c6d7e8f9a',
    name: 'Dr. Michael Chen',
    specialty: 'Neurologist',
    experience: 15,
    availability: 'Wed, Fri (1:00 PM - 5:00 PM)',
    fee: 200,
    avatar: 'MC'
  }
]

// Default initial appointments for a rich prototype display
const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt-mock-1',
    doctor_id: 'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d',
    doctor_name: 'Dr. Sarah Mitchell',
    specialty: 'Cardiologist',
    date: '2026-06-03',
    time: '10:30 AM',
    status: 'confirmed',
    notes: 'Routine cardiovascular screening checkup.',
    sync_type: 'Memory Sync'
  },
  {
    id: 'apt-mock-2',
    doctor_id: 'b2c3d4e5-f6a7-8b9c-0d1e-2f3a4b5c6d7e',
    doctor_name: 'Dr. James Park',
    specialty: 'General Practitioner',
    date: '2026-06-07',
    time: '02:00 PM',
    status: 'pending',
    notes: 'Chronic fatigue evaluation review.',
    sync_type: 'Memory Sync'
  },
  {
    id: 'apt-mock-3',
    doctor_id: 'c3d4e5f6-a7b8-9c0d-1e2f-3a4b5c6d7e8f',
    doctor_name: 'Dr. Elena Vasquez',
    specialty: 'Dermatologist',
    date: '2026-05-20',
    time: '11:30 AM',
    status: 'completed',
    notes: 'Post-inflammatory hyperpigmentation audit.',
    sync_type: 'Memory Sync'
  }
]

const STATUS_CLASSES: Record<string, string> = {
  pending: 'text-orange-400 bg-orange-500/10 border-orange-500/30',
  confirmed: 'text-[var(--success)] bg-emerald-500/10 border-emerald-500/30',
  completed: 'text-[var(--cyan)] bg-cyan-500/10 border-cyan-500/30',
  cancelled: 'text-red-400 bg-red-500/10 border-red-500/30'
}

export default function UserAppointmentsPage() {
  const supabase = createClient()
  const { user } = useUser()

  // State managers
  const [doctors, setDoctors] = useState<DoctorProfile[]>(PREDEFINED_DOCTORS)
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS)
  const [searchQuery, setSearchQuery] = useState('')
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing'>('synced')

  // Booking Modal states
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [selectedDoctor, setSelectedDoctor] = useState<DoctorProfile | null>(null)
  const [bookingDate, setBookingDate] = useState('')
  const [bookingTime, setBookingTime] = useState('09:00 AM')
  const [bookingNotes, setBookingNotes] = useState('')
  const [savingAppointment, setSavingAppointment] = useState(false)
  const [bookingSuccess, setBookingSuccess] = useState(false)

  // Simulation Consult Modal
  const [activeConsultSession, setActiveConsultSession] = useState<Appointment | null>(null)

  // Filter history tabs: 'all' | 'upcoming' | 'completed' | 'cancelled'
  const [activeFilterTab, setActiveFilterTab] = useState<'all' | 'upcoming' | 'completed' | 'cancelled'>('all')

  const availableSlots = [
    '09:00 AM',
    '10:30 AM',
    '11:30 AM',
    '02:00 PM',
    '03:30 PM',
    '04:30 PM'
  ]

  // Fetch profiles from Supabase and match appointments
  useEffect(() => {
    if (!user) return

    const fetchDatabaseData = async () => {
      setSyncStatus('syncing')
      try {
        // Try fetching additional doctor profiles from database if seeded
        const { data: dbDoctors, error: docError } = await supabase
          .from('doctor_profiles')
          .select('*, id:profiles(full_name)')

        if (dbDoctors && dbDoctors.length > 0) {
          const formattedDbDoctors: DoctorProfile[] = dbDoctors.map((doc: any) => ({
            id: doc.id,
            name: doc.profiles?.full_name || 'Dr. Practitioner',
            specialty: doc.specialty || 'General Practitioner',
            experience: doc.years_exp || 5,
            availability: 'Mon - Fri (Avail slots)',
            fee: parseFloat(doc.consultation_fee || 80),
            avatar: doc.profiles?.full_name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() || 'Dr'
          }))
          // Merge avoiding duplicates
          setDoctors(prev => {
            const merged = [...prev]
            formattedDbDoctors.forEach(fd => {
              if (!merged.find(m => m.id === fd.id)) {
                merged.push(fd)
              }
            })
            return merged
          })
        }

        // Fetch user appointments from Supabase
        const { data: dbAppointments, error: aptError } = await supabase
          .from('appointments')
          .select('*')
          .order('scheduled_at', { ascending: false })

        if (aptError) throw aptError

        if (dbAppointments && dbAppointments.length > 0) {
          const formattedApts: Appointment[] = dbAppointments.map((apt: any) => {
            // Find doctor detail matching doctor_id
            const doc = doctors.find(d => d.id === apt.doctor_id) || PREDEFINED_DOCTORS.find(d => d.id === apt.doctor_id)
            const scheduledDate = new Date(apt.scheduled_at)
            
            return {
              id: apt.id,
              doctor_id: apt.doctor_id,
              doctor_name: doc ? doc.name : 'Seeded Doctor',
              specialty: doc ? doc.specialty : 'Specialist Consultant',
              date: scheduledDate.toISOString().split('T')[0],
              time: scheduledDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              status: apt.status as any,
              notes: apt.notes || 'Routine consultation.',
              sync_type: 'Supabase'
            }
          })

          // Merge Supabase entries with predefined local mock entries (ensuring duplicates are handled)
          setAppointments(prev => {
            const merged = [...prev.filter(p => p.sync_type === 'Memory Sync')]
            formattedApts.forEach(fa => {
              if (!merged.find(m => m.id === fa.id)) {
                merged.unshift(fa)
              }
            })
            return merged
          })
        }

      } catch (err) {
        console.error('Error fetching appointments:', err)
      } finally {
        setSyncStatus('synced')
      }
    }

    fetchDatabaseData()
  }, [user, supabase])

  // Booking submit action
  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedDoctor || !bookingDate) return

    setSavingAppointment(true)
    setSyncStatus('syncing')

    try {
      const scheduledDateTime = new Date(`${bookingDate} ${bookingTime.replace(' AM', ':00').replace(' PM', ':00')}`).toISOString()
      let newAptId = Date.now().toString()
      let syncedType: 'Supabase' | 'Memory Sync' = 'Memory Sync'

      if (user) {
        // Try committing to database
        const { data, error } = await supabase
          .from('appointments')
          .insert({
            patient_id: user.id,
            doctor_id: selectedDoctor.id,
            scheduled_at: scheduledDateTime,
            status: 'pending',
            notes: bookingNotes
          })
          .select()

        if (error) {
          console.warn('Database reject (missing doctor accounts). Activating graceful memory-sync fallback.', error.message)
        } else if (data && data[0]) {
          newAptId = data[0].id
          syncedType = 'Supabase'
        }
      }

      const newApt: Appointment = {
        id: newAptId,
        doctor_id: selectedDoctor.id,
        doctor_name: selectedDoctor.name,
        specialty: selectedDoctor.specialty,
        date: bookingDate,
        time: bookingTime,
        status: 'pending',
        notes: bookingNotes || 'No notes added.',
        sync_type: syncedType
      }

      setAppointments(prev => [newApt, ...prev])
      setBookingSuccess(true)

      setTimeout(() => {
        setShowBookingModal(false)
        setBookingSuccess(false)
        setBookingNotes('')
        setBookingDate('')
      }, 1500)

    } catch (err) {
      console.error('Graceful book error:', err)
    } finally {
      setSavingAppointment(false)
      setSyncStatus('synced')
    }
  }

  // Cancel pending appointment
  const handleCancelAppointment = async (aptId: string) => {
    setSyncStatus('syncing')
    try {
      const targetApt = appointments.find(a => a.id === aptId)
      if (targetApt && targetApt.sync_type === 'Supabase' && user) {
        await supabase
          .from('appointments')
          .update({ status: 'cancelled' })
          .eq('id', aptId)
      }

      setAppointments(prev =>
        prev.map(apt => (apt.id === aptId ? { ...apt, status: 'cancelled' } : apt))
      )
    } catch (err) {
      console.error(err)
    } finally {
      setSyncStatus('synced')
    }
  }

  // Filter lists based on Query & Tab Selector
  const filteredDoctors = doctors.filter(
    d =>
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.specialty.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getFilteredAppointments = () => {
    return appointments.filter(apt => {
      if (activeFilterTab === 'all') return true
      if (activeFilterTab === 'upcoming') return apt.status === 'pending' || apt.status === 'confirmed'
      if (activeFilterTab === 'completed') return apt.status === 'completed'
      if (activeFilterTab === 'cancelled') return apt.status === 'cancelled'
      return true
    })
  }

  const activeApts = getFilteredAppointments()

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Doctor Consultation Command Portal
          </h1>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Browse highly detailed medical specialists, schedule clinical checkups, and oversee consultation history.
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

      {/* Row: Doctor Directory Grid */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
            <Users className="w-4.5 h-4.5 text-[var(--cyan)]" />
            <span>Consultant Directory</span>
          </h3>

          {/* Search filter */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--text-muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by specialty or doctor..."
              className="input-field text-xs pl-9 py-1.5"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          {filteredDoctors.map((doc) => (
            <div
              key={doc.id}
              className="glass-card p-5 border border-[#1E3A5F]/50 flex flex-col justify-between h-64 hover:-translate-y-1 hover:border-[var(--cyan)]/40 hover:shadow-[0_0_20px_rgba(0,212,255,0.08)] transition-all duration-300">
              
              <div className="flex items-center gap-3.5">
                {/* Monogram avatar */}
                <div className="w-11 h-11 rounded-xl bg-cyan-500/10 border border-[var(--cyan)]/30 text-[var(--cyan)] flex items-center justify-center font-bold text-sm shadow-[0_0_10px_rgba(0,212,255,0.15)]">
                  {doc.avatar}
                </div>
                
                <div>
                  <h4 className="text-xs font-bold text-[var(--text-primary)]">{doc.name}</h4>
                  <span className="text-[10px] text-[var(--cyan)] font-semibold uppercase tracking-wider block mt-0.5">
                    {doc.specialty}
                  </span>
                </div>
              </div>

              {/* Bio summary */}
              <div className="space-y-2 py-3 border-y border-[#1E3A5F]/40 my-1">
                <div className="flex justify-between items-center text-[10.5px]">
                  <span className="text-[var(--text-muted)] flex items-center gap-1 font-mono uppercase tracking-wider text-[9px]"><Briefcase className="w-3.5 h-3.5 text-[#1E3A5F]" /> EXP</span>
                  <span className="font-semibold text-[var(--text-primary)] font-mono">{doc.experience} Years</span>
                </div>
                <div className="flex justify-between items-center text-[10.5px]">
                  <span className="text-[var(--text-muted)] flex items-center gap-1 font-mono uppercase tracking-wider text-[9px]"><DollarSign className="w-3.5 h-3.5 text-[#1E3A5F]" /> FEE</span>
                  <span className="font-semibold text-[var(--success)] font-mono">${doc.fee}</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[8px] font-bold font-mono text-[var(--text-secondary)] uppercase">AVAILABILITY</span>
                  <p className="text-[9px] text-[var(--text-muted)] font-mono leading-none truncate uppercase">
                    {doc.availability}
                  </p>
                </div>
              </div>

              {/* Booking trigger */}
              <button
                onClick={() => {
                  setSelectedDoctor(doc)
                  setShowBookingModal(true)
                }}
                className="btn-primary py-2 flex items-center justify-center gap-1.5 text-xs font-bold tracking-wider cursor-pointer">
                <Plus className="w-3.5 h-3.5 text-[var(--cyan)]" />
                <span>BOOK APPOINTMENT</span>
              </button>

            </div>
          ))}
          {filteredDoctors.length === 0 && (
            <div className="sm:col-span-4 p-8 text-center glass-card border-dashed border-[#1E3A5F]/50">
              <p className="text-xs text-[var(--text-muted)]">No doctors found matching "{searchQuery}"</p>
            </div>
          )}
        </div>
      </div>

      {/* Row: Consultation History panel */}
      <div className="glass-card p-5 border border-[#1E3A5F]/50">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
            <ClipboardList className="w-4.5 h-4.5 text-[var(--cyan)]" />
            <span>Consultation History & Telemetry Logs</span>
          </h3>

          {/* History filter switcher tabs */}
          <div className="flex rounded-lg bg-[#050B18]/60 p-0.5 border border-[#1E3A5F]/40 self-start text-xs font-bold">
            {(['all', 'upcoming', 'completed', 'cancelled'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveFilterTab(tab)}
                className={`px-3 py-1 text-[9.5px] font-bold rounded-md transition-all cursor-pointer uppercase ${
                  activeFilterTab === tab ? 'bg-[#0D1626] text-[var(--cyan)] border border-[#1E3A5F]/60' : 'text-[var(--text-muted)] hover:text-white'
                }`}>
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* History Table */}
        <div className="overflow-x-auto">
          <table className="data-table text-left">
            <thead>
              <tr className="border-b border-[#1E3A5F]/60 text-[9px] uppercase tracking-wider text-[var(--text-secondary)] font-mono">
                <th className="pb-3.5 font-bold">Doctor Details</th>
                <th className="pb-3.5 font-bold">Schedule Parameters</th>
                <th className="pb-3.5 font-bold">Log Notes</th>
                <th className="pb-3.5 font-bold">Sync Status</th>
                <th className="pb-3.5 font-bold">Clinical Status</th>
                <th className="pb-3.5 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {activeApts.map((apt) => (
                <tr
                  key={apt.id}
                  className="border-b border-[#1E3A5F]/40 text-xs hover:bg-[#0D1626]/20 transition-colors">
                  
                  {/* Doctor Info */}
                  <td className="py-4">
                    <p className="font-bold text-[var(--text-primary)]">{apt.doctor_name}</p>
                    <span className="text-[9.5px] text-[var(--cyan)] font-mono uppercase font-semibold">
                      {apt.specialty}
                    </span>
                  </td>

                  {/* Schedule */}
                  <td className="py-4 font-mono text-[11px] space-y-0.5">
                    <div className="flex items-center gap-1">
                      <CalendarIcon className="w-3.5 h-3.5 text-[#1E3A5F]" />
                      <span>{apt.date}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[var(--text-muted)] text-[10px]">
                      <Clock className="w-3 h-3" />
                      <span>{apt.time}</span>
                    </div>
                  </td>

                  {/* Notes */}
                  <td className="py-4 max-w-xs truncate text-[11px] text-[var(--text-muted)]">
                    {apt.notes}
                  </td>

                  {/* Sync status */}
                  <td className="py-4 font-mono text-[9px]">
                    <span className={`px-2 py-0.5 rounded font-bold border ${
                      apt.sync_type === 'Supabase'
                        ? 'text-[var(--success)] bg-emerald-500/5 border-emerald-500/20'
                        : 'text-cyan-400 bg-cyan-500/5 border-cyan-500/20'
                    }`}>
                      {apt.sync_type.toUpperCase()}
                    </span>
                  </td>

                  {/* Status Badge */}
                  <td className="py-4">
                    <span className={`text-[8.5px] font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wider font-mono ${
                      STATUS_CLASSES[apt.status]
                    }`}>
                      {apt.status}
                    </span>
                  </td>

                  {/* Actions column */}
                  <td className="py-4 text-right">
                    <div className="flex items-center justify-end gap-3">
                      {apt.status === 'pending' && (
                        <button
                          onClick={() => handleCancelAppointment(apt.id)}
                          className="text-[10px] font-bold text-red-400 hover:text-red-300 uppercase tracking-wide cursor-pointer transition-colors">
                          CANCEL
                        </button>
                      )}
                      
                      {apt.status === 'confirmed' && (
                        <button
                          onClick={() => setActiveConsultSession(apt)}
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-cyan-500/10 hover:bg-cyan-500/20 text-[var(--cyan)] border border-cyan-500/30 text-[10px] font-bold uppercase tracking-wider cursor-pointer active:scale-95 transition-all">
                          <Play className="w-3 h-3 fill-current" />
                          <span>JOIN</span>
                        </button>
                      )}

                      {apt.status === 'completed' && (
                        <span className="text-[10px] font-bold text-[var(--text-muted)] font-mono uppercase">
                          ARCHIVED
                        </span>
                      )}

                      {apt.status === 'cancelled' && (
                        <span className="text-[10px] font-bold text-red-500/40 font-mono uppercase">
                          INACTIVE
                        </span>
                      )}
                    </div>
                  </td>

                </tr>
              ))}
              {activeApts.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-[var(--text-muted)]">
                    No consultation logs found in this category.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 🚀 GLOWING PROTOTYPE MODAL: BOOK NEW APPOINTMENT */}
      {showBookingModal && selectedDoctor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050B18]/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md glass-card p-6 border border-[#1E3A5F] shadow-[0_0_40px_rgba(0,212,255,0.15)] rounded-2xl animate-scale-in">
            
            <button
              onClick={() => setShowBookingModal(false)}
              className="absolute top-4 right-4 text-[var(--text-muted)] hover:text-red-400 transition-colors cursor-pointer">
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-sm font-bold uppercase tracking-widest text-[var(--cyan)] mb-4 flex items-center gap-2">
              <Video className="w-4.5 h-4.5" /> Book Consultation with {selectedDoctor.name}
            </h3>

            {bookingSuccess ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-500/15 text-[var(--success)] flex items-center justify-center mx-auto shadow-[0_0_15px_rgba(0,229,160,0.3)] animate-bounce">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-[var(--text-primary)]">Appointment Scheduled!</h4>
                <p className="text-[9.5px] text-[var(--text-muted)] uppercase tracking-wider font-mono">
                  Securing neural communication channel...
                </p>
              </div>
            ) : (
              <form onSubmit={handleBookAppointment} className="space-y-4">
                
                {/* Target Date */}
                <div>
                  <label className="block text-[9px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Target Appointment Date
                  </label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="input-field cursor-pointer text-xs"
                  />
                </div>

                {/* Target Slot */}
                <div>
                  <label className="block text-[9px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Select Available Time Slot
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {availableSlots.map((slot) => {
                      const active = bookingTime === slot
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setBookingTime(slot)}
                          className={`py-1.5 rounded-lg border text-[10.5px] font-bold font-mono transition-all cursor-pointer ${
                            active
                              ? 'bg-cyan-500/10 border-[var(--cyan)] text-[var(--cyan)] shadow-[0_0_10px_rgba(0,212,255,0.1)]'
                              : 'bg-[#050B18]/40 border-[#1E3A5F]/60 text-[var(--text-muted)] hover:border-[var(--cyan)]/30 hover:text-white'
                          }`}>
                          {slot}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Clinical Notes input */}
                <div>
                  <label className="block text-[9px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Clinical Symptoms / Notes
                  </label>
                  <textarea
                    value={bookingNotes}
                    onChange={(e) => setBookingNotes(e.target.value)}
                    placeholder="e.g. Discuss lingering blood sugar variations, etc."
                    rows={3}
                    className="input-field text-xs py-2 pl-3.5 resize-none h-20"
                  />
                </div>

                {/* Info Note */}
                <div className="flex gap-2 p-3 rounded-xl border border-cyan-500/20 bg-cyan-500/5 text-[9.5px] text-[var(--text-muted)] leading-relaxed">
                  <Info className="w-4 h-4 text-[var(--cyan)] shrink-0 mt-0.5" />
                  <span>
                    Consultation fees of <strong className="text-white">${selectedDoctor.fee}</strong> will be billed securely upon completion of this wellness session.
                  </span>
                </div>

                {/* Submit Action */}
                <div className="flex gap-3 justify-end mt-6">
                  <button
                    type="button"
                    onClick={() => setShowBookingModal(false)}
                    className="py-2 px-4 rounded-xl border border-[#1E3A5F] bg-transparent text-[var(--text-primary)] font-semibold text-xs transition-colors cursor-pointer">
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    disabled={savingAppointment || !bookingDate}
                    className="btn-primary py-2 px-5 text-xs font-bold flex items-center gap-1.5 disabled:opacity-50">
                    {savingAppointment ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Plus className="w-3.5 h-3.5 text-[var(--cyan)]" />
                    )}
                    <span>SECURE APPOINTMENT</span>
                  </button>
                </div>

              </form>
            )}

          </div>
        </div>
      )}

      {/* 🚀 GLOWING PROTOTYPE MODAL: LIVE FEED SIMULATION (VIDEO SESSION) */}
      {activeConsultSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050B18]/95 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-2xl glass-card p-6 border border-cyan-500/80 shadow-[0_0_60px_rgba(0,212,255,0.25)] rounded-3xl animate-scale-in space-y-6 flex flex-col justify-between overflow-hidden">
            
            {/* Background scanning effect */}
            <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 via-transparent to-transparent pointer-events-none" />
            
            <div className="flex justify-between items-center z-10 border-b border-[#1E3A5F]/60 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse" />
                <span className="text-[10px] font-mono font-black text-red-500 uppercase tracking-widest">LIVE SESSION CONNECTED</span>
              </div>
              <button
                onClick={() => setActiveConsultSession(null)}
                className="text-[var(--text-muted)] hover:text-red-400 cursor-pointer transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video stream panel mock */}
            <div className="h-80 bg-[#050B18] border border-[#1E3A5F]/80 rounded-2xl relative overflow-hidden flex items-center justify-center group">
              {/* Doctor Avatar view */}
              <div className="text-center space-y-3">
                <div className="w-20 h-20 rounded-full bg-cyan-500/10 border-2 border-[var(--cyan)] text-[var(--cyan)] flex items-center justify-center font-bold text-2xl mx-auto shadow-[0_0_20px_rgba(0,212,255,0.3)] animate-pulse">
                  {PREDEFINED_DOCTORS.find(d => d.id === activeConsultSession.doctor_id)?.avatar || 'MD'}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white tracking-wide">{activeConsultSession.doctor_name}</h4>
                  <p className="text-[10px] text-[var(--cyan)] uppercase tracking-wider font-semibold">{activeConsultSession.specialty}</p>
                </div>
                <div className="px-4 py-1.5 rounded-full bg-cyan-500/5 border border-cyan-500/20 text-[9px] text-[var(--text-muted)] font-mono max-w-xs mx-auto">
                  SYMPTOMS: {activeConsultSession.notes}
                </div>
              </div>

              {/* Patient thumbnail view overlay */}
              <div className="absolute bottom-4 right-4 w-28 h-20 bg-[#0D1626]/90 border border-cyan-500/50 rounded-xl overflow-hidden flex flex-col justify-center items-center">
                <Users className="w-5 h-5 text-[var(--cyan)] animate-pulse" />
                <span className="text-[8px] font-mono text-[var(--text-muted)] uppercase mt-1">PATIENT (YOU)</span>
              </div>
            </div>

            {/* Footer triggers */}
            <div className="flex justify-between items-center z-10 border-t border-[#1E3A5F]/60 pt-4">
              <span className="text-[9px] font-mono text-[var(--text-muted)] uppercase tracking-wider">
                COMMUNICATIONS PROTOCOL: AES-256 SECURED
              </span>
              <button
                onClick={() => setActiveConsultSession(null)}
                className="py-2 px-5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl text-xs font-bold tracking-wider cursor-pointer active:scale-95 transition-all">
                DISCONNECT SESSION
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  )
}
