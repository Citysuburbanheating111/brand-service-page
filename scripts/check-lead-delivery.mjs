// Checks that the quote form can deliver leads on a deployment, without sending one: the lead route's GET says
// only whether email (Resend) and Jobber (Zapier) are set up. Run before publishing pages:
//   npm run check:leads -- https://<app>.vercel.app      (default: https://citysuburbanheating.com)
const base = (process.argv[2] || 'https://citysuburbanheating.com').replace(/\/$/, '')
// The Worker blocks GET on the live domain's API only for other routes; the lead route answers there too.
const res = await fetch(`${base}/brands/api/lead/`, {headers: {accept: 'application/json'}})
const j = await res.json().catch(() => null)
if (!res.ok || !j) { console.error(`Lead route did not answer at ${base} (HTTP ${res.status})`); process.exit(1) }
console.log(`email (Resend): ${j.email ? 'yes' : 'NO'} | Jobber (Zapier): ${j.jobber ? 'yes' : 'NO'}`)
if (!j.ready) { console.error('Lead delivery is not set up: the quote form would tell visitors to call.'); process.exit(1) }
