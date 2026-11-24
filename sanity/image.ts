// City & Suburban's brand pages store each photo as a plain URL string (cdn.sanity.io or the main site).
// A Sanity CDN URL gets a width and an automatic format; any other URL is used as it is.
export type SanityImage = string | {asset?: {url?: string}; url?: string} | null | undefined

export function imageUrl(image: SanityImage, width = 1600): string | null {
  const url = typeof image === 'string' ? image : image?.url || image?.asset?.url
  if (!url) return null
  if (!/^https:\/\/cdn\.sanity\.io\/images\//.test(url)) return url
  const u = new URL(url)
  u.searchParams.set('w', String(width))
  u.searchParams.set('fit', 'max')
  u.searchParams.set('auto', 'format')
  u.searchParams.set('q', '80')
  return u.toString()
}
