import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'The Dog Palace – Admin',
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen" style={{ background: '#F8F7FC' }}>{children}</div>
}
