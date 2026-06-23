import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center" style={{ background: '#0F2A4A' }}>
      <div className="text-center p-8 max-w-lg">
        <div className="text-6xl mb-4">🐾</div>
        <h1 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: 'Georgia, serif' }}>
          The Dog Palace
        </h1>
        <p className="text-sm mb-8" style={{ color: '#8B9CC8', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
          Sistema de Citas · Tijuana
        </p>
        <div className="grid gap-4">
          <Link href="/display" className="block p-5 rounded-2xl text-left transition-all hover:scale-[1.02]"
            style={{ background: 'rgba(201,162,76,0.15)', border: '1px solid rgba(201,162,76,0.4)' }}>
            <div className="flex items-center gap-3">
              <span className="text-2xl">📺</span>
              <div>
                <div className="font-bold text-white">Pantalla del negocio</div>
                <div className="text-sm" style={{ color: '#8B9CC8' }}>
                  Vista en tiempo real · muéstrala en tu pantalla
                </div>
              </div>
            </div>
          </Link>
          <Link href="/admin" className="block p-5 rounded-2xl text-left transition-all hover:scale-[1.02]"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)' }}>
            <div className="flex items-center gap-3">
              <span className="text-2xl">🔐</span>
              <div>
                <div className="font-bold text-white">Panel de administración</div>
                <div className="text-sm" style={{ color: '#8B9CC8' }}>
                  Para tu asistente virtual · gestiona citas y solicitudes
                </div>
              </div>
            </div>
          </Link>
          <Link href="/book" className="block p-5 rounded-2xl text-left transition-all hover:scale-[1.02]"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)' }}>
            <div className="flex items-center gap-3">
              <span className="text-2xl">📋</span>
              <div>
                <div className="font-bold text-white">Formulario de clientes</div>
                <div className="text-sm" style={{ color: '#8B9CC8' }}>
                  Embed this on your website · customers request appointments
                </div>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </main>
  )
}
