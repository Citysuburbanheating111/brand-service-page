import type {Metadata} from 'next'
import {getBrands} from '@/lib/data'
import {BrandsHub, HUB_DESCRIPTION, HUB_H1} from '@/components/collections/Collections'
import {brandsIndexJsonLd} from '@/lib/structured-data.mjs'
import {JsonLd} from '@/components/json-ld'

export const metadata: Metadata = {
  title: {absolute: 'HVAC brands we service in Chicago | City & Suburban'},
  description: HUB_DESCRIPTION,
  alternates: {canonical: '/brands/'},
  openGraph: {type: 'website', siteName: 'City & Suburban Heating & Cooling', title: 'HVAC brands we service in Chicago | City & Suburban', description: HUB_DESCRIPTION, url: '/brands/'},
}

// /brands/: every brand with a published page.
export default async function BrandsPage() {
  const brands = await getBrands()
  return (
    <>
      <JsonLd data={brandsIndexJsonLd({name: HUB_H1, description: HUB_DESCRIPTION, brands})} />
      <BrandsHub brands={brands} />
    </>
  )
}
