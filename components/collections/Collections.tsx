/* eslint-disable @next/next/no-img-element -- photos are already sized by imageUrl(). */
// The brands hub (/brands/) and one page per brand (/brands/<brand>/), in City & Suburban's collection card style.
// Both list only pages published in Sanity, so a brand appears by itself once its first page is published.
import {imageUrl} from '@/sanity/image'
import {CATEGORIES, brandPath, BRANDS_PATH} from '@/lib/brands.mjs'
import {SITE} from '@/lib/site.mjs'
import {brandLogo, logoWidth} from '@/lib/brand-logos.mjs'

/* eslint-disable @typescript-eslint/no-explicit-any */
type Brand = {slug: string; name: string; liveCount: number; pages: any[]}

export const HUB_H1 = 'HVAC brands we service in Chicago'
export const HUB_DESCRIPTION = 'Furnaces, air conditioners, water heaters and thermostats by brand, serviced by City & Suburban Heating & Cooling across Chicago and the suburbs.'
export const brandH1 = (b: Brand) => `${b.name} service in Chicago`
export const brandDescription = (b: Brand) => {
  const kinds = [...new Set(b.pages.map((p) => String(p.equipment || '').toLowerCase()).filter(Boolean))]
  const list = kinds.length < 3 ? kinds.join(' and ') : `${kinds.slice(0, -1).join(', ')} and ${kinds.at(-1)}`
  return `${b.name} ${list || 'equipment'} service in Chicago homes by City & Suburban Heating & Cooling, family owned since 1952.`
}

const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
)

function Crumbs({items}: {items: [string, string?][]}) {
  return (
    <nav className="cc-crumbs" aria-label="Breadcrumb">
      <ol>{items.map(([name, href], i) => <li key={i}>{href ? <a href={href}>{name}</a> : <span aria-current="page">{name}</span>}</li>)}</ol>
    </nav>
  )
}

function Hero({crumbs, kicker, title, text, count, countLabel}: {crumbs: [string, string?][]; kicker: string; title: string; text: string; count: number; countLabel: string}) {
  return (
    <section className="cc-hero">
      <div className="cc-wrap">
        <Crumbs items={crumbs} />
        <div className="cc-hero-grid">
          <div>
            <p className="cc-kicker">{kicker}</p>
            <h1>{title}</h1>
            <p className="cc-lede">{text}</p>
            <div className="cc-actions">
              <a className="cc-btn cc-btn--red" href={`tel:${SITE.tel}`}>Call {SITE.phone}</a>
              <a className="cc-btn cc-btn--line" href={SITE.contact}>Schedule service</a>
            </div>
          </div>
          <div className="cc-panel"><strong>{count}</strong><span>{countLabel}</span></div>
        </div>
      </div>
    </section>
  )
}

function Card({href, img, alt, eyebrow, title, text, cta, logo}: {href: string; img?: string | null; alt: string; eyebrow: string; title: string; text: string; cta: string; logo?: {src: string; dark: boolean; ratio: number} | null}) {
  // A brand logo sits small and centred on a white tile (dark for logos published only in white), like the brand
  // cluster cards; a photo fills the tile.
  const media = logo ? `cc-card-media cc-card-media--logo${logo.dark ? ' is-dark' : ''}` : 'cc-card-media'
  if (logo) img = logo.src
  return (
    <a className="cc-card" href={href}>
      <span className={media}>{img ? <img src={img} alt={alt} loading="lazy" decoding="async" style={logo ? {width: logoWidth(logo.ratio, {area: 5200, maxW: 200, maxH: 76})} : undefined} /> : <span className="cc-card-name">{title}</span>}</span>
      <span className="cc-card-body">
        <span className="cc-card-eyebrow">{eyebrow}</span>
        <strong>{title}</strong>
        <span className="cc-card-text">{text}</span>
        <span className="cc-card-cta">{cta}<span className="cc-card-arrow"><Arrow /></span></span>
      </span>
    </a>
  )
}

export function BrandsHub({brands}: {brands: Brand[]}) {
  const total = brands.reduce((n, b) => n + b.liveCount, 0)
  return (
    <>
      <Hero
        crumbs={[['Home', SITE.live + '/'], ['Brands']]}
        kicker="Family owned since 1952"
        title={HUB_H1}
        text="Pick the brand on your furnace, air conditioner, water heater or thermostat to see the work we do on it, what it costs, reviews and the areas we cover."
        count={brands.length}
        countLabel={`${brands.length === 1 ? 'brand' : 'brands'} · ${total} service ${total === 1 ? 'page' : 'pages'}`}
      />
      <section className="cc-directory" aria-labelledby="brands-title">
        <div className="cc-wrap">
          <p className="cc-kicker">Our brands</p>
          <h2 id="brands-title">Choose a brand</h2>
          {brands.length === 0 ? (
            <p className="cc-empty">Brand pages are on their way. Call <a href={`tel:${SITE.tel}`}>{SITE.phone}</a> for any make in the meantime.</p>
          ) : (
            <div className="cc-grid">
              {brands.map((b) => (
                <Card
                  key={b.slug}
                  href={brandPath(b.slug)}
                  logo={brandLogo(b.slug) || brandLogo(b.name)}
                  img={imageUrl(b.pages[0]?.image, 700)}
                  alt={`${b.name} logo`}
                  eyebrow={`${b.liveCount} ${b.liveCount === 1 ? 'page' : 'pages'}`}
                  title={b.name}
                  text={[...new Set(b.pages.map((p) => CATEGORIES[p.cat as keyof typeof CATEGORIES] || p.equipment))].join(' · ')}
                  cta="Explore"
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}

export function BrandHub({brand: b}: {brand: Brand}) {
  return (
    <>
      <Hero
        crumbs={[['Home', SITE.live + '/'], ['Brands', `${BRANDS_PATH}/`], [b.name]]}
        kicker="Licensed Chicago HVAC technicians"
        title={brandH1(b)}
        text={`${brandDescription(b)} Choose a page for the work, prices, reviews and the areas we cover.`}
        count={b.liveCount}
        countLabel={`${b.name} service ${b.liveCount === 1 ? 'page' : 'pages'}`}
      />
      <section className="cc-directory" aria-labelledby="brand-pages-title">
        <div className="cc-wrap">
          <p className="cc-kicker">{b.name} services</p>
          <h2 id="brand-pages-title">Choose a {b.name} service</h2>
          <div className="cc-grid">
            {b.pages.map((p) => (
              <Card key={p.href} href={p.href} img={imageUrl(p.image, 700)} alt={p.title || ''} eyebrow={p.equipment || 'Chicago'} title={p.title} text={`${p.service || 'Service'} for ${b.name} ${String(p.equipment || '').toLowerCase()} owners in Chicago.`} cta="View service" />
            ))}
          </div>
          <p className="cc-back"><a href={`${BRANDS_PATH}/`}>← All brands</a></p>
        </div>
      </section>
    </>
  )
}
