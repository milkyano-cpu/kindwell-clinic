// Local demo only: a fake MediRecords + Stripe so the booking flow runs end to end on a dev PC
// without touching Kindwell's real MediRecords or Stripe. Everything is in memory and made up.
//
//   node scripts/mock-services.mjs          (listens on http://localhost:4010)
//   .env.local: see scripts/mock.env.example
//
// GET /__state dumps everything the app sent, for checking payloads.
import http from 'node:http'
import crypto from 'node:crypto'

const PORT = Number(process.env.MOCK_PORT ?? 4010)
const APP_URL = process.env.MOCK_APP_URL ?? 'http://localhost:3017'
const WEBHOOK_SECRET = process.env.MOCK_WEBHOOK_SECRET ?? 'whsec_localdemo'

const PRACTICE = '00000000-0000-4000-8000-000000000000'
const doctor = (n, first, last) => ({ id: `11111111-1111-4111-8111-00000000000${n}`, titleCode: '315890004', firstName: first, lastName: last, status: 'Active' })
const providers = [
  doctor(1, 'Test', 'Alpha'),
  doctor(2, 'Test', 'Beta (telehealth only)'),
  doctor(3, 'Test', 'Gamma'),
]
const TYPE = (n) => `aaaaaaaa-0000-4000-8000-00000000000${n}`
const RETURNING = { id: '22222222-2222-4222-8222-000000000001', email: 'returning.test@example.com', mobile: '0400000099' }

const prices = {
  price_alt_th_init_10: 5900, price_alt_th_init_15: 7900, price_alt_th_init_20: 8900,
  price_alt_f2f_init: 11900, price_alt_th_fu: 5900, price_alt_f2f_fu: 5900,
  price_smk_f2f_init: 5900, price_smk_f2f_fu: 4900,
}

const state = {
  patients: [{ id: RETURNING.id, firstName: '_TEST_Returning', lastName: '_TEST_Patient', email: RETURNING.email, mobilePhone: RETURNING.mobile }],
  appointments: [{ id: crypto.randomUUID(), practiceId: PRACTICE, patientId: RETURNING.id, appointmentTypeId: TYPE(4), scheduleTime: '2026-10-01T10:00', appointmentStatus: 7, providerId: providers[0].id, notes: null }],
  settings: [], addresses: [], relationships: [], correspondence: [], sessions: [], requests: [],
}

const json = (res, status, body) => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)) }
const readBody = (req) => new Promise((resolve) => { const chunks = []; req.on('data', c => chunks.push(c)); req.on('end', () => resolve(Buffer.concat(chunks))) })

// Minimal multipart reader: text fields as strings, files as { fileName, contentType, bytes }
function parseMultipart(buf, contentType) {
  const boundary = contentType.split('boundary=')[1]
  const out = {}
  for (const part of buf.toString('latin1').split(`--${boundary}`)) {
    const [head, ...rest] = part.split('\r\n\r\n')
    const name = /name="([^"]+)"/.exec(head)?.[1]
    if (!name) continue
    const value = rest.join('\r\n\r\n').replace(/\r\n$/, '')
    const fileName = /filename="([^"]*)"/.exec(head)?.[1]
    out[name] = fileName !== undefined
      ? { fileName, contentType: /Content-Type: (.+)/i.exec(head)?.[1]?.trim(), bytes: Buffer.byteLength(value, 'latin1') }
      : value
  }
  return out
}

