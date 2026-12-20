// Local demo only: a fake MediRecords + Stripe so the booking flow runs end to end on a dev PC
// without touching Kindwell's real MediRecords or Stripe. Everything is in memory and made up.
//
//   node scripts/mock-services.mjs          (listens on http://localhost:4010)
//   .env.local: see scripts/mock.env.example
//
// GET /__state dumps everything the app sent, for checking payloads.
import http from 'node:http'
import crypto from 'node:crypto'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

const PORT = Number(process.env.MOCK_PORT ?? 4010)
const PDF_DIR = process.argv[2]
const APP_URL = process.env.MOCK_APP_URL ?? 'http://localhost:3017'
const WEBHOOK_SECRET = process.env.MOCK_WEBHOOK_SECRET ?? 'whsec_localdemo'

const PRACTICE = '00000000-0000-4000-8000-000000000000'
// Kindwell's practitioners as the live site lists them publicly (/api/providers): names and ids only.
const doctor = (id, titleCode, first, last) => ({ id, titleCode, firstName: first, lastName: last, status: 'Active' })
const providers = [
  doctor('520e6118-efa8-4dbf-b139-4c1515b438f4', '315890004', 'Kwan', 'Lee'),
  doctor('717e93e3-2412-4dcd-9b1f-92ed88b28c5e', '315890004', 'Jun Kuan Victor', 'Goh'),
  doctor('86fc8077-1200-4762-90c1-14692f093ab9', '315890000', 'Voraphol', 'Leewiraphat'),
  doctor('d36fa200-a89c-4f7c-8a28-3cc99f65af21', '315890003', 'Barb', 'Wager'),
]
// Made-up telehealth hours (face-to-face hours come from the live site). dayOfWeek: 2=Mon … 7=Sat, 8=Mon-Sat
const telehealthHours = {
  [providers[0].id]: [{ dayOfWeek: 3, startTime: '09:00', endTime: '13:00' }, { dayOfWeek: 6, startTime: '09:00', endTime: '13:00' }],
  [providers[1].id]: [{ dayOfWeek: 2, startTime: '13:00', endTime: '17:00' }, { dayOfWeek: 5, startTime: '13:00', endTime: '17:00' }],
  // Non-doctor accounts have no bookable sessions.
}
// Shown on the checkout page; the real names come from Kindwell's Stripe products
const productNames = {
  price_alt_th_init_20: 'Alternative Medicine · Telehealth · Initial consultation (20 min)',
  price_alt_f2f_init: 'Alternative Medicine · Face to Face · Initial consultation (20 min)',
  price_alt_th_fu: 'Alternative Medicine · Telehealth · Follow-up (10 min)',
  price_alt_f2f_fu: 'Alternative Medicine · Face to Face · Follow-up (10 min)',
  price_smk_th_init: 'Smoking Cessation · Telehealth · Initial consultation (10 min)',
  price_smk_th_fu: 'Smoking Cessation · Telehealth · Follow-up (10 min)',
  price_smk_f2f_init: 'Smoking Cessation · Initial consultation',
  price_smk_f2f_fu: 'Smoking Cessation · Follow-up',
}
const TYPE = (n) => `aaaaaaaa-0000-4000-8000-${String(n).padStart(12, "0")}`
// Same names and lengths as Kindwell's real MediRecords appointment types (read 8 Dec); ids match scripts/demo.env
const appointmentTypes = [
  [1, 'Initial Consultation (Alternative Medicine) TELEHEALTH', 10], [2, 'Initial Consultation (Alternative Medicine) TELEHEALTH', 15],
  [3, 'Initial Consultation (Alternative Medicine) TELEHEALTH', 20], [4, 'Initial Consultation (Alternative Medicine) FACE TO FACE', 20],
  [5, 'Initial Consultation (Smoking Cessation) FACE TO FACE', 10], [6, 'Review Consultation (Alternative Medicine) TELEHEALTH', 10],
  [7, 'Review Consultation (Alternative Medicine) FACE TO FACE', 10], [8, 'Review Consultation (Smoking Cessation) FACE TO FACE', 10],
  [9, 'Initial Consultation (Smoking Cessation) TELEHEALTH', 10],
  [10, 'Review Consultation (Smoking Cessation) TELEHEALTH', 10],
].map(([n, name, min]) => ({ id: TYPE(n), name, duration: `${min} minutes`, activeStatus: 1 }))
// How Kindwell would set doctors up in MediRecords: types a doctor's sessions exclude.
// Dr Kwan Lee: telehealth only, 10-minute consults. Dr Goh: 20-minute new patients.
const excludedTypes = {
  '520e6118-efa8-4dbf-b139-4c1515b438f4': [2, 3, 4, 5, 7, 8, 9, 10].map(TYPE),
  '717e93e3-2412-4dcd-9b1f-92ed88b28c5e': [1, 2].map(TYPE),
}
const RETURNING = { id: '22222222-2222-4222-8222-000000000001', email: 'returning.test@example.com', mobile: '0400000099' }

