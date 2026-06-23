import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'The Dog Palace – Pantalla',
}

export default function DisplayLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen" style={{ background: '#0F2A4A' }}>{children}</div>
}
