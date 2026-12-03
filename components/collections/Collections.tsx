/* eslint-disable @next/next/no-img-element -- photos are already sized by imageUrl(); logos are local files. */
// The brands hub (/brands/) and one page per brand (/brands/<brand>/), in City & Suburban's brand cluster design
// (Paper, "city new" → "Brand cluster · /brands"): navy hero with a count panel, filter chips, and cards whose white
// logo tile is cut at an angle with a red line, over a navy body. Both list only pages published in Sanity.
import {imageUrl} from '@/sanity/image'
import {CATEGORIES, brandPath, BRANDS_PATH} from '@/lib/brands.mjs'
import {SITE} from '@/lib/site.mjs'
import {brandLogo, logoWidth} from '@/lib/brand-logos.mjs'
import {BrandFilter} from './BrandFilter'

/* eslint-disable @typescript-eslint/no-explicit-any */
type Brand = {slug: string; name: string; liveCount: number; pages: any[]}
type Logo = {src: string; dark: boolean; ratio: number} | null

export const HUB_H1 = 'The HVAC brands we service across Chicago'
export const HUB_DESCRIPTION = 'Furnaces, air conditioners, water heaters and thermostats by brand, serviced by City & Suburban Heating & Cooling across Chicago and the suburbs.'
export const brandH1 = (b: Brand) => `${b.name} service in Chicago`
export const brandDescription = (b: Brand) => {
  const kinds = [...new Set(b.pages.map((p) => String(p.equipment || '').toLowerCase()).filter(Boolean))]
  const list = kinds.length < 3 ? kinds.join(' and ') : `${kinds.slice(0, -1).join(', ')} and ${kinds.at(-1)}`
  return `${b.name} ${list || 'equipment'} service in Chicago homes by City & Suburban Heating & Cooling, family owned since 1952.`
}

const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
)

function Crumbs({items}: {items: [string, string?][]}) {
  return (
    <nav className="cc-crumbs" aria-label="Breadcrumb">
      <ol>{items.map(([name, href], i) => <li key={i}>{href ? <a href={href}>{name}</a> : <span aria-current="page">{name}</span>}</li>)}</ol>
    </nav>
  )
}

