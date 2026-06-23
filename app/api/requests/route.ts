import { NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase-admin'

export async function GET() {
  const snap = await adminDb.collection('requests').orderBy('submittedAt', 'desc').get()
  return NextResponse.json(snap.docs.map(d => ({ id: d.id, ...d.data() })))
}

export async function POST(req: Request) {
  const body = await req.json()
  const now = new Date().toISOString()
  const ref = await adminDb.collection('requests').add({ ...body, status: 'new', submittedAt: now, updatedAt: now })
  return NextResponse.json({ id: ref.id })
}

export async function PUT(req: Request) {
  const body = await req.json()
  const { id, ...data } = body
  await adminDb.collection('requests').doc(id).update({ ...data, updatedAt: new Date().toISOString() })
  return NextResponse.json({ ok: true })
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })
  await adminDb.collection('requests').doc(id).delete()
  return NextResponse.json({ ok: true })
}
