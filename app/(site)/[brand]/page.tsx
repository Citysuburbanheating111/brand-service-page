import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import {getBrands, getPublishedPageList} from '@/lib/data'
import {buildBrands} from '@/lib/brands.mjs'
import {BrandHub, brandDescription, brandH1} from '@/components/collections/Collections'
import {brandHubJsonLd} from '@/lib/structured-data.mjs'
import {JsonLd} from '@/components/json-ld'
import {imageUrl} from '@/sanity/image'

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
  const title = `${b.name} service in Chicago | City & Suburban`
  const description = brandDescription(b).slice(0, 158)
  const image = imageUrl(b.pages.find((p: {image?: unknown}) => p.image)?.image, 1200)
  return {
    title: {absolute: title},
    description,
    alternates: {canonical: `/brands/${b.slug}/`},
    // Shown when the page is shared or cited: same title and description, the brand's first page photo.
    openGraph: {type: 'website', siteName: 'City & Suburban Heating & Cooling', title, description, url: `/brands/${b.slug}/`, images: image ? [image] : undefined},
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
