// Run against the local mock preview only. No patient lookup or booking writes.
import assert from "node:assert/strict";

const port = Number(process.argv[2] ?? 3018);
const base = new URL("http://127.0.0.1:" + port);

async function read(path, params) {
  const url = new URL(path, base);
  url.search = new URLSearchParams(params).toString();
  const res = await fetch(url, { redirect: "error" });
  assert.equal(res.status, 200, path);
  return res.json();
}

for (const service of ["alternative-medicine", "smoking-cessation"]) {
  const page = await fetch(new URL("/services/" + service, base), { redirect: "error" });
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.ok(html.includes("/booking?service=" + service));
  assert.ok(html.includes("Consult with a Qualified Doctor"));
  assert.doesNotMatch(html, /nurse practitioner|\[CHECK\]/i);
}

const monday = new Date();
monday.setUTCDate(monday.getUTCDate() + (8 - monday.getUTCDay()));
for (const type of ["initial", "follow-up"]) {
  const query = { mode: "telehealth", service: "smoking-cessation", type };
  const { providers } = await read("/api/providers", query);
  assert.deepEqual(providers.map((p) => p.lastName), ["Goh"]);
  const { fee, slots } = await read("/api/slots", {
    ...query, date: monday.toISOString().slice(0, 10), providerId: providers[0].id,
  });
  assert.deepEqual(fee, { durationMinutes: 10, grossCents: type === "initial" ? 5900 : 4900 });
  assert.ok(slots.length > 1);
  assert.equal(Date.parse(slots[1].time) - Date.parse(slots[0].time), 600000);
}

console.log("Both service pages and smoking telehealth fees, provider and slots passed.");
