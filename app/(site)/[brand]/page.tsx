import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import {getBrands, getPublishedPageList} from '@/lib/data'
import {buildBrands} from '@/lib/brands.mjs'
import {BrandHub, brandDescription, brandH1} from '@/components/collections/Collections'
import {brandHubJsonLd} from '@/lib/structured-data.mjs'
import {JsonLd} from '@/components/json-ld'

type Props = {params: Promise<{brand: string}>}

// Only brands with a published page have a page; the rest return 404 until their first page is published.
export async function generateStaticParams() {
  return buildBrands(await getPublishedPageList()).map((b: {slug: string}) => ({brand: b.slug}))
}

async function findBrand(slug: string) {
  return (await getBrands()).find((b: {slug: string}) => b.slug === slug)
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const b = await findBrand((await params).brand)
  if (!b) return {}
  return {
    title: {absolute: `${b.name} service in Chicago | City & Suburban`},
    description: brandDescription(b).slice(0, 158),
    alternates: {canonical: `/brands/${b.slug}/`},
  }
}

// /brands/<brand>/: that brand's published pages.
export default async function BrandPage({params}: Props) {
  const b = await findBrand((await params).brand)
  if (!b) notFound()
  return (
    <>
      <JsonLd data={brandHubJsonLd({name: brandH1(b), description: brandDescription(b), brand: b})} />
      <BrandHub brand={b} />
    </>
  )
}
