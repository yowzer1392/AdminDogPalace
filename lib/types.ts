export type Species = 'Perro' | 'Gato'
export type AppointmentStatus = 'confirmed' | 'pending' | 'cancelled' | 'completed'
export type RequestStatus = 'new' | 'contacted' | 'confirmed' | 'rejected'

export interface Appointment {
  id: string
  ownerName: string
  ownerPhone: string
  petName: string
  species: Species
  breed?: string
  size?: string
  service: string
  date: string        // YYYY-MM-DD
  time: string        // HH:MM (24h)
  estimatedDuration?: number  // minutes
  price?: number
  notes?: string
  status: AppointmentStatus
  createdAt: string
  updatedAt: string
  source: 'admin' | 'web' | 'walkin'
}

export interface BookingRequest {
  id: string
  ownerName: string
  ownerPhone: string
  petName: string
  species: Species
  breed?: string
  size?: string
  service?: string
  preferredDate?: string
  preferredTime?: string
  notes?: string
  status: RequestStatus
  submittedAt: string
  updatedAt: string
}

export const SERVICES = [
  'Baño y Cepillado',
  'Corte Completo',
  'Corte de Uñas',
  'Limpieza de Oídos',
  'Cepillado Dental',
  'Paquete Palace',
  'Deslanado',
]

export const SIZES = [
  'Pequeño (hasta 5kg)',
  'Mediano (5-15kg)',
  'Grande (15-30kg)',
  'Extra grande (+30kg)',
]

export const TIME_SLOTS = [
  '08:00','08:30','09:00','09:30','10:00','10:30',
  '11:00','11:30','12:00','12:30','13:00','13:30',
  '14:00','14:30','15:00','15:30','16:00','16:30',
  '17:00','17:30','18:00','18:30',
]

export const HOURS: Record<number, [number, number]> = {
  0: [9, 18],  // Sunday
  1: [8, 19],  // Monday
  2: [8, 19],  // Tuesday
  3: [8, 19],  // Wednesday
  4: [8, 19],  // Thursday
  5: [8, 19],  // Friday
  6: [9, 18],  // Saturday
}

export function formatTime(time: string): string {
  const [h, m] = time.split(':').map(Number)
  const suffix = h >= 12 ? 'PM' : 'AM'
  const h12 = h > 12 ? h - 12 : h === 0 ? 12 : h
  return `${h12}:${m === 0 ? '00' : m} ${suffix}`
}

export function formatDate(date: string, locale = 'es-MX'): string {
  return new Date(date + 'T12:00:00').toLocaleDateString(locale, {
    weekday: 'short', month: 'short', day: 'numeric',
  })
}

export function isOpenNow(): boolean {
  const now = new Date()
  const day = now.getDay()
  const h = now.getHours() + now.getMinutes() / 60
  const [open, close] = HOURS[day]
  return h >= open && h < close
}

export function speciesIcon(species?: Species): string {
  return species === 'Gato' ? '🐱' : '🐶'
}

export function statusColor(status: AppointmentStatus): string {
  switch (status) {
    case 'confirmed': return 'bg-green-100 text-green-800'
    case 'pending': return 'bg-yellow-100 text-yellow-800'
    case 'cancelled': return 'bg-red-100 text-red-800'
    case 'completed': return 'bg-gray-100 text-gray-600'
    default: return 'bg-gray-100 text-gray-600'
  }
}
