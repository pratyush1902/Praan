'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import {
  Calendar as CalendarIcon,
  Clock,
  Plus,
  Search,
  Users,
  Video,
  X,
  Loader2,
  CheckCircle,
  Database,
  Info,
  Briefcase,
  Play,
  ClipboardList
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useUser } from '@/hooks/useUser'

// Doctor Profile Interface
interface DoctorProfile {
  id: string
  name: string
  specialty: string
  experience: number
  availability: string
  fee: number
  avatar: string
}

// Appointment Interface
interface Appointment {
  id: string
  doctor_id: string
  doctor_name: string
  specialty: string
  date: string
  time: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  notes: string
}

const STATUS_CLASSES: Record<string, string> = {
  pending: 'text-amber-400 bg-amber-950/20 border-amber-900/30',
  confirmed: 'text-sky-400 bg-sky-950/20 border-sky-900/30',
  completed: 'text-emerald-400 bg-emerald-950/20 border-emerald-900/30',
  cancelled: 'text-text-muted bg-bg-surface-2 border border-border'
}

export default function UserAppointmentsPage() {
  const supabase = createClient()
  const { user } = useUser()

  // State managers
  const [doctors, setDoctors] = useState<DoctorProfile[]>([])
  const [appointments, setAppointments] = useState<Appointment[]>([])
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

  // Filter tabs: 'all' | 'upcoming' | 'completed' | 'cancelled'
  const [activeFilterTab, setActiveFilterTab] = useState<'all' | 'upcoming' | 'completed' | 'cancelled'>('all')

  const availableSlots = [
    '09:00 AM',
    '10:30 AM',
    '11:30 AM',
    '02:00 PM',
    '03:30 PM',
    '04:30 PM'
  ]

  // Fetch doctors and appointments from Supabase
  const fetchDoctorsAndAppointments = async () => {
    if (!user) return
    setSyncStatus('syncing')
    try {
      // 1. Fetch doctor profiles
      const { data: dbDoctors, error: docError } = await supabase
        .from('doctor_profiles')
        .select(`
          id,
          specialty,
          years_exp,
          consultation_fee,
          profiles:id (
            full_name
          )
        `)

      if (docError) throw docError

      let doctorList: DoctorProfile[] = []
      if (dbDoctors && dbDoctors.length > 0) {
        doctorList = dbDoctors.map((doc: any) => ({
          id: doc.id,
          name: doc.profiles?.full_name || 'Dr. Practitioner',
          specialty: doc.specialty || 'General Practitioner',
          experience: doc.years_exp || 5,
          availability: 'Mon - Fri (9:00 AM - 5:00 PM)',
          fee: Number(doc.consultation_fee) || 80,
          avatar: doc.profiles?.full_name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() || 'DR'
        }))
      }
      setDoctors(doctorList)

      // 2. Fetch appointments
      const { data: dbAppointments, error: aptError } = await supabase
        .from('appointments')
        .select('*')
        .order('scheduled_at', { ascending: false })

      if (aptError) throw aptError

      const appointmentList: Appointment[] = (dbAppointments || []).map((apt: any) => {
        const doc = doctorList.find(d => d.id === apt.doctor_id)
        const dateObj = new Date(apt.scheduled_at)
        return {
          id: apt.id,
          doctor_id: apt.doctor_id,
          doctor_name: doc ? doc.name : 'Medical Consultant',
          specialty: doc ? doc.specialty : 'Specialist Consultant',
          date: dateObj.toLocaleDateString('default', { year: 'numeric', month: '2-digit', day: '2-digit' }),
          time: dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: apt.status as any,
          notes: apt.notes || 'Routine consultation.'
        }
      })
      setAppointments(appointmentList)

    } catch (err) {
      console.error('Error fetching database data:', err)
    } finally {
      setSyncStatus('synced')
    }
  }

  useEffect(() => {
    if (user) {
      fetchDoctorsAndAppointments()
    }
  }, [user])

  // Booking submit action
  const handleBookAppointment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedDoctor || !bookingDate || !user) return

    setSavingAppointment(true)
    setSyncStatus('syncing')

    try {
      const scheduledDateTime = new Date(`${bookingDate} ${bookingTime.replace(' AM', ':00').replace(' PM', ':00')}`).toISOString()

      const { error } = await supabase
        .from('appointments')
        .insert({
          patient_id: user.id,
          doctor_id: selectedDoctor.id,
          scheduled_at: scheduledDateTime,
          status: 'pending',
          notes: bookingNotes
        })

      if (error) throw error

      setBookingSuccess(true)
      await fetchDoctorsAndAppointments()

      setTimeout(() => {
        setShowBookingModal(false)
        setBookingSuccess(false)
        setBookingNotes('')
        setBookingDate('')
      }, 1500)

    } catch (err) {
      console.error('Error booking appointment:', err)
    } finally {
      setSavingAppointment(false)
      setSyncStatus('synced')
    }
  }

  // Cancel pending appointment
  const handleCancelAppointment = async (aptId: string) => {
    setSyncStatus('syncing')
    try {
      if (user) {
        const { error } = await supabase
          .from('appointments')
          .update({ status: 'cancelled' })
          .eq('id', aptId)

        if (error) throw error
        await fetchDoctorsAndAppointments()
      }
    } catch (err) {
      console.error('Error cancelling appointment:', err)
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

  const activeApts = appointments.filter(apt => {
    if (activeFilterTab === 'all') return true
    if (activeFilterTab === 'upcoming') return apt.status === 'pending' || apt.status === 'confirmed'
    if (activeFilterTab === 'completed') return apt.status === 'completed'
    if (activeFilterTab === 'cancelled') return apt.status === 'cancelled'
    return true
  })

  return (
    <div className="space-y-8 animate-fade-in pb-12 max-w-7xl mx-auto px-4 sm:px-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Book a Consultation
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            Find doctors, schedule visits, and view your appointment history.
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

      {/* Row: Doctor Directory Grid */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary flex items-center gap-1.5">
            <Users className="w-4.5 h-4.5 text-text-secondary" />
            <span>Available Doctors</span>
          </h3>

          {/* Search filter */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by specialty or doctor..."
              className="w-full bg-bg-surface-2 border border-border rounded-xl py-2 pl-9 pr-4 text-xs text-white focus:outline-none focus:border-brand-cyan transition-colors"
            />
          </div>
        </div>

        {filteredDoctors.length === 0 ? (
          <div className="p-12 text-center bg-bg-surface border border-border rounded-2xl text-text-secondary max-w-xl mx-auto shadow-sm">
            <Users className="w-12 h-12 text-text-muted mx-auto mb-3" />
            <h4 className="text-md font-bold text-white">No doctors available</h4>
            <p className="text-xs text-text-muted mt-1">There are no doctors registered in the network matching your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {filteredDoctors.map((doc) => (
              <div
                key={doc.id}
                className="bg-bg-surface p-5 border border-border rounded-2xl flex flex-col justify-between h-64 hover:border-brand-cyan/50 hover:shadow-[0_0_15px_rgba(0,212,255,0.1)] transition-all">
                
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-brand-cyan/10 border border-brand-cyan/20 text-brand-cyan flex items-center justify-center font-bold text-sm">
                    {doc.avatar}
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-bold text-white">{doc.name}</h4>
                    <span className="text-xs text-brand-cyan font-semibold uppercase tracking-wider block mt-0.5">
                      {doc.specialty}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 py-3 border-y border-border my-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-text-secondary font-medium">Experience</span>
                    <span className="font-bold text-white">{doc.experience} Years</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-text-secondary font-medium">Fee</span>
                    <span className="font-bold text-emerald-400">${doc.fee}</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold text-text-muted uppercase">Availability</span>
                    <p className="text-xs text-text-secondary leading-none truncate font-medium">
                      {doc.availability}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setSelectedDoctor(doc)
                    setShowBookingModal(true)
                  }}
                  className="w-full py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-lg text-xs font-bold tracking-wider cursor-pointer transition-all flex items-center justify-center gap-1 btn-primary">
                  <Plus className="w-3.5 h-3.5 text-white" />
                  <span>BOOK VISIT</span>
                </button>

              </div>
            ))}
          </div>
        )}
      </div>

      {/* Row: Consultation History panel */}
      <div className="bg-bg-surface p-5 border border-border rounded-2xl shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary flex items-center gap-1.5">
            <ClipboardList className="w-4.5 h-4.5 text-text-secondary" />
            <span>Appointment History</span>
          </h3>

          {/* History filter tabs */}
          <div className="flex rounded-lg bg-bg-surface-2 p-0.5 border border-border self-start text-xs font-semibold">
            {(['all', 'upcoming', 'completed', 'cancelled'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveFilterTab(tab)}
                className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer uppercase ${
                  activeFilterTab === tab ? 'bg-bg-surface-3 text-white shadow-sm border border-border' : 'text-text-secondary hover:text-white'
                }`}>
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* History Table */}
        <div className="overflow-x-auto border border-border rounded-xl">
          <table className="min-w-full divide-y divide-border text-left">
            <thead className="bg-bg-surface-2">
              <tr className="text-xs uppercase tracking-wider text-text-secondary font-semibold">
                <th className="px-6 py-3">Doctor</th>
                <th className="px-6 py-3">Date & Time</th>
                <th className="px-6 py-3">Notes</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-bg-surface">
              {activeApts.map((apt) => (
                <tr
                  key={apt.id}
                  className="text-xs hover:bg-bg-surface-2/50 transition-colors">
                  
                  {/* Doctor Info */}
                  <td className="px-6 py-4">
                    <p className="font-bold text-white">{apt.doctor_name}</p>
                    <span className="text-[10px] text-brand-cyan font-semibold uppercase">
                      {apt.specialty}
                    </span>
                  </td>

                  {/* Schedule */}
                  <td className="px-6 py-4 space-y-0.5 text-text-secondary font-medium">
                    <div className="flex items-center gap-1">
                      <CalendarIcon className="w-3.5 h-3.5 text-text-muted" />
                      <span>{apt.date}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-text-muted">
                      <Clock className="w-3 h-3 text-text-muted" />
                      <span>{apt.time}</span>
                    </div>
                  </td>

                  {/* Notes */}
                  <td className="px-6 py-4 max-w-xs truncate text-text-secondary font-medium">
                    {apt.notes}
                  </td>

                  {/* Status Badge */}
                  <td className="px-6 py-4">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${
                      STATUS_CLASSES[apt.status]
                    }`}>
                      {apt.status}
                    </span>
                  </td>

                  {/* Actions column */}
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-3 font-semibold">
                      {apt.status === 'pending' && (
                        <button
                          onClick={() => handleCancelAppointment(apt.id)}
                          className="text-[10px] font-bold text-danger hover:text-danger-glow uppercase tracking-wide cursor-pointer transition-colors">
                          Cancel
                        </button>
                      )}
                      
                      {apt.status === 'confirmed' && (
                        <button
                          onClick={() => setActiveConsultSession(apt)}
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-brand-cyan/10 hover:bg-brand-cyan/20 text-brand-cyan border border-brand-cyan/30 text-[10px] font-bold uppercase tracking-wider cursor-pointer active:scale-95 transition-all">
                          <Play className="w-3 h-3 fill-current" />
                          <span>JOIN CALL</span>
                        </button>
                      )}

                      {apt.status === 'completed' && (
                        <span className="text-[10px] text-text-muted font-semibold uppercase">
                          Completed
                        </span>
                      )}

                      {apt.status === 'cancelled' && (
                        <span className="text-[10px] text-text-muted font-semibold uppercase">
                          Cancelled
                        </span>
                      )}
                    </div>
                  </td>

                </tr>
              ))}
              {activeApts.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-xs text-text-muted">
                    No appointments found in this category.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* BOOK NEW APPOINTMENT MODAL */}
      {showBookingModal && selectedDoctor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg-base/70 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md bg-bg-surface p-6 border border-border-bright shadow-lg rounded-2xl animate-scale-in">
            
            <button
              onClick={() => setShowBookingModal(false)}
              className="absolute top-4 right-4 text-text-muted hover:text-danger transition-colors cursor-pointer">
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-sm font-bold uppercase tracking-widest text-white mb-4 flex items-center gap-2">
              <Video className="w-4.5 h-4.5" /> Book Consultation
            </h3>

            {bookingSuccess ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-950/20 text-emerald-450 flex items-center justify-center mx-auto border border-emerald-900/50 animate-bounce">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-white">Appointment Scheduled!</h4>
              </div>
            ) : (
              <form onSubmit={handleBookAppointment} className="space-y-4">
                
                {/* Target Date */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary">
                    Target Appointment Date
                  </label>
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full bg-bg-surface-2 border border-border rounded-lg p-2 text-xs text-white focus:outline-none focus:border-brand-cyan transition-colors cursor-pointer input-field"
                  />
                </div>

                {/* Target Slot */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary mb-1">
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
                          className={`py-1.5 rounded-lg border text-xs font-bold font-mono transition-all cursor-pointer ${
                            active
                              ? 'bg-brand-cyan/10 border-brand-cyan text-brand-cyan'
                              : 'bg-bg-surface-2 border-border text-text-secondary hover:border-brand-cyan/50 hover:text-white'
                          }`}>
                          {slot}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Notes input */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-text-secondary">
                    Symptoms or Consultation Notes
                  </label>
                  <textarea
                    value={bookingNotes}
                    onChange={(e) => setBookingNotes(e.target.value)}
                    placeholder="e.g. Regular cardiovascular screening checkup."
                    rows={3}
                    className="w-full bg-bg-surface-2 border border-border rounded-lg p-2 text-xs text-white focus:outline-none focus:border-brand-cyan transition-colors resize-none h-20 input-field"
                  />
                </div>

                {/* Info Note */}
                <div className="flex gap-2 p-3 rounded-xl border border-border bg-bg-surface-3 text-xs text-text-secondary leading-relaxed">
                  <Info className="w-4 h-4 text-text-muted shrink-0 mt-0.5" />
                  <span>
                    Consultation fee of <strong>${selectedDoctor.fee}</strong> will be billed after completion of the session.
                  </span>
                </div>

                {/* Submit Action */}
                <div className="flex gap-3 justify-end mt-6">
                  <button
                    type="button"
                    onClick={() => setShowBookingModal(false)}
                    className="py-2 px-4 rounded-xl border border-border bg-transparent text-text-secondary font-semibold text-xs transition-colors cursor-pointer hover:bg-bg-surface-2">
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    disabled={savingAppointment || !bookingDate}
                    className="btn-primary py-2 px-5 text-xs font-bold text-white rounded-lg transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50">
                    {savingAppointment ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Plus className="w-3.5 h-3.5 text-white" />
                    )}
                    <span>CONFIRM BOOKING</span>
                  </button>
                </div>

              </form>
            )}

          </div>
        </div>
      )}

      {/* LIVE FEED SIMULATION (VIDEO SESSION) */}
      {activeConsultSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-bg-base/90 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-2xl bg-bg-surface p-6 border border-border shadow-xl rounded-3xl animate-scale-in space-y-6 flex flex-col justify-between overflow-hidden">
            
            <div className="flex justify-between items-center border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-rose-600 rounded-full animate-pulse" />
                <span className="text-xs font-bold text-rose-600 uppercase tracking-widest">Live Video Consultation</span>
              </div>
              <button
                onClick={() => setActiveConsultSession(null)}
                className="text-text-muted hover:text-white cursor-pointer transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video stream panel mock */}
            <div className="h-80 bg-bg-surface-2 border border-border rounded-2xl relative overflow-hidden flex items-center justify-center">
              <div className="text-center space-y-3">
                <div className="w-20 h-20 rounded-full bg-brand-cyan/10 border-2 border-brand-cyan/20 text-brand-cyan flex items-center justify-center font-bold text-2xl mx-auto animate-pulse">
                  {doctors.find(d => d.id === activeConsultSession.doctor_id)?.avatar || 'DR'}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white tracking-wide">{activeConsultSession.doctor_name}</h4>
                  <p className="text-xs text-brand-cyan uppercase tracking-wider font-semibold">{activeConsultSession.specialty}</p>
                </div>
                <div className="px-4 py-1.5 rounded-full bg-bg-surface border border-border text-xs text-text-secondary max-w-xs mx-auto">
                  Notes: {activeConsultSession.notes}
                </div>
              </div>

              {/* Patient thumbnail view overlay */}
              <div className="absolute bottom-4 right-4 w-28 h-20 bg-bg-surface-3 border border-border rounded-xl overflow-hidden flex flex-col justify-center items-center">
                <Users className="w-5 h-5 text-text-secondary animate-pulse" />
                <span className="text-[9px] text-text-muted uppercase mt-1">You</span>
              </div>
            </div>

            {/* Footer triggers */}
            <div className="flex justify-between items-center border-t border-border pt-4">
              <span className="text-xs text-text-secondary font-medium">
                Encrypted Connection
              </span>
              <button
                onClick={() => setActiveConsultSession(null)}
                className="py-2 px-5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold tracking-wider cursor-pointer active:scale-95 transition-all">
                End Call
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  )
}
