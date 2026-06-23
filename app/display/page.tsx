'use client'

import { useEffect, useState } from 'react'
import { collection, query, where, orderBy, onSnapshot, Timestamp } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { Appointment, formatTime, formatDate, speciesIcon, isOpenNow, HOURS } from '@/lib/types'

function Clock() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="text-right">
      <div className="text-4xl font-bold text-white tabular-nums">
        {now.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
      </div>
      <div className="text-sm mt-1 capitalize" style={{ color: '#8B9CC8' }}>
        {now.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
      </div>
    </div>
  )
}

function OpenBadge() {
  const [open, setOpen] = useState(isOpenNow())
  useEffect(() => {
    const t = setInterval(() => setOpen(isOpenNow()), 30000)
    return () => clearInterval(t)
  }, [])
  const day = new Date().getDay()
  const [h1, h2] = HOURS[day]
  return (
    <div className="flex items-center gap-3">
      <div className={`w-3 h-3 rounded-full ${open ? 'bg-green-400 pulse-gold' : 'bg-red-400'}`} />
      <div>
        <span className={`text-sm font-bold ${open ? 'text-green-400' : 'text-red-400'}`}>
          {open ? 'ABIERTO' : 'CERRADO'}
        </span>
        <div className="text-xs" style={{ color: '#8B9CC8' }}>
          Hoy: {h1}:00 AM – {h2}:00 PM
        </div>
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status: Appointment['status'] }) {
  const map = {
    confirmed: { label: 'Confirmada', bg: 'rgba(34,197,94,0.2)', color: '#4ade80', border: 'rgba(34,197,94,0.4)' },
    pending:   { label: 'Pendiente',  bg: 'rgba(234,179,8,0.2)',  color: '#facc15', border: 'rgba(234,179,8,0.4)' },
    completed: { label: 'Lista',      bg: 'rgba(148,163,184,0.2)',color: '#94a3b8', border: 'rgba(148,163,184,0.3)' },
    cancelled: { label: 'Cancelada',  bg: 'rgba(239,68,68,0.2)',  color: '#f87171', border: 'rgba(239,68,68,0.4)' },
  }
  const s = map[status]
  return (
    <span className="text-xs font-bold px-3 py-1 rounded-full"
      style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}` }}>
      {s.label}
    </span>
  )
}

function AppointmentCard({ appt, isNext }: { appt: Appointment, isNext: boolean }) {
  return (
    <div className="slide-in rounded-2xl p-5 flex items-center gap-5 transition-all"
      style={{
        background: isNext ? 'rgba(201,162,76,0.12)' : 'rgba(255,255,255,0.05)',
        border: isNext ? '1px solid rgba(201,162,76,0.5)' : '1px solid rgba(255,255,255,0.1)',
      }}>
      {/* Time */}
      <div className="text-center min-w-[80px]">
        <div className={`text-2xl font-bold tabular-nums ${isNext ? 'text-yellow-300' : 'text-white'}`}>
          {formatTime(appt.time)}
        </div>
        {appt.estimatedDuration && (
          <div className="text-xs mt-1" style={{ color: '#8B9CC8' }}>~{appt.estimatedDuration} min</div>
        )}
      </div>

      {/* Divider */}
      <div className="w-px h-14 self-center" style={{ background: 'rgba(255,255,255,0.15)' }} />

      {/* Pet info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-2xl">{speciesIcon(appt.species)}</span>
          <span className="text-xl font-bold text-white truncate">{appt.petName}</span>
          {appt.breed && (
            <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(255,255,255,0.1)', color: '#8B9CC8' }}>
              {appt.breed}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-sm" style={{ color: '#8B9CC8' }}>👤 {appt.ownerName}</span>
          {appt.size && <span className="text-sm" style={{ color: '#8B9CC8' }}>📏 {appt.size}</span>}
          {appt.price && <span className="text-sm font-semibold" style={{ color: '#C9A24C' }}>${appt.price} MXN</span>}
        </div>
      </div>

      {/* Service */}
      <div className="text-center min-w-[160px]">
        <div className="text-sm font-semibold text-white mb-2">{appt.service}</div>
        <StatusBadge status={appt.status} />
      </div>

      {/* Next indicator */}
      {isNext && (
        <div className="text-center">
          <div className="text-xs font-bold px-3 py-1.5 rounded-full"
            style={{ background: 'rgba(201,162,76,0.25)', color: '#E3C57E', border: '1px solid rgba(201,162,76,0.4)' }}>
            ⭐ PRÓXIMO
          </div>
        </div>
      )}
    </div>
  )
}

export default function DisplayPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState(new Date())

  const today = new Date().toISOString().split('T')[0]

  useEffect(() => {
    // Real-time listener for today's appointments
    const q = query(
      collection(db, 'appointments'),
      where('date', '==', today),
      where('status', 'in', ['confirmed', 'pending']),
      orderBy('time', 'asc')
    )
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() })) as Appointment[]
      setAppointments(data)
      setLoading(false)
      setLastUpdated(new Date())
    })
    return () => unsub()
  }, [today])

  // Find next upcoming appointment
  const nowStr = new Date().toTimeString().slice(0, 5)
  const upcoming = appointments.filter(a => a.time >= nowStr && a.status !== 'cancelled')
  const nextAppt = upcoming[0]
  const remaining = appointments.filter(a => a.time < nowStr && a.status !== 'cancelled')
  const completedToday = remaining.length

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#0F2A4A' }}>
      {/* Header */}
      <header className="px-8 py-5 flex items-center justify-between"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(0,0,0,0.2)' }}>
        <div className="flex items-center gap-4">
          <div className="text-4xl">🐾</div>
          <div>
            <div className="text-xl font-bold text-white" style={{ fontFamily: 'Georgia, serif' }}>
              The Dog Palace
            </div>
            <div className="text-xs mt-0.5" style={{ color: '#8B9CC8', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
              Grooming & Spa · Tijuana
            </div>
          </div>
          <div className="ml-4"><OpenBadge /></div>
        </div>
        <div className="flex items-center gap-8">
          <div className="text-center">
            <div className="text-3xl font-bold" style={{ color: '#C9A24C' }}>{appointments.length}</div>
            <div className="text-xs" style={{ color: '#8B9CC8' }}>Citas hoy</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-400">{completedToday}</div>
            <div className="text-xs" style={{ color: '#8B9CC8' }}>Atendidas</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-yellow-300">{upcoming.length}</div>
            <div className="text-xs" style={{ color: '#8B9CC8' }}>Restantes</div>
          </div>
          <Clock />
        </div>
      </header>

      {/* Body */}
      <main className="flex-1 p-8 overflow-auto scrollbar-hide">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-white text-xl animate-pulse">Cargando citas...</div>
          </div>
        ) : appointments.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 gap-4">
            <div className="text-6xl opacity-30">📋</div>
            <div className="text-xl text-white opacity-50">No hay citas para hoy</div>
            <div className="text-sm" style={{ color: '#8B9CC8' }}>
              Las citas aparecerán aquí en tiempo real
            </div>
          </div>
        ) : (
          <div className="space-y-3 max-w-5xl mx-auto">
            {appointments.map((appt) => (
              <AppointmentCard
                key={appt.id}
                appt={appt}
                isNext={appt.id === nextAppt?.id}
              />
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="px-8 py-3 flex items-center justify-between"
        style={{ borderTop: '1px solid rgba(255,255,255,0.08)', background: 'rgba(0,0,0,0.2)' }}>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-400 pulse-gold" />
          <span className="text-xs" style={{ color: '#8B9CC8' }}>
            Actualizando en tiempo real
          </span>
        </div>
        <div className="text-xs" style={{ color: '#8B9CC8' }}>
          Última actualización: {lastUpdated.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
        </div>
        <div className="text-xs" style={{ color: '#8B9CC8' }}>
          📞 +52 663 243 1293 · De las Ferias 5559, Lomas de Agua Caliente
        </div>
      </footer>
    </div>
  )
}
