'use client'

import Script from 'next/script'
import {usePathname} from 'next/navigation'

/**
 * Google Tag Manager, the same container as citysuburbanheating.com, so brand page visits and leads count with the
 * rest of the site. The container itself sends the Google Analytics 4 page view (G-KPCRPN3203) and the Google Ads
 * tags, as on the services pages; adding GA4's own gtag.js as well counted every visit twice.
 * The layout renders this only on the production deployment; the Studio is skipped
 * so editors are not counted as visitors.
 */
export const GTM_ID = 'GTM-55JMQMTH'

export function GoogleTagManager() {
  const pathname = usePathname()
  if (pathname?.startsWith('/studio') || pathname?.startsWith('/brands/studio')) return null
  return (
    <Script id="google-tag-manager" strategy="afterInteractive">
      {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
    </Script>
  )
}

/** No-JavaScript fallback; belongs straight after the opening body tag. */
export function GoogleTagManagerNoScript() {
  return (
    <noscript>
      <iframe src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`} height="0" width="0" style={{display: 'none', visibility: 'hidden'}} />
    </noscript>
  )
}
