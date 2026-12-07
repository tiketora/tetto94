import { after, NextResponse } from 'next/server'
import { timingSafeEqual } from 'node:crypto'
import { Resend } from 'resend'
import { db } from '@/lib/db'
import { contactLog } from '@/lib/db/schema'
import { buildContactEmailHtml, buildContactEmailText } from '@/lib/email-template'

type Column = { column_id?: string; column_name?: string; string_value?: string }

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a)
  const y = Buffer.from(b)
  return x.length === y.length && timingSafeEqual(x, y)
}

function pick(columns: Column[], ids: string[]): string {
  const hit = columns.find((c) => ids.includes((c.column_id ?? '').toUpperCase()))
  return (hit?.string_value ?? '').trim().slice(0, 200)
}

export async function POST(req: Request) {
  const secret = process.env.GOOGLE_LEAD_KEY
  if (!secret) {
    console.error('[google-lead] GOOGLE_LEAD_KEY is not configured.')
    return NextResponse.json({ error: 'Not configured' }, { status: 500 })
  }

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const provided = typeof body.google_key === 'string' ? body.google_key : ''
  if (!provided || !safeEqual(provided, secret)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const columns = (Array.isArray(body.user_column_data) ? body.user_column_data : []) as Column[]
  const fullName = pick(columns, ['FULL_NAME'])
  const first = pick(columns, ['FIRST_NAME'])
  const last = pick(columns, ['LAST_NAME'])
  const nome = (first || fullName.split(' ')[0] || '').slice(0, 80)
  const cognome = (last || fullName.split(' ').slice(1).join(' ')).slice(0, 80)
  const telefono = pick(columns, ['PHONE_NUMBER'])
  const provincia = pick(columns, ['REGION', 'CITY', 'PROVINCE'])
  const gclid = typeof body.gcl_id === 'string' ? body.gcl_id.slice(0, 300) : ''

  if (!nome || !telefono) {
    return NextResponse.json({ error: 'Missing name or phone' }, { status: 400 })
  }
  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json({ error: 'Email not configured' }, { status: 500 })
  }

  const data = { nome, cognome, telefono, citta: '', servizio: 'Google Ads Lead Form', messaggio: '', bisogno: '', provincia, gclid }
  const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
    from: 'Tetto94 <noreply@tetto94.it>',
    to: ['info@tetto94.it'],
    subject: `Nuova richiesta da ${nome} ${cognome} – Google Ads`,
    html: buildContactEmailHtml(data),
    text: buildContactEmailText(data),
  })
  if (error) {
    console.error('[google-lead] Resend error:', error)
    return NextResponse.json({ error: 'Send failed' }, { status: 500 })
  }

  after(async () => {
    try {
      await db.insert(contactLog).values({
        channel: 'form',
        status: 'nuovo',
        citta: provincia || null,
        servizio: 'Google Ads Lead Form',
        contactName: `${nome} ${cognome}`.trim(),
        contactValue: telefono,
        notes: [provincia && `Provincia: ${provincia}`, gclid && `GCLID: ${gclid}`].filter(Boolean).join(' | ') || null,
      })
    } catch (e) {
      console.error('[google-lead] Failed to log lead:', e)
    }
  })

  return NextResponse.json({ success: true })
}
