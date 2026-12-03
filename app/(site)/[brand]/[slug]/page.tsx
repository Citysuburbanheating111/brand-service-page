import type {Metadata} from 'next'
import {notFound} from 'next/navigation'
import {BrandServicePage, scrub} from '@/components/landing/BrandServicePage'
import {JsonLd} from '@/components/json-ld'
import {getBrands, getPublishedPageList} from '@/lib/data'
import {brandPath, pagePath, splitPath} from '@/lib/brands.mjs'
import {brandServiceJsonLd} from '@/lib/structured-data.mjs'
import {sanityFetch} from '@/sanity/client'
import {imageUrl} from '@/sanity/image'
import {PAGE_QUERY} from '@/sanity/queries'

type Props = {params: Promise<{brand: string; slug: string}>}
/* eslint-disable @typescript-eslint/no-explicit-any */
type Doc = Record<string, any>

export async function generateStaticParams() {
  return (await getPublishedPageList()).map((p) => splitPath(p.path)).filter((s) => s.length === 2).map(([brand, slug]) => ({brand, slug}))
}

// The page whose Sanity `path` is /<brand>/<slug>/ (published, or its draft in the Studio preview).
async function loadPage(params: Props['params']) {
  const {brand, slug} = await params
  return sanityFetch<Doc | null>(PAGE_QUERY, {path: `/${brand}/${slug}/`})
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const doc = await loadPage(params)
  if (!doc) return {}
  const path = pagePath(doc.path)
  const title = doc.metaTitle || doc.title
  const ogImage = imageUrl(doc.hero?.image, 1200)
  return {
    title: {absolute: title},
    description: doc.metaDescription,
    alternates: {canonical: path},
    openGraph: {type: 'website', siteName: 'City & Suburban Heating & Cooling', title, description: doc.metaDescription, url: path, images: ogImage ? [ogImage] : undefined},
  }
}

// /brands/<brand>/<page>/: the brand service page written in Sanity.
export default async function BrandServiceRoute({params}: Props) {
  const doc = await loadPage(params)
  if (!doc) notFound()
  const brands = await getBrands()
  // Pages that are live here (or drafts, in the preview): links to other brand pages point here only when listed.
  const livePaths: string[] = brands.flatMap((b: {pages: {path: string}[]}) => b.pages.map((p) => p.path))
  const brandHref = brandPath(splitPath(doc.path)[0])
  const jsonLd = brandServiceJsonLd({doc: scrub(doc), path: pagePath(doc.path), brandHref, heroImage: imageUrl(doc.hero?.image, 2000)})
  return (
    <>
      <JsonLd data={jsonLd} />
      <BrandServicePage doc={doc} brandHref={brandHref} livePaths={livePaths} />
    </>
  )
}
