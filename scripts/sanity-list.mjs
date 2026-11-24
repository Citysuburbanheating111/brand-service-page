// Lists every City & Suburban brand page in Sanity (published and drafts) with the address it gets here.
// Run: npm run sanity:list   (node --env-file=.env.local; the token is read from the env file, never printed)
import {createClient} from 'next-sanity'
const client = createClient({
  projectId: process.env.NEXT_SANITY_PROJECT_ID || 'boolyxr0', dataset: process.env.NEXT_SANITY_DATASET || 'production',
  apiVersion: '2025-01-01', token: process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_READ_TOKEN,
  useCdn: false, perspective: 'raw',
})
const docs = await client.fetch(`*[_type=="brandPage"]{_id,"brand":meta.brand,title,path,_updatedAt}|order(_id)`)
for (const d of docs) {
  const state = d._id.startsWith('drafts.') ? 'draft    ' : 'published'
  console.log(state, '|', (d.brand || '').padEnd(18), '|', `/brands${d.path || '(no path)'}`.padEnd(58), '|', d._updatedAt.slice(0, 10))
}
const published = docs.filter((d) => !d._id.startsWith('drafts.')).length
console.log(`${docs.length} documents: ${published} published, ${docs.length - published} drafts`)