async function sendCheckoutWebhook(session) {
  const payload = JSON.stringify({ id: `evt_${crypto.randomUUID()}`, object: 'event', type: 'checkout.session.completed', data: { object: { ...session, payment_status: 'paid', status: 'complete' } } })
  const t = Math.floor(Date.now() / 1000)
  const v1 = crypto.createHmac('sha256', WEBHOOK_SECRET).update(`${t}.${payload}`).digest('hex')
  const res = await fetch(`${APP_URL}/api/webhooks/stripe`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Stripe-Signature': `t=${t},v1=${v1}` }, body: payload })
  return res.status
}

const checkoutPage = (s) => `<!doctype html><meta charset="utf-8"><title>Mock Stripe Checkout</title>
<body style="font-family:system-ui;max-width:420px;margin:60px auto;text-align:center">
<p style="background:#fff3cd;padding:8px;border-radius:6px">LOCAL TEST CHECKOUT. Not Stripe, no money moves.</p>
<h2>Kindwell Clinic</h2><p style="font-size:32px;margin:8px 0">$${(s.amount_total / 100).toFixed(2)}</p>
<form method="post" action="/checkout/${s.id}/pay"><button style="padding:14px 40px;font-size:16px;background:#635bff;color:#fff;border:0;border-radius:6px">Pay (test)</button></form></body>`

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`)
  const path = url.pathname
  const raw = await readBody(req)
  const ct = req.headers['content-type'] ?? ''
  const body = ct.includes('application/json') && raw.length ? JSON.parse(raw.toString()) : ct.includes('multipart') ? parseMultipart(raw, ct) : raw.toString()
  if (path !== '/__state') state.requests.push({ at: new Date().toISOString(), method: req.method, path: path + url.search, body })
  let m

  // ── Stripe ────────────────────────────────────────────────────────────────
  if ((m = path.match(/^\/v1\/prices\/([^/]+)$/))) {
    const amount = prices[m[1]]
    return amount ? json(res, 200, { id: m[1], object: 'price', unit_amount: amount, currency: 'aud' }) : json(res, 404, { error: { message: `No such price: ${m[1]}` } })
  }
  if (path === '/v1/checkout/sessions' && req.method === 'POST') {
    const form = new URLSearchParams(body)
    const metadata = {}
    for (const [k, v] of form) if (k.startsWith('metadata[')) metadata[k.slice(9, -1)] = v
    const id = `cs_test_${crypto.randomBytes(8).toString('hex')}`
    const session = { id, object: 'checkout.session', url: `http://localhost:${PORT}/checkout/${id}`, payment_intent: `pi_test_${id.slice(8)}`, metadata, success_url: form.get('success_url'), amount_total: prices[form.get('line_items[0][price]')] ?? 0 }
    state.sessions.push(session)
    return json(res, 200, session)
  }
  if ((m = path.match(/^\/checkout\/([^/]+)$/))) {
    const s = state.sessions.find(x => x.id === m[1])
    if (!s) return json(res, 404, { error: 'unknown session' })
    res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end(checkoutPage(s))
  }
  if ((m = path.match(/^\/checkout\/([^/]+)\/pay$/)) && req.method === 'POST') {
    const s = state.sessions.find(x => x.id === m[1])
    if (!s) return json(res, 404, { error: 'unknown session' })
    s.webhookStatus = await sendCheckoutWebhook(s)
    res.writeHead(303, { Location: s.success_url.replace('{CHECKOUT_SESSION_ID}', s.id) }); return res.end()
  }

  // ── MediRecords ───────────────────────────────────────────────────────────
  if (path.endsWith('/providers')) return json(res, 200, { data: providers })
  if (path.endsWith('/regular-sessions')) {
    const userId = url.searchParams.get('userId')
    return json(res, 200, { data: [{ id: crypto.randomUUID(), userId, dayOfWeek: 8, startTime: '09:00', endTime: '17:00', startDate: '2026-01-01', endDate: '2027-12-31' }] })
  }
  if (path.endsWith('/appointment-types')) return json(res, 200, { data: [] })
  if (path === `/v1/practices/${PRACTICE}/appointments` && req.method === 'GET') {
    const q = url.searchParams
    const data = state.appointments.filter(a =>
      (!q.get('patientId') || a.patientId === q.get('patientId')) &&
      (!q.get('appointmentStatus') || String(a.appointmentStatus) === q.get('appointmentStatus')) &&
      (!q.get('providerId') || a.providerId === q.get('providerId')) &&
      (!q.get('appointmentDateRangeStart') || a.scheduleTime >= q.get('appointmentDateRangeStart')) &&
      (!q.get('appointmentDateRangeEnd') || a.scheduleTime <= q.get('appointmentDateRangeEnd')))
    return json(res, 200, { data })
  }
  if (path === `/v1/practices/${PRACTICE}/appointments` && req.method === 'POST') {
    const appt = { id: crypto.randomUUID(), practiceId: PRACTICE, ...body }
    state.appointments.push(appt)
    return json(res, 201, appt)
  }
  if ((m = path.match(/\/appointments\/([0-9a-f-]{36})$/))) {
    const i = state.appointments.findIndex(a => a.id === m[1])
    if (i < 0) return json(res, 404, { error: 'not found' })
    if (req.method === 'GET') return json(res, 200, state.appointments[i])
    if (req.method === 'PUT') { state.appointments[i] = { ...state.appointments[i], ...body }; return json(res, 200, state.appointments[i]) }
    if (req.method === 'DELETE') { state.appointments.splice(i, 1); return json(res, 200, { message: 'deleted' }) }
  }
  if (path === '/v1/patients/exist') {
    const email = url.searchParams.get('email'), mobile = url.searchParams.get('mobileNumber')
    return json(res, 200, state.patients.filter(p => (email && p.email === email) || (mobile && p.mobilePhone === mobile)).map(p => ({ id: p.id })))
  }
  if (path === '/v2/patients' && req.method === 'POST') {
    const p = { id: crypto.randomUUID(), ...body }
    state.patients.push(p)
    return json(res, 201, p)
  }
  if ((m = path.match(/^\/v1\/patients\/([0-9a-f-]{36})\/(addresses|relationships|settings)$/)) && req.method === 'POST') {
    const rec = { id: crypto.randomUUID(), patientId: m[1], ...body }
    state[m[2]].push(rec)
    return json(res, 201, rec)
  }
  if ((m = path.match(/^\/v1\/patients\/([0-9a-f-]{36})$/)) && req.method === 'DELETE') {
    state.patients = state.patients.filter(p => p.id !== m[1])
    return json(res, 200, { message: 'deleted' })
  }
  if ((m = path.match(/^\/v1\/upload\/patients\/([0-9a-f-]{36})\/correspondences\/inbounds$/)) && req.method === 'POST') {
    const rec = { id: crypto.randomUUID(), ...body }
    state.correspondence.push(rec)
    return json(res, 201, { ...rec, attachment: undefined, attachmentUrl: 'mock://attachment.pdf' })
  }

  if (path === '/__state') return json(res, 200, state)
  json(res, 404, { error: `mock: no route for ${req.method} ${path}` })
})

server.listen(PORT, () => console.log(`mock MediRecords + Stripe on http://localhost:${PORT}`))
