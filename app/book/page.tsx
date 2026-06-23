'use client'

import { useState } from 'react'
import { collection, addDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { SERVICES, SIZES, speciesIcon, type Species } from '@/lib/types'

const EMPTY = {
  ownerName: '', ownerPhone: '', species: 'Perro' as Species, petName: '',
  breed: '', size: '', service: '', preferredDate: '', preferredTime: '', notes: '',
}

export default function BookPage() {
  const [form, setForm] = useState(EMPTY)
  const [step, setStep] = useState<'form' | 'success'>('form')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  function set(k: string, v: string) { setForm(f => ({ ...f, [k]: v })) }

  async function submit() {
    if (!form.ownerName.trim() || !form.ownerPhone.trim() || !form.petName.trim()) {
      setError('Por favor ingresa tu nombre, teléfono y nombre de tu mascota.')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      await addDoc(collection(db, 'requests'), {
        ...form,
        status: 'new',
        submittedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      setStep('success')
    } catch (e) {
      setError('Error al enviar. Intenta de nuevo o contáctanos por WhatsApp.')
    }
    setSubmitting(false)
  }

  if (step === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center p-6"
        style={{ background: 'linear-gradient(135deg, #0F2A4A 0%, #1E3F66 100%)' }}>
        <div className="text-center max-w-md">
          <div className="text-7xl mb-6">🐾</div>
          <h1 className="text-3xl font-bold text-white mb-3" style={{ fontFamily: 'Georgia, serif' }}>
            ¡Solicitud enviada!
          </h1>
          <p className="text-lg mb-2" style={{ color: '#E3C57E' }}>
            Hola {form.ownerName}, ¡gracias por contactarnos!
          </p>
          <p className="mb-8 leading-relaxed" style={{ color: '#8B9CC8' }}>
            Te llamaremos pronto al <strong style={{ color: '#fff' }}>{form.ownerPhone}</strong> para
            confirmar disponibilidad y coordinar la cita de <strong style={{ color: '#fff' }}>{form.petName}</strong>.
          </p>
          <div className="rounded-2xl p-5 mb-6 text-left"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <p className="text-sm font-semibold mb-3 text-white">¿Necesitas respuesta rápida?</p>
            <a href={`https://wa.me/526632431293?text=${encodeURIComponent(
              `Hola The Dog Palace! Acabo de enviar una solicitud de cita para ${form.petName}. Mi nombre es ${form.ownerName}.`
            )}`} target="_blank"
              className="flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-white transition-all hover:opacity-90"
              style={{ background: '#25D366' }}>
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Escríbenos por WhatsApp
            </a>
          </div>
          <button onClick={() => { setForm(EMPTY); setStep('form') }}
            className="text-sm px-5 py-2.5 rounded-xl transition-all hover:opacity-80"
            style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.6)', border: '1px solid rgba(255,255,255,0.15)' }}>
            Enviar otra solicitud
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-10 px-4"
      style={{ background: 'linear-gradient(135deg, #0F2A4A 0%, #1E3F66 100%)' }}>
      <div className="max-w-xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🐾</div>
          <h1 className="text-3xl font-bold text-white mb-1" style={{ fontFamily: 'Georgia, serif' }}>
            The Dog Palace
          </h1>
          <p className="text-sm mb-4" style={{ color: '#8B9CC8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            Grooming & Spa · Tijuana
          </p>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm"
            style={{ background: 'rgba(201,162,76,0.15)', border: '1px solid rgba(201,162,76,0.35)', color: '#E3C57E' }}>
            📋 Solicitud de cita
          </div>
        </div>

        {/* Note */}
        <div className="rounded-2xl p-4 mb-6 flex gap-3"
          style={{ background: 'rgba(201,162,76,0.1)', border: '1px solid rgba(201,162,76,0.25)' }}>
          <span className="text-xl flex-shrink-0">📞</span>
          <div>
            <p className="font-semibold text-sm mb-1" style={{ color: '#E3C57E' }}>¿Cómo funciona?</p>
            <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.7)' }}>
              Llena el formulario y te llamamos para coordinar. Cada mascota necesita tiempo diferente
              — por eso confirmamos contigo antes de agendar.
            </p>
          </div>
        </div>

        {/* Form card */}
        <div className="rounded-3xl overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)' }}>
          <div className="p-6 space-y-4">
            {/* Owner */}
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Tu nombre *" value={form.ownerName} onChange={v => set('ownerName', v)} placeholder="Nombre completo" />
              <FormField label="Teléfono *" value={form.ownerPhone} onChange={v => set('ownerPhone', v)} placeholder="+52 664 000 0000" type="tel" />
            </div>

            {/* Species toggle */}
            <div>
              <label className="block text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: 'rgba(255,255,255,0.55)' }}>
                Especie
              </label>
              <div className="flex gap-3">
                {(['Perro', 'Gato'] as Species[]).map(sp => (
                  <button key={sp} onClick={() => set('species', sp)}
                    className="flex-1 py-3 rounded-xl font-semibold text-sm transition-all"
                    style={{
                      background: form.species === sp ? 'rgba(201,162,76,0.25)' : 'rgba(255,255,255,0.06)',
                      border: form.species === sp ? '1px solid rgba(201,162,76,0.6)' : '1px solid rgba(255,255,255,0.15)',
                      color: form.species === sp ? '#E3C57E' : 'rgba(255,255,255,0.6)',
                    }}>
                    {speciesIcon(sp)} {sp}
                  </button>
                ))}
              </div>
            </div>

            {/* Pet */}
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Nombre de la mascota *" value={form.petName} onChange={v => set('petName', v)} placeholder="¿Cómo se llama?" />
              <FormField label="Raza" value={form.breed} onChange={v => set('breed', v)} placeholder="Golden Retriever, Persa..." />
            </div>

            {/* Size */}
            <div>
              <label className="block text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: 'rgba(255,255,255,0.55)' }}>
                Tamaño aproximado
              </label>
              <div className="grid grid-cols-2 gap-2">
                {SIZES.map(s => (
                  <button key={s} onClick={() => set('size', s)}
                    className="py-2 px-3 rounded-xl text-xs font-semibold text-left transition-all"
                    style={{
                      background: form.size === s ? 'rgba(201,162,76,0.2)' : 'rgba(255,255,255,0.05)',
                      border: form.size === s ? '1px solid rgba(201,162,76,0.5)' : '1px solid rgba(255,255,255,0.1)',
                      color: form.size === s ? '#E3C57E' : 'rgba(255,255,255,0.6)',
                    }}>
                    🐾 {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Service */}
            <div>
              <label className="block text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: 'rgba(255,255,255,0.55)' }}>
                Servicio deseado
              </label>
              <div className="grid grid-cols-2 gap-2">
                {SERVICES.map(s => (
                  <button key={s} onClick={() => set('service', s)}
                    className="py-2.5 px-3 rounded-xl text-xs font-semibold text-left transition-all"
                    style={{
                      background: form.service === s ? 'rgba(201,162,76,0.2)' : 'rgba(255,255,255,0.05)',
                      border: form.service === s ? '1px solid rgba(201,162,76,0.5)' : '1px solid rgba(255,255,255,0.1)',
                      color: form.service === s ? '#E3C57E' : 'rgba(255,255,255,0.6)',
                    }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Date + Time preference */}
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Día preferido" value={form.preferredDate} onChange={v => set('preferredDate', v)} type="date" />
              <div>
                <label className="block text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: 'rgba(255,255,255,0.55)' }}>
                  Horario preferido
                </label>
                <select value={form.preferredTime} onChange={e => set('preferredTime', e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl text-sm text-white focus:outline-none"
                  style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.18)' }}>
                  <option value="">— Selecciona —</option>
                  <option value="Mañana (8AM-12PM)">🌅 Mañana (8AM-12PM)</option>
                  <option value="Mediodía (12PM-3PM)">☀️ Mediodía (12PM-3PM)</option>
                  <option value="Tarde (3PM-7PM)">🌇 Tarde (3PM-7PM)</option>
                  <option value="Cualquier horario">✅ Cualquier horario</option>
                </select>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: 'rgba(255,255,255,0.55)' }}>
                Notas adicionales
              </label>
              <textarea value={form.notes} onChange={e => set('notes', e.target.value)}
                rows={2} placeholder="Temperamento, alergias, última visita al groomer..."
                className="w-full px-3 py-2.5 rounded-xl text-sm text-white focus:outline-none resize-none"
                style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.18)' }} />
            </div>

            {error && <p className="text-red-400 text-sm">{error}</p>}

            <button onClick={submit} disabled={submitting}
              className="w-full py-4 rounded-2xl font-bold text-lg transition-all hover:opacity-90 disabled:opacity-50"
              style={{ background: '#C9A24C', color: '#0F2A4A' }}>
              {submitting ? 'Enviando...' : 'Enviar solicitud 🐾'}
            </button>
            <p className="text-center text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>
              Te contactaremos por teléfono para confirmar tu cita.
            </p>
          </div>
        </div>

        {/* Quick WA link */}
        <div className="text-center mt-6">
          <p className="text-sm mb-3" style={{ color: '#8B9CC8' }}>¿Prefieres escribirnos directamente?</p>
          <a href="https://wa.me/526632431293" target="_blank"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-white transition-all hover:opacity-90"
            style={{ background: '#25D366' }}>
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            WhatsApp · +52 663 243 1293
          </a>
        </div>
      </div>
    </div>
  )
}

function FormField({ label, value, onChange, placeholder, type = 'text' }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string
}) {
  return (
    <div>
      <label className="block text-xs font-semibold mb-2 uppercase tracking-wide"
        style={{ color: 'rgba(255,255,255,0.55)' }}>{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full px-3 py-2.5 rounded-xl text-sm text-white focus:outline-none"
        style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.18)' }} />
    </div>
  )
}
