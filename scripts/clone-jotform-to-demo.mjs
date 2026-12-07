// Demo only: copy one of Kindwell's Jotform intake forms into our own dummy Jotform account, plus the hidden
// bookingRef field the booking site needs, so testers can submit the demo without touching Kindwell's real form.
// Reads Kindwell's form with their key (read-only) and creates the copy with the dummy account's key.
//
//   JOTFORM_SRC_KEY=<kindwell key> JOTFORM_DST_KEY=<dummy key> node scripts/clone-jotform-to-demo.mjs <sourceFormId>
//
// Re-run it whenever Kindwell changes a form; it prints the new form id for scripts/demo.env.
const [srcId] = process.argv.slice(2)
const { JOTFORM_SRC_KEY: src, JOTFORM_DST_KEY: dst } = process.env
if (!srcId || !src || !dst) throw new Error('usage: JOTFORM_SRC_KEY=.. JOTFORM_DST_KEY=.. node scripts/clone-jotform-to-demo.mjs <formId>')

const api = async (key, path, init) => {
  const res = await fetch(`https://api.jotform.com${path}`, { ...init, headers: { APIKEY: key, ...init?.headers } })
  const body = await res.json()
  if (body.responseCode !== 200) throw new Error(`${path}: ${body.responseCode} ${body.message}`)
  return body.content
}

const questions = await api(src, `/form/${srcId}/questions`)
const props = await api(src, `/form/${srcId}/properties`)

const lastId = Math.max(...Object.keys(questions).map(Number))
const lastOrder = Math.max(...Object.values(questions).map((q) => Number(q.order) || 0))
questions[lastId + 1] = {
  type: 'control_textbox', text: 'Booking reference', name: 'bookingRef', hidden: 'Yes', order: String(lastOrder + 1),
}

// Look and wording only; account, imported-PDF and submission settings stay behind
const KEEP = ['styles', 'font', 'fontcolor', 'fontsize', 'formWidth', 'labelWidth', 'pageColor', 'background', 'alignment',
  'themeID', 'defaultTheme', 'lineSpacing', 'highlightLine', 'responsive', 'thanktext', 'showProgressBar', 'errorNavigation',
  'optioncolor', 'styleJSON']
const properties = Object.fromEntries(KEEP.filter((k) => props[k] != null).map((k) => [k, props[k]]))
properties.title = `TEST copy: ${props.title} (Milkyano demo)`

const created = await api(dst, '/user/forms', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ questions, properties }),
})
const id = created.id ?? created[0]?.id
console.log(`${props.title} -> ${id}  https://form.jotform.com/${id}`)