const prices = {
  price_alt_th_init_10: 8900, price_alt_th_init_15: 8900, price_alt_th_init_20: 8900,
  price_alt_f2f_init: 11900, price_alt_th_fu: 5900, price_alt_f2f_fu: 5900,
  price_smk_th_init: 5900, price_smk_th_fu: 4900,
  price_smk_f2f_init: 5900, price_smk_f2f_fu: 4900,
}

const state = {
  patients: [{ id: RETURNING.id, firstName: 'Jamie', lastName: 'Taylor', email: RETURNING.email, mobilePhone: RETURNING.mobile }],
  appointments: [{id:crypto.randomUUID(),practiceId:PRACTICE,patientId:RETURNING.id,appointmentTypeId:TYPE(9),scheduleTime:'2026-10-05T13:00',appointmentStatus:7,providerId:providers[1].id,notes:null},
    { id: crypto.randomUUID(), practiceId: PRACTICE, patientId: RETURNING.id, appointmentTypeId: TYPE(4), scheduleTime: '2026-10-01T10:00', appointmentStatus: 7, providerId: providers[0].id, notes: null }],
  settings: [], addresses: [], relationships: [], correspondence: [], sessions: [], requests: [],
}

// The app reaches this page through its /mock-checkout rewrite, so links back to it drop the host
const relative = (u) => { try { const x = new URL(u); return x.pathname + x.search } catch { return '/' } }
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
      ? { fileName, contentType: /Content-Type: (.+)/i.exec(head)?.[1]?.trim(), bytes: Buffer.byteLength(value, 'latin1'), data: Buffer.from(value, 'latin1') }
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

