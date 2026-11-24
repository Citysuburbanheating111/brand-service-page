// Tests the JSON-LD builders in lib/structured-data.mjs and the brand listing in lib/brands.mjs. No network.
// Run: node scripts/test-structured-data.mjs
import assert from 'node:assert/strict'
import {brandsIndexJsonLd, brandHubJsonLd, brandServiceJsonLd, jsonLdHtml, BUSINESS_ID} from '../lib/structured-data.mjs'
import {buildBrands, pagePath} from '../lib/brands.mjs'

const L = 'https://citysuburbanheating.com'
const byType = (ld) => Object.fromEntries(ld['@graph'].map((n) => [n['@type'], n]))
let passed = 0
const test = (name, fn) => { fn(); passed++; console.log(`ok - ${name}`) }

const pages = [
  {brand: 'Carrier', equipment: 'Furnace', service: 'Repair', title: 'Carrier furnace repair in Chicago', path: '/carrier/furnace-repair-chicago/'},
  {brand: 'Carrier', equipment: 'Air conditioner', service: 'Repair', title: 'Carrier air conditioner repair in Chicago', path: '/carrier/air-conditioner-repair-chicago/'},
  {brand: 'Rheem', equipment: 'Water heater', service: 'Repair', title: 'Rheem water heater repair in Chicago', path: '/rheem/water-heater-repair-chicago/'},
  {brand: 'Bad', title: 'no path'},
]
const brands = buildBrands(pages)

test('brands come only from pages with a path, most pages first', () => {
  assert.deepEqual(brands.map((b) => [b.slug, b.liveCount]), [['carrier', 2], ['rheem', 1]])
  assert.equal(brands[0].pages[0].href, '/brands/carrier/furnace-repair-chicago/')
})
test('page addresses end in /', () => assert.equal(pagePath('/carrier/furnace-repair-chicago/'), '/brands/carrier/furnace-repair-chicago/'))
test('/brands/: CollectionPage lists the brands in order, on the live domain', () => {
  const g = byType(brandsIndexJsonLd({name: 'HVAC brands', brands}))
  assert.equal(g.CollectionPage.url, `${L}/brands/`)
  assert.deepEqual(g.CollectionPage.mainEntity.itemListElement.map((i) => i.url), [`${L}/brands/carrier/`, `${L}/brands/rheem/`])
  assert.equal(g.CollectionPage.about['@id'], BUSINESS_ID)
})
test('/brands/carrier/: Service with the brand and its kinds', () => {
  const g = byType(brandHubJsonLd({name: 'Carrier service in Chicago', brand: brands[0]}))
  assert.equal(g.Service.brand.name, 'Carrier')
  assert.equal(g.Service.provider['@id'], `${L}/#organization`)
})
test('a brand page: Service, breadcrumb and FAQ from the document', () => {
  const doc = {title: 'Carrier furnace repair in Chicago', metaDescription: 'D', meta: {brand: 'Carrier', equipment: 'Furnace', service: 'Repair'},
    hero: {h1: 'Carrier furnace repair', h1Accent: 'in Chicago', breadcrumb: ['Home', 'Brands', 'Carrier', 'Furnace repair']},
    faq: {items: [{question: 'Q?', answer: 'A.'}, {question: '', answer: 'skipped'}]}}
  const g = byType(brandServiceJsonLd({doc, path: '/brands/carrier/furnace-repair-chicago/', brandHref: '/brands/carrier/'}))
  assert.equal(g.Service.name, 'Carrier furnace repair in Chicago')
  assert.equal(g.Service.url, `${L}/brands/carrier/furnace-repair-chicago/`)
  assert.deepEqual(g.BreadcrumbList.itemListElement.map((i) => i.item), [`${L}/`, `${L}/brands/`, `${L}/brands/carrier/`, `${L}/brands/carrier/furnace-repair-chicago/`])
  assert.equal(g.FAQPage.mainEntity.length, 1)
})
test('"<" is escaped so page text can never close the script tag', () => assert.ok(!jsonLdHtml({a: '</script>'}).includes('</script>')))
console.log(`\n${passed} passed`)
