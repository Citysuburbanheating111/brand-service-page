// Environment for City & Suburban's Sanity project (boolyxr0, "Service Pages", where the brand pages are written).
// Names match .env.example (no NEXT_PUBLIC_ names). The project id, dataset and API version are public
// identifiers; next.config.ts passes them to the browser for the Studio. Tokens and the secret stay on the server.

function usable(value: string | undefined): string | undefined {
  if (!value || /^(paste|PASTE_|your_)/i.test(value)) return undefined
  return value
}

export const projectId = process.env.NEXT_SANITY_PROJECT_ID || 'boolyxr0'
export const dataset = process.env.NEXT_SANITY_DATASET || 'production'
export const apiVersion = process.env.NEXT_SANITY_API_VERSION || '2025-01-01'
const rawSite = usable(process.env.NEXT_SITE_URL) || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')
export const siteUrl = rawSite.replace(/\/$/, '')
export const studioUrl = process.env.NEXT_SANITY_STUDIO_URL || '/brands/studio/'
export const readToken = usable(process.env.SANITY_API_READ_TOKEN)
export const revalidateSecret = usable(process.env.SANITY_REVALIDATE_SECRET)

// Pages may be indexed only once the app is served from the live domain.
export const isLive = /(^|\.)citysuburbanheating\.com$/i.test(siteUrl.replace(/^https?:\/\//, '').replace(/\/.*$/, ''))