// Laid out like Stripe Checkout in test mode, so the demo shows roughly what patients will see.
// Nothing typed here goes anywhere: the only action is the Pay button, which fires the fake webhook.
const checkoutPage = (s) => {
  const amt = `A$${(s.amount_total / 100).toFixed(2)}`
  const field = (label, value, extra = '') => `<label style="display:block;font-size:13px;color:#30313d;margin:14px 0 6px">${label}</label>
    <input readonly value="${value}" style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #e0e0e6;border-radius:6px;font-size:15px;color:#30313d;background:#fff${extra}">`
  return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Kindwell Clinic</title>
<body style="margin:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1a1a1a">
<div style="display:flex;flex-wrap:wrap;min-height:100vh">
  <div style="flex:1 1 380px;background:#fafafa;padding:48px 40px;box-sizing:border-box;display:flex;justify-content:flex-end">
    <div style="width:100%;max-width:380px">
      <a href="${relative(s.cancel_url)}" style="color:#1a1a1a;text-decoration:none;font-size:15px;font-weight:600">&larr;&nbsp; Kindwell Clinic</a>
      <span style="margin-left:8px;background:#ffde92;color:#a8550d;font-size:11px;font-weight:700;padding:2px 6px;border-radius:4px">TEST MODE</span>
      <p style="color:#6d6e78;margin:40px 0 4px;font-size:15px">${s.product}</p>
      <p style="font-size:36px;font-weight:600;margin:0">${amt}</p>
      <div style="margin-top:36px;border-top:1px solid #e6e6e6;padding-top:16px;display:flex;justify-content:space-between;font-size:14px"><span>${s.product}<br><span style="color:#6d6e78">Qty 1</span></span><span>${amt}</span></div>
      <div style="margin-top:16px;border-top:1px solid #e6e6e6;padding-top:16px;display:flex;justify-content:space-between;font-weight:600"><span>Total due</span><span>${amt}</span></div>
    </div>
  </div>
  <div style="flex:1 1 380px;padding:48px 40px;box-sizing:border-box">
    <form method="post" action="${s.id}/pay" style="max-width:380px">
      <h3 style="font-size:20px;font-weight:600;margin:0 0 4px">Pay with card</h3>
      ${field('Email', 'demo@example.com')}
      ${field('Card information', '4242 4242 4242 4242', ';border-radius:6px 6px 0 0')}
      <div style="display:flex"><input readonly value="12 / 34" style="flex:1;padding:10px 12px;border:1px solid #e0e0e6;border-top:0;border-radius:0 0 0 6px;font-size:15px"><input readonly value="123" style="flex:1;padding:10px 12px;border:1px solid #e0e0e6;border-top:0;border-left:0;border-radius:0 0 6px 0;font-size:15px"></div>
      ${field('Cardholder name', 'Test Newpatient')}
      ${field('Country or region', 'Australia')}
      <button style="margin-top:24px;width:100%;padding:13px;font-size:16px;font-weight:600;background:#0074d4;color:#fff;border:0;border-radius:6px;cursor:pointer">Pay ${amt}</button>
      <p style="text-align:center;color:#a3acb9;font-size:12px;margin-top:28px">Powered by <b>stripe</b> &nbsp;|&nbsp; Terms &nbsp; Privacy</p>
      <p style="text-align:center;color:#a3acb9;font-size:11px">Local demo: no card is charged. Stripe's public test card is shown.</p>
    </form>
  </div>
</div></body>`
}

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
    const priceId = form.get('line_items[0][price]')
    const session = { id, object: 'checkout.session', url: `/mock-checkout/${id}`, payment_intent: `pi_test_${id.slice(8)}`, metadata, success_url: form.get('success_url'), cancel_url: form.get('cancel_url'), amount_total: prices[priceId] ?? 0, product: productNames[priceId] ?? 'Consultation' }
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
    res.writeHead(303, { Location: relative(s.success_url.replace('{CHECKOUT_SESSION_ID}', s.id)) }); return res.end()
  }

  // ── MediRecords ───────────────────────────────────────────────────────────
  if (path.endsWith('/providers')) return json(res, 200, { data: providers })
  if (path.endsWith('/regular-sessions')) {
    const userId = url.searchParams.get('userId')
    const hours = userId ? telehealthHours[userId] ?? [] : Object.values(telehealthHours).flat()
    return json(res, 200, { data: hours.map(h => ({ id: crypto.randomUUID(), userId, ...h, startDate: '2026-01-01', endDate: '2027-12-31', excludedTypes: (excludedTypes[userId] ?? []).map(id => ({ id })) })) })
  }
  if (path.endsWith('/appointment-types')) return json(res, 200, { data: appointmentTypes })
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
  if ((m = path.match(/^\/v1\/patients\/([0-9a-f-]{36})$/)) && req.method === 'GET') {
    const p = state.patients.find(x => x.id === m[1])
    return p ? json(res, 200, p) : json(res, 404, { error: 'not found' })
  }
  if ((m = path.match(/^\/v1\/patients\/([0-9a-f-]{36})$/)) && req.method === 'DELETE') {
    state.patients = state.patients.filter(p => p.id !== m[1])
    return json(res, 200, { message: 'deleted' })
  }
  if ((m = path.match(/^\/v1\/upload\/patients\/([0-9a-f-]{36})\/correspondences\/inbounds$/)) && req.method === 'POST') {
    const file = body.attachment
    if (file?.data) {
      // Optional: also drop the uploaded PDF in a folder (node scripts/mock-services.mjs <folder>) to see what MediRecords would get
      if (PDF_DIR) {
        const out = join(PDF_DIR, `${new Date().toISOString().slice(0, 19).replace(/:/g, '-')} ${file.fileName}`)
        writeFileSync(out, file.data)
        console.log(`saved uploaded PDF to ${out}`)
      }
      delete file.data
    }
    const rec = { id: crypto.randomUUID(), ...body }
    state.correspondence.push(rec)
    return json(res, 201, { ...rec, attachment: undefined, attachmentUrl: 'mock://attachment.pdf' })
  }

  if (path === '/__state') return json(res, 200, state)
  json(res, 404, { error: `mock: no route for ${req.method} ${path}` })
})

server.listen(PORT, process.env.MOCK_HOST, () => console.log(`mock MediRecords + Stripe on http://localhost:${PORT}`))
