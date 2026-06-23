'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  collection, query, orderBy, onSnapshot, addDoc, updateDoc,
  deleteDoc, doc, where, Timestamp, getDocs
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import {
  Appointment, BookingRequest, formatTime, formatDate,
  speciesIcon, SERVICES, SIZES, TIME_SLOTS, statusColor
} from '@/lib/types'

// ─── AUTH ─────────────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin() {
    setLoading(true)
    setError('')
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    })
    if (res.ok) {
      sessionStorage.setItem('dp_admin', '1')
      onLogin()
    } else {
      setError('Contraseña incorrecta')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#0F2A4A' }}>
      <div className="p-10 rounded-3xl w-full max-w-sm text-center"
        style={{ background: '#1E3F66', border: '1px solid rgba(201,162,76,0.4)' }}>
        <div className="text-5xl mb-4">🔐</div>
        <h1 className="text-2xl font-bold text-white mb-1" style={{ fontFamily: 'Georgia, serif' }}>
          Panel Admin
        </h1>
        <p className="text-sm mb-6" style={{ color: '#8B9CC8' }}>The Dog Palace</p>
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleLogin()}
          placeholder="Contraseña"
          className="w-full px-4 py-3 rounded-xl text-white text-center mb-4 focus:outline-none"
          style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)' }}
          autoFocus
        />
        {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
        <button onClick={handleLogin} disabled={loading}
          className="w-full py-3 rounded-xl font-bold text-navy transition-all hover:opacity-90 disabled:opacity-50"
          style={{ background: '#C9A24C', color: '#0F2A4A' }}>
          {loading ? 'Verificando...' : 'Entrar'}
        </button>
      </div>
    </div>
  )
}

// ─── FORM MODAL ───────────────────────────────────────────────────────────────
const EMPTY_FORM = {
  ownerName: '', ownerPhone: '', petName: '', species: 'Perro' as const,
  breed: '', size: '', service: '', date: '', time: '',
  estimatedDuration: '', price: '', notes: '', status: 'confirmed' as const, source: 'admin' as const,
}

