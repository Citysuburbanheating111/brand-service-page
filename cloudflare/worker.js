// Cloudflare Worker: serves citysuburbanheating.com/brands* from the City & Suburban brand pages Vercel app.
// Route: citysuburbanheating.com/brands*   (Zone: citysuburbanheating.com). www.citysuburbanheating.com already
// redirects to citysuburbanheating.com, so no www route is needed.
// Optional route: citysuburbanheating.com/robots.txt  (adds the brands sitemap line, see below)
//
// The Vercel app is built with basePath /brands, so paths are forwarded unchanged:
//   citysuburbanheating.com/brands/carrier/...  ->  <app>.vercel.app/brands/carrier/...
// Every forwarded request carries "x-hc-proxy: brands"; the app only lets pages be indexed when that
// header is present, so the vercel.app copy is never indexed.
// The other Workers on this zone (/services, /service-areas*, /service-area/*, /_next/*, /cs-assets/*) are not
// touched: this app keeps every file, including its /_next assets, under /brands.

const ORIGIN = 'https://city-suburban-brand-pages.vercel.app'
const LIVE = 'https://citysuburbanheating.com'
const BRANDS_SITEMAP = `${LIVE}/brands/sitemap.xml`
// The quote form's endpoint, which emails each lead and passes it to Zapier (Jobber).
const LEAD_PATHS = new Set(['/brands/api/lead', '/brands/api/lead/'])

export default {
  async fetch(request) {
    const url = new URL(request.url)

    if (url.pathname === '/robots.txt') return robots(request)

    // The route "/brands*" also matches paths like /brandsxyz; those belong to the main site (WordPress).
    if (!(url.pathname === '/brands' || url.pathname.startsWith('/brands/'))) return fetch(request)

    // The Studio and the API routes stay on the Vercel address only, except the quote form endpoint,
    // which the pages on the live domain post their form to.
    if (/^\/brands\/studio(\/|$)/.test(url.pathname)) return Response.redirect(`${ORIGIN}${url.pathname}${url.search}`, 302)
    if (/^\/brands\/api(\/|$)/.test(url.pathname) && !LEAD_PATHS.has(url.pathname)) return new Response('Not found', {status: 404})

    const headers = new Headers(request.headers)
    headers.set('x-hc-proxy', 'brands')
    headers.set('x-forwarded-host', url.host)
    headers.set('x-forwarded-proto', 'https')
    headers.delete('cookie') // the main site's cookies are not needed by the brand pages

    const upstream = await fetch(`${ORIGIN}${url.pathname}${url.search}`, {
      method: request.method,
      headers,
      body: ['GET', 'HEAD'].includes(request.method) ? undefined : request.body,
      redirect: 'manual',
    })

    const response = new Response(upstream.body, upstream)
    // Redirects from the app must keep visitors on the live domain.
    const location = response.headers.get('location')
    if (location && location.startsWith(ORIGIN)) response.headers.set('location', LIVE + location.slice(ORIGIN.length))
    response.headers.delete('set-cookie')
    return response
  },
}

// Adds "Sitemap: https://citysuburbanheating.com/brands/sitemap.xml" to the live robots.txt when it is not there
// yet. Only runs if the optional robots.txt route is added.
async function robots(request) {
  const res = await fetch(request)
  if (!res.ok) return res
  const text = await res.text()
  const body = text.includes(BRANDS_SITEMAP) ? text : `${text.trimEnd()}\nSitemap: ${BRANDS_SITEMAP}\n`
  const out = new Response(body, res)
  out.headers.delete('content-length')
  return out
}
