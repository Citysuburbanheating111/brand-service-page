// SEO audit of every brand page in Sanity: meta title and description, the page address, and any
// noindex / nofollow / robots value anywhere in the document (there should be none).
// Run: npm run sanity:seo   (the token is read from .env.local, never printed)
import {createClient} from 'next-sanity'
const c = createClient({projectId: process.env.NEXT_SANITY_PROJECT_ID || 'boolyxr0', dataset: process.env.NEXT_SANITY_DATASET || 'production',
  apiVersion: '2025-01-01', token: process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_READ_TOKEN, useCdn: false, perspective: 'raw'})
const docs = await c.fetch(`*[_type=="brandPage"]|order(_id)`)
const bad = []
for (const d of docs) {
  const hits = []
  const walk = (v, p) => {
    if (typeof v === 'string') { if (/no-?index|no-?follow|robots/i.test(v)) hits.push(`${p}: ${v.slice(0, 80)}`); return }
    if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${p}[${i}]`))
    if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (/index|robots|follow/i.test(k)) hits.push(`key ${p}.${k}`); if (!k.startsWith('_')) walk(x, p ? `${p}.${k}` : k) }
  }
  walk(d, '')
  const issues = []
  const t = d.metaTitle || '', m = d.metaDescription || ''
  if (!t) issues.push('no meta title'); else if (t.length > 60) issues.push(`meta title ${t.length} chars`)
  if (!m) issues.push('no meta description'); else if (m.length > 160) issues.push(`meta description ${m.length} chars`)
  if (!/^\/[a-z0-9-]+\/[a-z0-9-]+\/$/.test(d.path || '')) issues.push(`bad path "${d.path || ''}"`)
  if (d.meta?.brand && d.path && !d.path.startsWith(`/${d.meta.brand.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-')}/`)) issues.push(`path does not start with the brand (${d.meta.brand})`)
  if (hits.length) issues.push(...hits.map((h) => `robots-like value: ${h}`))
  console.log(`${d._id.padEnd(64)} /brands${d.path || ''}`)
  console.log(`   title(${t.length}) desc(${m.length})`)
  if (issues.length) { console.log('   ISSUES: ' + issues.join(' | ')); bad.push(d._id) }
}
console.log(`\n${docs.length} documents, ${bad.length} with issues`)
