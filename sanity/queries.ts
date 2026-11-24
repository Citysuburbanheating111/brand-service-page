import {groq} from 'next-sanity'

// City & Suburban's brand pages (Studio menu "Brand pages"). Each page's address is its `path` field,
// /<brand>/<page>/, served here under /brands: /brands/carrier/furnace-repair-chicago/.
export const BRAND_PAGE_TYPE = 'brandPage'

// Ids that are never a page (a template or example document, if one is ever added).
export const NOT_PAGES = ['brandPage-template', 'drafts.brandPage-template']

// Every brand page (published, or drafts in preview), for the listings and the sitemap.
export const PAGE_LIST_QUERY = groq`*[_type == "${BRAND_PAGE_TYPE}" && defined(path) && !(_id in ${JSON.stringify(NOT_PAGES)})]{
  "brand": meta.brand, "equipment": meta.equipment, "service": meta.service, title, path,
  "slug": slug.current, "image": coalesce(models.series[0].image, hero.image),
  "logo": closingCta.partnerBrands[name == ^.meta.brand][0].logo, _updatedAt
}`

export const PAGE_QUERY = groq`*[_type == "${BRAND_PAGE_TYPE}" && path == $path && !(_id in ${JSON.stringify(NOT_PAGES)})][0]`