function AppointmentModal({
  appt, onClose, onSave
}: {
  appt: Partial<Appointment> | null
  onClose: () => void
  onSave: (data: Partial<Appointment>) => Promise<void>
}) {
  const [form, setForm] = useState({ ...EMPTY_FORM, ...appt })
  const [saving, setSaving] = useState(false)

  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })) }

  async function handleSave() {
    if (!form.ownerName || !form.petName || !form.service || !form.date || !form.time) {
      alert('Completa los campos obligatorios: nombre, mascota, servicio, fecha y hora.')
      return
    }
    setSaving(true)
    await onSave({
      ...form,
      estimatedDuration: form.estimatedDuration ? Number(form.estimatedDuration) : undefined,
      price: form.price ? Number(form.price) : undefined,
    })
    setSaving(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-8 overflow-y-auto"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}>
      <div className="w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl"
        style={{ background: '#0F2A4A', border: '1px solid rgba(201,162,76,0.4)' }}>
        {/* Header */}
        <div className="px-7 py-5 flex items-center justify-between"
          style={{ background: 'rgba(0,0,0,0.2)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <h2 className="text-lg font-bold text-white" style={{ fontFamily: 'Georgia, serif' }}>
            {appt?.id ? '✏️ Editar cita' : '➕ Nueva cita'}
          </h2>
          <button onClick={onClose} className="text-white opacity-60 hover:opacity-100 text-xl w-8 h-8
            rounded-full flex items-center justify-center"
            style={{ border: '1px solid rgba(255,255,255,0.2)' }}>✕</button>
        </div>

        {/* Form */}
        <div className="p-7 grid grid-cols-2 gap-4">
          <Field label="Nombre del dueño *" value={form.ownerName} onChange={v => set('ownerName', v)} placeholder="Nombre completo" />
          <Field label="Teléfono *" value={form.ownerPhone} onChange={v => set('ownerPhone', v)} placeholder="+52 664 000 0000" type="tel" />
          <div>
            <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: 'rgba(255,255,255,0.55)' }}>
              Especie
            </label>
            <select value={form.species} onChange={e => set('species', e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg text-sm text-white focus:outline-none"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)' }}>
              <option value="Perro">🐶 Perro</option>
              <option value="Gato">🐱 Gato</option>
            </select>
          </div>
          <Field label="Nombre de la mascota *" value={form.petName} onChange={v => set('petName', v)} placeholder="¿Cómo se llama?" />
          <Field label="Raza" value={form.breed || ''} onChange={v => set('breed', v)} placeholder="Golden Retriever, Persa..." />
          <div>
            <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: 'rgba(255,255,255,0.55)' }}>
              Tamaño
            </label>
            <select value={form.size || ''} onChange={e => set('size', e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg text-sm text-white focus:outline-none"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)' }}>
              <option value="">— Sin especificar —</option>
              {SIZES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: 'rgba(255,255,255,0.55)' }}>
              Servicio *
            </label>
            <select value={form.service} onChange={e => set('service', e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg text-sm text-white focus:outline-none"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)' }}>
              <option value="">— Selecciona —</option>
              {SERVICES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: 'rgba(255,255,255,0.55)' }}>
              Estado
            </label>
            <select value={form.status} onChange={e => set('status', e.target.value as Appointment['status'])}
              className="w-full px-3 py-2.5 rounded-lg text-sm text-white focus:outline-none"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)' }}>
              <option value="confirmed">✅ Confirmada</option>
              <option value="pending">⏳ Pendiente</option>
              <option value="completed">🏁 Completada</option>
              <option value="cancelled">❌ Cancelada</option>
            </select>
          </div>
          <Field label="Fecha *" value={form.date} onChange={v => set('date', v)} type="date" />
          <div>
            <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: 'rgba(255,255,255,0.55)' }}>
              Hora *
            </label>
            <select value={form.time} onChange={e => set('time', e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg text-sm text-white focus:outline-none"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)' }}>
              <option value="">— Selecciona —</option>
              {TIME_SLOTS.map(t => <option key={t} value={t}>{formatTime(t)}</option>)}
            </select>
          </div>
          <Field label="Duración estimada (min)" value={form.estimatedDuration?.toString() || ''} onChange={v => set('estimatedDuration', v)} placeholder="Ej. 90" type="number" />
          <Field label="Precio cobrado (MXN)" value={form.price?.toString() || ''} onChange={v => set('price', v)} placeholder="Ej. 450" type="number" />
          <div className="col-span-2">
            <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide" style={{ color: 'rgba(255,255,255,0.55)' }}>
              Notas
            </label>
            <textarea value={form.notes || ''} onChange={e => set('notes', e.target.value)}
              rows={2} placeholder="Alergias, comportamiento, instrucciones especiales..."
              className="w-full px-3 py-2.5 rounded-lg text-sm text-white focus:outline-none resize-none"
              style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)' }} />
          </div>
        </div>

        {/* Actions */}
        <div className="px-7 py-5 flex justify-end gap-3"
          style={{ borderTop: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.2)' }}>
          <button onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-all"
            style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.15)' }}>
            Cancelar
          </button>
          <button onClick={handleSave} disabled={saving}
            className="px-6 py-2.5 rounded-xl text-sm font-bold transition-all disabled:opacity-50"
            style={{ background: '#C9A24C', color: '#0F2A4A' }}>
            {saving ? 'Guardando...' : '💾 Guardar cita'}
          </button>
        </div>
      </div>
    </div>
  )
}

function Field({ label, value, onChange, placeholder, type = 'text' }: {
  label: string; value: string; onChange: (v: string) => void
  placeholder?: string; type?: string
}) {
  return (
    <div>
      <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wide"
        style={{ color: 'rgba(255,255,255,0.55)' }}>{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full px-3 py-2.5 rounded-lg text-sm text-white focus:outline-none"
        style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.2)' }} />
    </div>
  )
}