function Hero({crumbs, kicker, title, text, count, countLabel, panelKicker}: {crumbs: [string, string?][]; kicker: string; title: string; text: string; count: number; countLabel: string; panelKicker: string}) {
  return (
    <section className="cc-hero">
      <div className="cc-wrap">
        <Crumbs items={crumbs} />
        <div className="cc-hero-grid">
          <div>
            <p className="cc-kicker"><span className="cc-dot" aria-hidden="true" />{kicker}</p>
            <h1>{title}</h1>
            <p className="cc-lede">{text}</p>
            <div className="cc-actions">
              <a className="cc-btn cc-btn--red" href={`tel:${SITE.tel}`}>Call {SITE.phone}</a>
              <a className="cc-btn cc-btn--line" href={SITE.contact}>Schedule service</a>
            </div>
          </div>
          <div className="cc-panel">
            <p className="cc-panel-head"><span>{panelKicker}</span><i aria-hidden="true" /></p>
            <strong>{count}</strong>
            <span className="cc-panel-text">{countLabel}</span>
            <a className="cc-panel-rating" href={SITE.mapsPlace} target="_blank" rel="noopener">
              <b>{SITE.google.rating}</b><span className="cc-stars" aria-hidden="true">★★★★★</span><span>{SITE.google.count} Google reviews</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

function Card({href, logo, photo, alt, eyebrow, title, text, cta, cats}: {href: string; logo?: Logo; photo?: string | null; alt: string; eyebrow: string; title: string; text: string; cta: string; cats?: string}) {
  const media = logo ? `cc-card-media cc-card-media--logo${logo.dark ? ' is-dark' : ''}` : 'cc-card-media'
  return (
    <a className="cc-card" href={href} data-cats={cats}>
      <span className={media}>
        {logo ? <img src={logo.src} alt={alt} loading="lazy" decoding="async" style={{width: logoWidth(logo.ratio, {area: 5200, maxW: 190, maxH: 72})}} />
          : photo ? <img src={photo} alt={alt} loading="lazy" decoding="async" />
          : <span className="cc-card-name">{title}</span>}
        <i className="cc-card-cut" aria-hidden="true" />
      </span>
      <span className="cc-card-body">
        <span className="cc-card-eyebrow">{eyebrow}</span>
        <strong>{title}</strong>
        <span className="cc-card-text">{text}</span>
        <span className="cc-card-cta">{cta}<span className="cc-card-arrow"><Arrow /></span></span>
      </span>
    </a>
  )
}

// Filter keys are the equipment kinds with dashes ("water-heater"), so one card can list several in data-cats.
const kindKey = (k: string) => k.replace(/\s+/g, '-')
const kindsOf = (b: Brand) => [...new Set(b.pages.map((p) => p.cat).filter((c: string) => c && c !== 'other').map(kindKey))] as string[]

export function BrandsHub({brands}: {brands: Brand[]}) {
  const total = brands.reduce((n, b) => n + b.liveCount, 0)
  const chips = Object.entries(CATEGORIES)
    .map(([k, label]) => ({key: kindKey(k), label, count: brands.filter((b) => kindsOf(b).includes(kindKey(k))).length}))
    .filter((c) => c.count > 0)
  return (
    <>
      <Hero
        crumbs={[['Home', SITE.live + '/'], ['Brands']]}
        kicker="Family owned since 1952"
        title={HUB_H1}
        text="Furnaces, air conditioners, water heaters and thermostats, grouped by the name on the label. Pick a brand to see the work we do on it, what it costs and the areas we cover."
        panelKicker="Brands"
        count={brands.length}
        countLabel={`${brands.length === 1 ? 'brand' : 'brands'} with ${total} service ${total === 1 ? 'page' : 'pages'} across Chicago and the suburbs`}
      />
      <section className="cc-directory" aria-labelledby="brands-title">
        <div className="cc-wrap">
          <div className="cc-dir-head">
            <div>
              <p className="cc-kicker">Our brands</p>
              <h2 id="brands-title">Choose a brand</h2>
            </div>
            <p className="cc-dir-text">Pick a kind of equipment to narrow the list. A brand we service in several ways lists every page on its own brand page.</p>
          </div>
          {brands.length === 0 ? (
            <p className="cc-empty">Brand pages are on their way. Call <a href={`tel:${SITE.tel}`}>{SITE.phone}</a> for any make in the meantime.</p>
          ) : (
            <BrandFilter chips={chips} total={brands.length}>
              {brands.map((b) => (
                <Card
                  key={b.slug}
                  href={brandPath(b.slug)}
                  logo={brandLogo(b.slug) || brandLogo(b.name)}
                  photo={imageUrl(b.pages[0]?.image, 700)}
                  alt={`${b.name} logo`}
                  eyebrow={`${b.liveCount} ${b.liveCount === 1 ? 'service' : 'services'}`}
                  title={b.name}
                  text={b.pages.map((p) => `${p.equipment || ''} ${String(p.service || '').toLowerCase()}`.trim()).join(' · ')}
                  cta="Explore services"
                  cats={kindsOf(b).join(' ')}
                />
              ))}
            </BrandFilter>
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
        panelKicker={b.name}
        count={b.liveCount}
        countLabel={`${b.name} service ${b.liveCount === 1 ? 'page' : 'pages'} in Chicago`}
      />
      <section className="cc-directory" aria-labelledby="brand-pages-title">
        <div className="cc-wrap">
          <div className="cc-dir-head">
            <div>
              <p className="cc-kicker">{b.name} services</p>
              <h2 id="brand-pages-title">Choose a {b.name} service</h2>
            </div>
          </div>
          <div className="cc-grid">
            {b.pages.map((p) => (
              <Card key={p.href} href={p.href} photo={imageUrl(p.image, 700)} alt={p.title || ''} eyebrow={p.equipment || 'Chicago'} title={p.title} text={`${p.service || 'Service'} for ${b.name} ${String(p.equipment || '').toLowerCase()} owners in Chicago.`} cta="View service" />
            ))}
          </div>
          <p className="cc-back"><a href={`${BRANDS_PATH}/`}>← All brands</a></p>
        </div>
      </section>
    </>
  )
}
