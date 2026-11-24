import 'server-only'
import {freshPublishedFetch, publishedFetch, sanityFetch} from '@/sanity/client'
import {PAGE_LIST_QUERY} from '@/sanity/queries'
import {buildBrands} from './brands.mjs'

export type PageListItem = {brand: string; equipment?: string; service?: string; title?: string; path: string; slug?: string; image?: string; logo?: string; _updatedAt?: string}

/** The brand pages in Sanity: published ones normally, drafts too in the Studio preview. */
export async function getPageList(): Promise<PageListItem[]> {
  try {
    return (await sanityFetch<PageListItem[]>(PAGE_LIST_QUERY)) || []
  } catch (error) {
    // The listings still render (empty) if Sanity cannot be reached.
    console.error('Brand page list could not be loaded from Sanity', error)
    return []
  }
}

/** Brands with a page (published, or drafts in preview), each with its pages. */
export async function getBrands() {
  return buildBrands(await getPageList())
}

/** Published brand pages only (no preview), for static paths. */
export async function getPublishedPageList(): Promise<PageListItem[]> {
  try {
    return (await publishedFetch<PageListItem[]>(PAGE_LIST_QUERY)) || []
  } catch (error) {
    console.error('Published brand page list could not be loaded from Sanity', error)
    return []
  }
}

/** Published brand pages read fresh from Sanity, so the sitemap always matches what is live. */
export async function getFreshPublishedPageList(): Promise<PageListItem[]> {
  try {
    return (await freshPublishedFetch<PageListItem[]>(PAGE_LIST_QUERY)) || []
  } catch (error) {
    console.error('Published brand page list could not be loaded from Sanity', error)
    return []
  }
}