// ─── TOAST ────────────────────────────────────────────────────────────────────
function Toast({ msg, type, onClose }: { msg: string; type: 'ok' | 'error'; onClose: () => void }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t) }, [onClose])
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 px-5 py-3 rounded-xl text-white text-sm
      font-medium shadow-2xl toast-enter z-50"
      style={{
        background: type === 'ok' ? '#2E8B57' : '#C44545',
        border: `1px solid ${type === 'ok' ? 'rgba(46,139,87,0.5)' : 'rgba(196,69,69,0.5)'}`,
      }}>
      {msg}
    </div>
  )
}

// ─── MAIN ADMIN ───────────────────────────────────────────────────────────────
export default function AdminPage() {
  const [authed, setAuthed] = useState(false)
  const [tab, setTab] = useState<'today' | 'upcoming' | 'requests' | 'all'>('today')
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [requests, setRequests] = useState<BookingRequest[]>([])
  const [modal, setModal] = useState<{ open: boolean; appt: Partial<Appointment> | null }>({ open: false, appt: null })
  const [toast, setToast] = useState<{ msg: string; type: 'ok' | 'error' } | null>(null)
  const [search, setSearch] = useState('')
  const [filterDay, setFilterDay] = useState('all')

  // Check session
  useEffect(() => {
    if (sessionStorage.getItem('dp_admin') === '1') setAuthed(true)
  }, [])

  // Realtime appointments
  useEffect(() => {
    if (!authed) return
    const q = query(collection(db, 'appointments'), orderBy('date', 'asc'), orderBy('time', 'asc'))
    return onSnapshot(q, snap => {
      setAppointments(snap.docs.map(d => ({ id: d.id, ...d.data() })) as Appointment[])
    })
  }, [authed])

  // Realtime requests
  useEffect(() => {
    if (!authed) return
    const q = query(collection(db, 'requests'), orderBy('submittedAt', 'desc'))
    return onSnapshot(q, snap => {
      setRequests(snap.docs.map(d => ({ id: d.id, ...d.data() })) as BookingRequest[])
    })
  }, [authed])

  const showToast = (msg: string, type: 'ok' | 'error' = 'ok') => setToast({ msg, type })

  async function saveAppointment(data: Partial<Appointment>) {
    const now = new Date().toISOString()
    if (data.id) {
      await updateDoc(doc(db, 'appointments', data.id), { ...data, updatedAt: now })
      showToast('Cita actualizada ✓')
    } else {
      await addDoc(collection(db, 'appointments'), { ...data, createdAt: now, updatedAt: now })
      showToast('Cita agregada ✓')
    }
  }

  async function deleteAppointment(id: string, name: string) {
    if (!confirm(`¿Cancelar la cita de ${name}?`)) return
    await deleteDoc(doc(db, 'appointments', id))
    showToast('Cita eliminada', 'error')
  }

  async function updateRequestStatus(id: string, status: BookingRequest['status']) {
    await updateDoc(doc(db, 'requests', id), { status, updatedAt: new Date().toISOString() })
    showToast('Solicitud actualizada ✓')
  }

  async function deleteRequest(id: string) {
    if (!confirm('¿Eliminar esta solicitud?')) return
    await deleteDoc(doc(db, 'requests', id))
    showToast('Solicitud eliminada', 'error')
  }

  async function convertToAppointment(req: BookingRequest) {
    setModal({
      open: true,
      appt: {
        ownerName: req.ownerName,
        ownerPhone: req.ownerPhone,
        petName: req.petName,
        species: req.species,
        breed: req.breed,
        size: req.size,
        service: req.service || '',
        date: req.preferredDate || '',
        time: req.preferredTime || '',
        notes: req.notes,
        status: 'confirmed',
        source: 'web',
      }
    })
  }

  // Filtered lists
  const today = new Date().toISOString().split('T')[0]
  const filteredAppts = appointments.filter(a => {
    const matchSearch = !search || [a.ownerName, a.petName, a.service, a.breed || '']
      .join(' ').toLowerCase().includes(search.toLowerCase())
    if (!matchSearch) return false
    if (tab === 'today') return a.date === today
    if (tab === 'upcoming') return a.date > today
    if (tab === 'all') {
      if (filterDay === 'today') return a.date === today
      if (filterDay === 'upcoming') return a.date >= today
      if (filterDay === 'past') return a.date < today
      return true
    }
    return true
  })

  const newRequests = requests.filter(r => r.status === 'new').length
  const todayCount = appointments.filter(a => a.date === today && a.status !== 'cancelled').length
  const upcomingCount = appointments.filter(a => a.date > today && a.status !== 'cancelled').length

  if (!authed) return <LoginScreen onLogin={() => setAuthed(true)} />

  return (
    <div className="min-h-screen" style={{ background: '#0F2A4A' }}>
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      {modal.open && (
        <AppointmentModal
          appt={modal.appt}
          onClose={() => setModal({ open: false, appt: null })}
          onSave={saveAppointment}
        />
      )}

      {/* Nav */}
      <header className="px-6 py-4 flex items-center justify-between"
        style={{ background: 'rgba(0,0,0,0.3)', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <div className="flex items-center gap-3">
          <span className="text-3xl">🐾</span>
          <div>
            <div className="font-bold text-white" style={{ fontFamily: 'Georgia, serif' }}>The Dog Palace</div>
            <div className="text-xs" style={{ color: '#8B9CC8' }}>Panel de Administración</div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <a href="/display" target="_blank"
            className="text-xs px-3 py-1.5 rounded-lg flex items-center gap-2 transition-all hover:opacity-80"
            style={{ background: 'rgba(201,162,76,0.15)', color: '#E3C57E', border: '1px solid rgba(201,162,76,0.3)' }}>
            📺 Ver pantalla
          </a>
          <button onClick={() => { sessionStorage.removeItem('dp_admin'); setAuthed(false) }}
            className="text-xs px-3 py-1.5 rounded-lg transition-all hover:opacity-80"
            style={{ background: 'rgba(255,255,255,0.08)', color: '#8B9CC8', border: '1px solid rgba(255,255,255,0.15)' }}>
            Salir
          </button>
        </div>
      </header>

      {/* Stats */}
      <div className="px-6 py-4 grid grid-cols-4 gap-3">
        {[
          { label: 'Citas hoy', value: todayCount, color: '#C9A24C' },
          { label: 'Próximas', value: upcomingCount, color: '#60a5fa' },
          { label: 'Solicitudes nuevas', value: newRequests, color: '#f87171' },
          { label: 'Total citas', value: appointments.length, color: '#a3e635' },
        ].map(stat => (
          <div key={stat.label} className="rounded-xl p-4 text-center"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div className="text-2xl font-bold mb-1" style={{ color: stat.color }}>{stat.value}</div>
            <div className="text-xs" style={{ color: '#8B9CC8' }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="px-6">
        <div className="flex gap-1 p-1 rounded-xl w-fit"
          style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
          {([
            { key: 'today', label: `📅 Hoy (${todayCount})` },
            { key: 'upcoming', label: `🗓️ Próximas (${upcomingCount})` },
            { key: 'requests', label: `📬 Solicitudes${newRequests > 0 ? ` (${newRequests} nuevas)` : ''}` },
            { key: 'all', label: '📋 Todas' },
          ] as const).map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className="px-4 py-2 rounded-lg text-sm font-semibold transition-all"
              style={{
                background: tab === t.key ? '#C9A24C' : 'transparent',
                color: tab === t.key ? '#0F2A4A' : 'rgba(255,255,255,0.6)',
              }}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Toolbar */}
      <div className="px-6 py-4 flex items-center gap-3">
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="🔍 Buscar por nombre, mascota o servicio..."
          className="flex-1 max-w-sm px-4 py-2.5 rounded-xl text-sm text-white focus:outline-none"
          style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.18)' }} />
        {tab === 'all' && (
          <select value={filterDay} onChange={e => setFilterDay(e.target.value)}
            className="px-4 py-2.5 rounded-xl text-sm text-white focus:outline-none"
            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.18)' }}>
            <option value="all">Todos los días</option>
            <option value="today">Solo hoy</option>
            <option value="upcoming">Próximas</option>
            <option value="past">Pasadas</option>
          </select>
        )}
        {tab !== 'requests' && (
          <button onClick={() => setModal({ open: true, appt: null })}
            className="px-5 py-2.5 rounded-xl text-sm font-bold transition-all hover:opacity-90 ml-auto"
            style={{ background: '#C9A24C', color: '#0F2A4A' }}>
            ➕ Nueva cita
          </button>
        )}
      </div>

      {/* Content */}
      <div className="px-6 pb-10">
        {/* Appointments tabs */}
        {tab !== 'requests' && (
          <div className="space-y-2">
            {filteredAppts.length === 0 ? (
              <div className="text-center py-16 rounded-2xl"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div className="text-4xl mb-3 opacity-30">📋</div>
                <div className="text-white opacity-50">No hay citas</div>
              </div>
            ) : filteredAppts.map(appt => (
              <div key={appt.id} className="rounded-2xl p-4 flex items-center gap-4"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
                {/* Date+time */}
                <div className="text-center min-w-[90px]">
                  <div className="text-xs mb-1" style={{ color: '#8B9CC8' }}>{formatDate(appt.date)}</div>
                  <div className="text-lg font-bold text-white tabular-nums">{formatTime(appt.time)}</div>
                  {appt.estimatedDuration && (
                    <div className="text-xs mt-0.5" style={{ color: '#8B9CC8' }}>~{appt.estimatedDuration}min</div>
                  )}
                </div>
                <div className="w-px h-12" style={{ background: 'rgba(255,255,255,0.1)' }} />
                {/* Pet info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg">{speciesIcon(appt.species)}</span>
                    <span className="font-bold text-white">{appt.petName}</span>
                    {appt.breed && <span className="text-xs px-2 py-0.5 rounded-full"
                      style={{ background: 'rgba(255,255,255,0.1)', color: '#8B9CC8' }}>{appt.breed}</span>}
                  </div>
                  <div className="flex items-center gap-3 text-sm flex-wrap" style={{ color: '#8B9CC8' }}>
                    <span>👤 {appt.ownerName}</span>
                    <span>📞 {appt.ownerPhone}</span>
                    {appt.size && <span>📏 {appt.size}</span>}
                    {appt.price && <span className="font-semibold" style={{ color: '#C9A24C' }}>${appt.price} MXN</span>}
                  </div>
                </div>
                {/* Service + status */}
                <div className="text-center min-w-[150px]">
                  <div className="text-sm font-semibold text-white mb-2">{appt.service}</div>
                  <select value={appt.status}
                    onChange={e => updateDoc(doc(db, 'appointments', appt.id),
                      { status: e.target.value, updatedAt: new Date().toISOString() })}
                    className="text-xs px-3 py-1.5 rounded-full font-bold focus:outline-none cursor-pointer"
                    style={{
                      background: appt.status === 'confirmed' ? 'rgba(34,197,94,0.2)' :
                        appt.status === 'pending' ? 'rgba(234,179,8,0.2)' :
                          appt.status === 'completed' ? 'rgba(148,163,184,0.2)' : 'rgba(239,68,68,0.2)',
                      color: appt.status === 'confirmed' ? '#4ade80' :
                        appt.status === 'pending' ? '#facc15' :
                          appt.status === 'completed' ? '#94a3b8' : '#f87171',
                      border: '1px solid currentColor',
                    }}>
                    <option value="confirmed">✅ Confirmada</option>
                    <option value="pending">⏳ Pendiente</option>
                    <option value="completed">🏁 Completada</option>
                    <option value="cancelled">❌ Cancelada</option>
                  </select>
                </div>
                {/* Actions */}
                <div className="flex gap-2">
                  <button onClick={() => setModal({ open: true, appt })}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:opacity-80"
                    style={{ background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.15)' }}>
                    ✏️
                  </button>
                  <button onClick={() => deleteAppointment(appt.id, appt.petName)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:opacity-80"
                    style={{ background: 'rgba(196,69,69,0.15)', color: '#f87171', border: '1px solid rgba(196,69,69,0.3)' }}>
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Requests tab */}
        {tab === 'requests' && (
          <div className="space-y-3">
            {requests.length === 0 ? (
              <div className="text-center py-16 rounded-2xl"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div className="text-4xl mb-3 opacity-30">📬</div>
                <div className="text-white opacity-50">No hay solicitudes</div>
              </div>
            ) : requests.map(req => (
              <div key={req.id} className="rounded-2xl p-5"
                style={{
                  background: req.status === 'new' ? 'rgba(248,163,0,0.06)' : 'rgba(255,255,255,0.04)',
                  border: req.status === 'new' ? '1px solid rgba(248,163,0,0.3)' : '1px solid rgba(255,255,255,0.1)',
                }}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <span className="text-lg">{speciesIcon(req.species)}</span>
                      <span className="font-bold text-white text-lg">{req.petName}</span>
                      {req.breed && <span className="text-xs px-2 py-0.5 rounded-full"
                        style={{ background: 'rgba(255,255,255,0.1)', color: '#8B9CC8' }}>{req.breed}</span>}
                      <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                        req.status === 'new' ? 'bg-yellow-900/40 text-yellow-300' :
                        req.status === 'contacted' ? 'bg-blue-900/40 text-blue-300' :
                        req.status === 'confirmed' ? 'bg-green-900/40 text-green-300' :
                        'bg-red-900/40 text-red-300'
                      }`}>
                        {req.status === 'new' ? '🆕 Nueva' :
                         req.status === 'contacted' ? '📞 Contactada' :
                         req.status === 'confirmed' ? '✅ Confirmada' : '❌ Rechazada'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm" style={{ color: '#8B9CC8' }}>
                      <span>👤 {req.ownerName}</span>
                      <span>📞 {req.ownerPhone}</span>
                      {req.service && <span>✂️ {req.service}</span>}
                      {req.size && <span>📏 {req.size}</span>}
                      {req.preferredDate && <span>📅 {formatDate(req.preferredDate)}</span>}
                      {req.preferredTime && <span>⏰ {req.preferredTime}</span>}
                    </div>
                    {req.notes && (
                      <div className="mt-2 text-sm px-3 py-2 rounded-lg"
                        style={{ background: 'rgba(255,255,255,0.05)', color: '#8B9CC8' }}>
                        📝 {req.notes}
                      </div>
                    )}
                    <div className="mt-2 text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>
                      Recibida: {new Date(req.submittedAt).toLocaleString('es-MX', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 min-w-[140px]">
                    <button onClick={() => convertToAppointment(req)}
                      className="px-3 py-2 rounded-xl text-xs font-bold text-center transition-all hover:opacity-90"
                      style={{ background: '#C9A24C', color: '#0F2A4A' }}>
                      ✅ Crear cita
                    </button>
                    <select value={req.status} onChange={e => updateRequestStatus(req.id, e.target.value as BookingRequest['status'])}
                      className="px-2 py-1.5 rounded-lg text-xs text-white focus:outline-none"
                      style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)' }}>
                      <option value="new">🆕 Nueva</option>
                      <option value="contacted">📞 Contactada</option>
                      <option value="confirmed">✅ Confirmada</option>
                      <option value="rejected">❌ Rechazada</option>
                    </select>
                    <button onClick={() => deleteRequest(req.id)}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold transition-all hover:opacity-80 text-center"
                      style={{ background: 'rgba(196,69,69,0.15)', color: '#f87171', border: '1px solid rgba(196,69,69,0.3)' }}>
                      🗑️ Eliminar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
