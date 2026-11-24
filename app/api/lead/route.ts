/**
 * Receives the brand pages' quote form (/brands/api/lead). Each lead is emailed through Resend and sent to the
 * same Zapier webhook as the area pages, which creates the client and request in City & Suburban's Jobber account.
 * It sits under /brands/ so the Cloudflare Worker forwards it to this app; it is the one /brands/api/* path the
 * Worker lets through. Copied from the area pages app (web/src/app/service-area/api/lead/route.ts).
 *
 * Vercel environment variables:
 * - Email: RESEND_API_KEY, LEAD_FROM_EMAIL (a sender on a domain verified in Resend) and
 *   LEAD_NOTIFICATION_EMAIL (one address, or several separated by commas)
 * - Jobber: LEAD_WEBHOOK_URL (the Zapier "Catch Hook" address)
 * Either one is enough to accept a lead; the visitor is told it was sent if at least one delivery worked.
 */
import { randomUUID } from 'node:crypto'

const fields = ['name', 'phone', 'email', 'street', 'building', 'issue', 'message', 'brand', 'service', 'model', 'city', 'form', 'page'] as const
type Lead = Record<(typeof fields)[number], string>

const resendEndpoint = 'https://api.resend.com/emails'
const siteUrl = 'https://citysuburbanheating.com'

// Ignores empty values and unfilled template placeholders such as "PASTE_KEY_HERE"
function configured(value: string | undefined) {
  return value && !/^(PASTE_|your_)/i.test(value.trim()) ? value.trim() : ''
}

// One line of plain text, without control characters, at most 1,000 characters
function cleanField(value: unknown) {
  return String(value ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 1000)
}

function recipients(value: string) {
  return value.split(',').map((email) => email.trim()).filter((email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)).slice(0, 50)
}

function webhookUrl(value: string) {
  try {
    return new URL(value).protocol === 'https:' ? value : ''
  } catch {
    return ''
  }
}

function leadEmail(lead: Lead, submitted: Date) {
  const where = lead.brand ? `: ${lead.brand} ${lead.service}`.trimEnd() : ''
  const subject = `New brand page lead${where}${lead.form ? ` (${lead.form})` : ''}`.slice(0, 200)
  const text = [
    'New request from a brand page',
    '',
    `Name: ${lead.name || 'Not provided'}`,
    `Phone: ${lead.phone}`,
    `Email: ${lead.email}`,
    `Street or cross streets: ${lead.street || 'Not provided'}`,
    `Building type: ${lead.building || 'Not provided'}`,
    `What's happening: ${lead.issue || 'Not provided'}`,
    `Message: ${lead.message || 'Not provided'}`,
    `Brand: ${lead.brand || 'Not provided'}`,
    `Service: ${lead.service || 'Not provided'}`,
    `Model: ${lead.model || 'Not provided'}`,
    `City: ${lead.city || 'Chicago'}`,
    `Form: ${lead.form || 'Not provided'}`,
    `Page: ${lead.page || 'Not provided'}`,
    `Submitted (UTC): ${submitted.toISOString()}`,
  ].join('\n')
  return { subject, text }
}

// The fields Zapier maps into Jobber. Same names as the service pages send, so one Zap serves both.
function zapierLead(lead: Lead, submitted: Date) {
  const [firstName = '', ...rest] = lead.name.split(' ')
  return {
    source: 'Brand page',
    // Jobber's request title is "service - area": the brand and service, then Chicago
    service: [lead.brand, lead.service].filter(Boolean).join(' ') || 'HVAC service',
    area: 'Chicago',
    model: lead.model,
    city: lead.city || 'Chicago',
    form: lead.form,
    page_url: lead.page.startsWith('/') ? `${siteUrl}${lead.page}` : lead.page,
    first_name: firstName,
    last_name: rest.join(' '),
    full_name: lead.name,
    phone: lead.phone,
    email: lead.email,
    street: lead.street,
    building_type: lead.building,
    issue: lead.issue,
    message: lead.message,
    submitted_at: submitted.toISOString(),
  }
}

async function sendEmail(lead: Lead, submitted: Date, apiKey: string, from: string, to: string[]) {
  const { subject, text } = leadEmail(lead, submitted)
  try {
    const response = await fetch(resendEndpoint, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${apiKey}`,
        'content-type': 'application/json',
        'Idempotency-Key': `brand-lead/${randomUUID()}`,
      },
      body: JSON.stringify({ from, to, subject, text }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
    })
    if (!response.ok) console.error('Resend lead delivery failed', { status: response.status })
    return response.ok
  } catch (error: unknown) {
    console.error('Resend lead delivery request failed', { error: error instanceof Error ? error.name : 'UnknownError' })
    return false
  }
}

async function sendToZapier(lead: Lead, submitted: Date, url: string) {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(zapierLead(lead, submitted)),
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
    })
    if (!response.ok) console.error('Zapier lead delivery failed', { status: response.status })
    return response.ok
  } catch (error: unknown) {
    console.error('Zapier lead delivery request failed', { error: error instanceof Error ? error.name : 'UnknownError' })
    return false
  }
}

export async function POST(request: Request) {
  const payload = (await request.json().catch(() => null)) as Record<string, unknown> | null
  // "website" is a hidden field people never see; a value there means a bot filled the form
  if (!payload || payload.website) return Response.json({ ok: true })

  const lead = Object.fromEntries(fields.map((field) => [field, cleanField(payload[field])])) as Lead
  if (lead.phone.replace(/\D/g, '').length < 10) {
    return Response.json({ message: 'A valid phone number is required' }, { status: 400 })
  }
  // Jobber (through Zapier) needs an email to create the client, so the forms require one
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) {
    return Response.json({ message: 'A valid email is required' }, { status: 400 })
  }

  const apiKey = configured(process.env.RESEND_API_KEY)
  const from = configured(process.env.LEAD_FROM_EMAIL)
  const to = recipients(configured(process.env.LEAD_NOTIFICATION_EMAIL))
  const hook = webhookUrl(configured(process.env.LEAD_WEBHOOK_URL))
  const emailReady = Boolean(apiKey && from && to.length)
  if (!emailReady && !hook) {
    console.error('Lead delivery is not configured')
    return Response.json({ message: 'Lead delivery is not configured' }, { status: 503 })
  }

  const submitted = new Date()
  const results = await Promise.all([
    emailReady ? sendEmail(lead, submitted, apiKey, from, to) : false,
    hook ? sendToZapier(lead, submitted, hook) : false,
  ])
  if (!results.some(Boolean)) return Response.json({ message: 'Lead delivery failed' }, { status: 502 })
  return Response.json({ ok: true })
}

// Delivery check for QC (npm run check:leads): says only whether each route is set up, never a value.
export function GET() {
  const email = Boolean(configured(process.env.RESEND_API_KEY) && configured(process.env.LEAD_FROM_EMAIL) && recipients(configured(process.env.LEAD_NOTIFICATION_EMAIL)).length)
  const jobber = Boolean(webhookUrl(configured(process.env.LEAD_WEBHOOK_URL)))
  return Response.json({ email, jobber, ready: email || jobber }, { headers: { 'cache-control': 'no-store' } })
}
