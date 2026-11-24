import type {MetadataRoute} from 'next'
import {getFreshPublishedPageList} from '@/lib/data'
import {buildBrands, brandPath, pagePath} from '@/lib/brands.mjs'
import {siteUrl} from '@/sanity/env'

// Read fresh from Sanity on each request, so a page appears here as soon as it is published.
export const dynamic = 'force-dynamic'

// /brands/sitemap.xml: the brands page, every brand page and every published brand service page.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = await getFreshPublishedPageList()
  const brands = buildBrands(pages)
  return [
    {url: `${siteUrl}/brands/`},
    ...brands.map((b: {slug: string}) => ({url: `${siteUrl}${brandPath(b.slug)}`})),
    ...pages.filter((p) => p.path).map((p) => ({url: `${siteUrl}${pagePath(p.path)}`, lastModified: p._updatedAt})),
  ]
}
