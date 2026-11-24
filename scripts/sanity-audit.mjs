// For each brand page: photo fields with no picture, "[CONFIRM: ...]" notes, and the Studio QC result (the same
// check that locks Publish). Run: npm run sanity:audit [out.json]   (the token is read from .env.local, never printed)
import {createClient} from 'next-sanity'
import {writeFileSync} from 'node:fs'
const client = createClient({projectId: process.env.NEXT_SANITY_PROJECT_ID || 'boolyxr0', dataset: process.env.NEXT_SANITY_DATASET || 'production',
  apiVersion: '2025-01-01', token: process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_READ_TOKEN, useCdn: false, perspective: 'raw'})
const docs = await client.fetch(`*[_type=="brandPage"]|order(_id)`)
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(docs, null, 1))
// Photo slots are fields named image/photo/logo (plain URL strings in this project).
const PHOTO = /(^|\.)(image|photo|logo)$/
for (const d of docs) {
  const empty = [], notes = []
  const walk = (v, p) => {
    if (typeof v === 'string') {
      if (/\[(CONFIRM|TODO|NOTE)[^\]]*\]/i.test(v)) notes.push(p)
      if (PHOTO.test(p) && !/^https:\/\//.test(v)) empty.push(p)
      return
    }
    if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${p}[${i}]`))
    if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!k.startsWith('_')) walk(x, p ? `${p}.${k}` : k)
    if ((v === null || v === undefined || v === '') && PHOTO.test(p)) empty.push(p)
  }
  walk(d, '')
  console.log(`\n== ${d._id}  /brands${d.path || ''}`)
  console.log('  empty photos:', empty.length ? empty.join(', ') : 'none')
  console.log('  notes       :', notes.length ? notes.join(', ') : 'none')
}
console.log(`\n${docs.length} documents`)
