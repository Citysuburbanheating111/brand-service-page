// Tests the quote form endpoint (app/api/lead/route.ts) and the Worker rules (cloudflare/worker.js).
// No network: Resend, Zapier and the Vercel origin are replaced with fakes, so no real lead is ever sent.
// Run: node --experimental-strip-types scripts/test-lead.mjs
import assert from 'node:assert/strict'

const HOOK = 'https://hooks.zapier.example/catch/test'
const sent = []
let zapier = 200
globalThis.fetch = async (input, init = {}) => {
  const url = typeof input === 'string' ? input : input.url
  sent.push({url, init, request: typeof input === 'string' ? null : input})
  if (url === HOOK) return new Response('{}', {status: zapier})
  if (url.startsWith('https://api.resend.com')) return new Response('{}', {status: 200})
  if (url.endsWith('/robots.txt')) return new Response('User-agent: *\nDisallow:\n', {status: 200})
  return new Response('origin', {status: 200, headers: {'set-cookie': 'a=b', location: 'https://city-suburban-brand-pages.vercel.app/brands/carrier/'}})
}
console.error = () => {}
let passed = 0
const test = async (name, fn) => { sent.length = 0; await fn(); passed++; console.log(`ok - ${name}`) }

const {POST, GET} = await import('../app/api/lead/route.ts')
const lead = (body) => new Request('https://x.vercel.app/brands/api/lead/', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(body)})
const good = {name: 'Test Person', phone: '(773) 555-0100', email: 'test@example.com', brand: 'Carrier', service: 'Furnace repair', model: 'Infinity 98', form: 'Brand page quote form', page: '/brands/carrier/furnace-repair-chicago/'}

process.env.LEAD_WEBHOOK_URL = ''
await test('no delivery set up: 503, nothing sent', async () => { assert.equal((await POST(lead(good))).status, 503); assert.equal(sent.length, 0) })
process.env.LEAD_WEBHOOK_URL = HOOK
await test('short phone: 400', async () => assert.equal((await POST(lead({...good, phone: '123'}))).status, 400))
await test('no email: 400 (Jobber needs one)', async () => assert.equal((await POST(lead({...good, email: ''}))).status, 400))
await test('honeypot filled: 200 and nothing sent', async () => { assert.equal((await POST(lead({...good, website: 'spam'}))).status, 200); assert.equal(sent.length, 0) })
await test('good lead: 200, Zapier gets brand, service and Chicago', async () => {
  assert.equal((await POST(lead(good))).status, 200)
  const body = JSON.parse(sent.find((s) => s.url === HOOK).init.body)
  assert.equal(body.source, 'Brand page'); assert.equal(body.service, 'Carrier Furnace repair'); assert.equal(body.area, 'Chicago'); assert.equal(body.model, 'Infinity 98')
  assert.equal(body.page_url, 'https://citysuburbanheating.com/brands/carrier/furnace-repair-chicago/')
})
zapier = 500
await test('Zapier down and no email: 502', async () => assert.equal((await POST(lead(good))).status, 502))
await test('GET reports only yes/no', async () => { const j = await (await GET()).json(); assert.deepEqual(Object.keys(j).sort(), ['email', 'jobber', 'ready']) })

const worker = (await import('../cloudflare/worker.js')).default
const at = (path, init) => worker.fetch(new Request(`https://citysuburbanheating.com${path}`, init))
await test('Worker: /brandsxyz goes to WordPress unchanged', async () => { await at('/brandsxyz'); assert.equal(sent[0].request.url, 'https://citysuburbanheating.com/brandsxyz') })
await test('Worker: a page goes to Vercel with x-hc-proxy, no cookies, live Location', async () => {
  const res = await at('/brands/carrier/', {headers: {cookie: 'wp=1'}})
  const h = sent[0].init.headers
  assert.equal(sent[0].url, 'https://city-suburban-brand-pages.vercel.app/brands/carrier/')
  assert.equal(h.get('x-hc-proxy'), 'brands'); assert.equal(h.get('x-forwarded-host'), 'citysuburbanheating.com'); assert.equal(h.get('cookie'), null)
  assert.equal(res.headers.get('set-cookie'), null); assert.equal(res.headers.get('location'), 'https://citysuburbanheating.com/brands/carrier/')
})
await test('Worker: /brands/studio redirects to Vercel', async () => { const r = await at('/brands/studio/'); assert.equal(r.status, 302); assert.match(r.headers.get('location'), /vercel\.app\/brands\/studio\//) })
await test('Worker: /brands/api/* is 404 except the lead form', async () => {
  assert.equal((await at('/brands/api/revalidate/', {method: 'POST'})).status, 404)
  assert.equal((await at('/brands/api/draft-mode/enable/')).status, 404)
  assert.equal((await at('/brands/api/lead/', {method: 'POST', body: '{}'})).status, 200)
})
await test('Worker: robots.txt gets the brands sitemap line', async () => assert.match(await (await at('/robots.txt')).text(), /Sitemap: https:\/\/citysuburbanheating\.com\/brands\/sitemap\.xml/))
console.log(`\n${passed} passed`)
