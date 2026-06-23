import { NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase-admin'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const date = searchParams.get('date')

  let query = adminDb.collection('appointments').orderBy('date').orderBy('time')
  if (date) query = query.where('date', '==', date) as any

  const snap = await query.get()
  const data = snap.docs.map(d => ({ id: d.id, ...d.data() }))
  return NextResponse.json(data)
}

export async function POST(req: Request) {
  const body = await req.json()
  const now = new Date().toISOString()
  const ref = await adminDb.collection('appointments').add({ ...body, createdAt: now, updatedAt: now })
  return NextResponse.json({ id: ref.id })
}

export async function PUT(req: Request) {
  const body = await req.json()
  const { id, ...data } = body
  await adminDb.collection('appointments').doc(id).update({ ...data, updatedAt: new Date().toISOString() })
  return NextResponse.json({ ok: true })
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 })
  await adminDb.collection('appointments').doc(id).delete()
  return NextResponse.json({ ok: true })
}
