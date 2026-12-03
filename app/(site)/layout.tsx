import type {Metadata} from 'next'
import {draftMode} from 'next/headers'
import {Noto_Sans, Ubuntu} from 'next/font/google'
import Script from 'next/script'
import {VisualEditing} from 'next-sanity/visual-editing'
import {GoogleTagManager, GoogleTagManagerNoScript} from '@/components/google-tag-manager'
import {siteUrl, isLive} from '@/sanity/env'
import {liveFooter, liveHeader} from '@/lib/chrome.mjs'
import {MAIN_AREAS} from '@/lib/site.mjs'
import {fillHeaderBrands} from '@/lib/header-brands.mjs'
import {getBrands} from '@/lib/data'

// City & Suburban's two typefaces, served by Next.js under /brands/_next/ (never the domain's own /_next/).
const ubuntu = Ubuntu({subsets: ['latin'], weight: ['400', '500', '700'], variable: '--font-ubuntu', display: 'swap'})
const noto = Noto_Sans({subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-noto-sans', display: 'swap'})

const BASE = '/brands/'
// Changes with every deploy, so browsers never keep an old copy of the stylesheets and scripts.
const V = (process.env.VERCEL_GIT_COMMIT_SHA || String(Date.now())).slice(0, 8)

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {default: 'HVAC brands we service in Chicago | City & Suburban', template: '%s | City & Suburban'},
  robots: isLive ? {index: true, follow: true} : {index: false, follow: false},
  icons: {icon: `${BASE}cs/favicon.png`},
  openGraph: {type: 'website', siteName: 'City & Suburban Heating & Cooling', locale: 'en_US'},
}

// The live header and footer styles, then the brand page and collection page styles.
const CSS = ['live-chrome.css', 'brand-page.css', 'collections.css']

// The header's SERVICES dropdown takes the four main service areas, as on every City & Suburban page.
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
const header = liveHeader.replace('<!--CH_AREAS-->', MAIN_AREAS.map(([name, href]: string[]) => `<li><a href="${esc(href)}">${esc(name)}</a></li>`).join(''))

export default async function SiteLayout({children}: {children: React.ReactNode}) {
  const preview = (await draftMode()).isEnabled
  // Google Tag Manager and GA4 fire only on the production deployment: not locally, not on preview deployments,
  // not for editors previewing drafts. The Studio has its own layout, so it never gets them.
  const gtm = process.env.VERCEL_ENV === 'production' && !preview
  // The BRANDS menu lists only brands with a published page (drafts too, in the preview).
  const headerHtml = fillHeaderBrands(header, await getBrands())
  return (
    <html lang="en" className={`${ubuntu.variable} ${noto.variable}`}>
      <head>
        {CSS.map((f) => <link key={f} rel="stylesheet" href={`${BASE}assets/css/${f}?v=${V}`} />)}
      </head>
      <body className="cs-body">
        {gtm && <GoogleTagManagerNoScript />}
        {preview && (
          <div className="bp-preview-bar" role="note">
            Preview: you are seeing drafts. <a href={`${BASE}api/draft-mode/disable/`}>Leave preview</a>
          </div>
        )}
        <div style={{display: 'contents'}} dangerouslySetInnerHTML={{__html: headerHtml}} />
        <main id="main">{children}</main>
        <div style={{display: 'contents'}} dangerouslySetInnerHTML={{__html: liveFooter}} />
        <Script src={`${BASE}assets/js/site.js?v=${V}`} strategy="afterInteractive" />
        {gtm && <GoogleTagManager />}
        {preview && <VisualEditing />}
      </body>
    </html>
  )
}
