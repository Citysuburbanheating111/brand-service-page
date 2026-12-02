/* eslint-disable @next/next/no-img-element -- photos are already sized by imageUrl(). */
// The City & Suburban brand service landing page, built from one Sanity "brandPage" document (project boolyxr0).
// Sections follow the Paper design "Brand page · American Standard furnace" (file "city new", rebuilt 2026-10-29
// on the Highlights Chicago brand page layout, in City & Suburban's design system), top to bottom.
// A section with nothing in Sanity is left out; nothing on the page is made up here.
import type {ReactNode} from 'react'
import {imageUrl, type SanityImage} from '@/sanity/image'
import {brandLogo, logoWidth} from '@/lib/brand-logos.mjs'
import {BookingToggle, Carousel, LibraryTabs, ServiceTabs} from './client'
import {SITE} from '@/lib/site.mjs'
import {BRANDS_PATH, splitPath} from '@/lib/brands.mjs'

/* eslint-disable @typescript-eslint/no-explicit-any */
type Doc = Record<string, any>

const TEL = `tel:${SITE.tel}`
const pad = (n: number) => String(n).padStart(2, '0')
const has = (v: unknown) => (Array.isArray(v) ? v.length > 0 : Boolean(v))
const str = (v: unknown) => (typeof v === 'string' ? v : '')
// Editor notes such as "[CONFIRM: ...]" are for the team, never for the page.
const clean = (t?: string) => (t || '').replace(/\s*\[(CONFIRM|TODO|NOTE)[^\]]*\]/gi, '').trim()

/**
 * Where a link written in Sanity goes. Brand page links are written as /services/<brand>/<page>/ (the old plan)
 * or /<brand>/<page>/; both point here, at /brands/..., but only when that page is live (published, or a draft
 * in the preview). A link to a page that is not live is dropped, so nobody lands on a 404.
 * Service links (/services/heating/...) and full URLs go to the main site as written.
 */
const SERVICE_CATEGORIES = /^\/services\/(heating|cooling|air-quality|commercial|hvac-systems|indoor-air-quality-ventilation|fireplace-chimney|commercial-specialty)\//
function makeLinker(livePaths: string[]) {
  const live = new Set(livePaths)
  return (url?: string): string | null => {
    if (!url) return null
    if (/^https?:\/\//.test(url)) return url
    if (SERVICE_CATEGORIES.test(url) || url === '/services/') return `${SITE.live}${url}`
    const path = url.replace(/^\/services(?=\/)/, '').replace(/^\/brands(?=\/)/, '')
    const parts = path.split('/').filter(Boolean)
    if (parts.length === 2) return live.has(`/${parts[0]}/${parts[1]}/`) ? `${BRANDS_PATH}/${parts[0]}/${parts[1]}/` : null
    if (parts.length === 1) return livePaths.some((p) => p.startsWith(`/${parts[0]}/`)) ? `${BRANDS_PATH}/${parts[0]}/` : null
    return null
  }
}

/* ---------- small pieces ---------- */

const PATHS: Record<string, string> = {
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  arrowUpRight: 'M7 17 17 7M8 7h9v9',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  pin: 'M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-5M12 8h.01',
  shield: 'M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z M9 12l2 2 4-4',
  navigate: 'M3 11l18-8-8 18-2-8z',
  clipboard: 'M9 4h6v3H9zM7 5H5v16h14V5h-2 M9 13l2 2 4-4',
  'list-checks': 'M4 7l2 2 3-3M4 15l2 2 3-3M13 7h7M13 15h7',
  route: 'M6 19a2 2 0 1 0 0-.01M18 5a2 2 0 1 0 0-.01M6 17V9a3 3 0 0 1 3-3h6M18 7v8a3 3 0 0 1-3 3H9',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0',
  shieldCheck: 'M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z M9 12l2 2 4-4',
  fileCheck: 'M14 3H6v18h12V7z M14 3v4h4 M9 14l2 2 4-4',
  award: 'M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12z M8.5 14 7 22l5-3 5 3-1.5-8',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 7v5l3 2',
  home: 'M3 11l9-7 9 7v10H3z M9 21v-6h6v6',
  file: 'M14 3H6v18h12V7z M14 3v4h4 M9 12h6M9 16h6',
  flame: 'M12 22c4 0 7-3 7-7 0-3-2-5-3-7-1 2-2 3-3 3 0-3-1-6-4-8 0 4-4 6-4 11 0 4.5 3 8 7 8z',
  gauge: 'M4 18a8 8 0 1 1 16 0 M12 14l4-4',
  wrench: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z',
  chevronRight: 'M9 6l6 6-6 6',
  star: 'M12 2.5l2.9 6.1 6.6.8-4.9 4.5 1.3 6.6L12 17.3l-5.9 3.2 1.3-6.6-4.9-4.5 6.6-.8z',
}
const CHECK_ICONS = ['home', 'flame', 'gauge', 'route', 'wrench', 'list-checks', 'shieldCheck', 'clipboard', 'fileCheck', 'clock']

function Icon({name, size = 18}: {name: string; size?: number}) {
  return (
    <svg className="bp-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={PATHS[name] || PATHS.check} />
    </svg>
  )
}

function Img({image, width = 1200, alt = '', className, eager = false}: {image: SanityImage; width?: number; alt?: string; className?: string; eager?: boolean}) {
  const src = imageUrl(image, width)
  if (!src) return null
  return <img className={className} src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" {...(eager ? {fetchPriority: 'high' as const} : {})} />
}

// Logo size inside the 150-160 x 64 px tiles: same visual area for every brand.
const tileLogo = (ratio: number) => ({width: logoWidth(ratio, {area: 2300, maxW: 126, maxH: 40})})

// A brand's logo: the sharp one from the brand cluster pages when there is one, else the image saved in Sanity.
function logoFor(name: unknown, image: SanityImage) {
  const l = brandLogo(String(name || ''))
  if (l) return l
  const src = imageUrl(image, 400)
  return src ? {src, dark: false, ratio: 3} : null
}

function Section({id, tone = 'white', title, children, head}: {id: string; tone?: 'white' | 'alt' | 'navy'; title?: string; children: ReactNode; head?: ReactNode}) {
  return (
    <section id={id} className={`bp-section bp-section--${tone}`} aria-labelledby={title ? `${id}-title` : undefined}>
      <div className="bp-wrap">
        {(title || head) && (
          <div className="bp-section-head">
            {title && <h2 id={`${id}-title`} className="bp-h2">{title}</h2>}
            {head}
          </div>
        )}
        {children}
      </div>
    </section>
  )
}

const Stars = ({className = 'bp-stars'}: {className?: string}) => (
  <span className={className} aria-hidden="true">
    {Array.from({length: 5}, (_, i) => (
      <svg key={i} width="16" height="16" viewBox="0 0 24 24"><path fill="currentColor" d={PATHS.star} /></svg>
    ))}
  </span>
)
const GoogleMark = ({size = 28}: {size?: number}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
  </svg>
)
const YelpMark = ({size = 28}: {size?: number}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#D32323" d="M12.3 2.2c.5-.2 1.1.1 1.2.7l.6 7.4c.1.9-1 1.4-1.6.7L7.6 5.3c-.4-.5-.2-1.2.4-1.4zm-5.6 9.5l6.4 1.8c.9.3.9 1.5 0 1.8l-6.3 2.1c-.6.2-1.2-.2-1.3-.8-.2-1.2-.2-2.4.1-3.6.1-.6.7-1 1.1-1.3zm8.4 2.2l4.6 4.5c.4.4.4 1.1-.1 1.5-.9.8-2 1.4-3.2 1.7-.6.1-1.2-.3-1.2-.9l-.3-6.2c0-.8 1-1.3 1.6-.7zm1-3.6l4.6-4.4c.4-.4 1.1-.3 1.4.2.6 1 1 2.2 1.1 3.4 0 .6-.4 1.1-1 1.1l-6.3.6c-.9.1-1.4-1-.8-1.6zm-4.1 6.1l.1 6.4c0 .6-.6 1.1-1.2.9-1.2-.4-2.3-1-3.2-1.9-.4-.4-.4-1.1.1-1.5l3-3.3c.5-.6 1.2-.6 1.2-.6z" />
  </svg>
)

/** "$50 service call" or "Typical $6,807": the price chip, with the terms line the site shows on every price. */
function Price({value, terms}: {value?: string; terms?: string | false}) {
  if (!value) return null
  return (
    <span className="bp-price">
      <span className="bp-price-chip">{value}</span>
      {terms !== false && <small>{terms || 'Terms and conditions apply'}</small>}
    </span>
  )
}

/* Simple line drawings for the comparison cards and sizing scenarios, keyed by the `drawing` field. */
function Drawing({kind}: {kind?: string}) {
  const common = {className: 'bp-drawing', viewBox: '0 0 240 150', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true}
  switch (kind) {
    case 'furnace80':
      return (
        <svg {...common}>
          <rect x="90" y="40" width="60" height="90" rx="4" /><path d="M100 60h40M100 72h40" /><path d="M120 40V12h40v-6" /><path d="M110 112c4-8 8-8 10-14 2 6 6 6 10 14" />
          <path d="M30 130h180" /><text x="168" y="16" fontSize="11" fill="currentColor" stroke="none">chimney</text>
        </svg>
      )
    case 'furnace95':
      return (
        <svg {...common}>
          <rect x="70" y="40" width="60" height="90" rx="4" /><path d="M80 60h40M80 72h40" /><path d="M130 52h70M130 64h70" /><path d="M200 40v40" />
          <path d="M110 112c4-8 8-8 10-14 2 6 6 6 10 14" /><path d="M30 130h180" /><text x="150" y="44" fontSize="11" fill="currentColor" stroke="none">two pipes out</text>
        </svg>
      )
    case 'heatPump':
      return (
        <svg {...common}>
          <rect x="40" y="60" width="70" height="70" rx="4" /><circle cx="75" cy="95" r="22" /><path d="M75 73v44M53 95h44" />
          <rect x="150" y="40" width="50" height="90" rx="4" /><path d="M110 80h40M110 100h40" /><path d="M20 130h200" />
        </svg>
      )
    case 'condo':
      return (
        <svg {...common}>
          <rect x="40" y="20" width="160" height="110" /><path d="M40 57h160M40 94h160" /><rect x="70" y="64" width="100" height="24" fill="currentColor" fillOpacity=".12" /><path d="M20 130h200" />
        </svg>
      )
    case 'bungalow':
      return (
        <svg {...common}>
          <path d="M40 70l80-45 80 45" /><rect x="50" y="70" width="140" height="45" /><rect x="50" y="115" width="140" height="15" fill="currentColor" fillOpacity=".12" /><rect x="105" y="85" width="30" height="30" /><path d="M20 130h200" />
        </svg>
      )
    case 'twoFlat':
      return (
        <svg {...common}>
          <rect x="60" y="20" width="120" height="110" /><path d="M60 57h120M60 94h120" /><rect x="80" y="30" width="20" height="18" /><rect x="140" y="30" width="20" height="18" /><rect x="80" y="67" width="20" height="18" /><rect x="140" y="67" width="20" height="18" /><path d="M20 130h200" />
        </svg>
      )
    default:
      return null
  }
}

/* ---------- sections ---------- */

function Hero({doc, brandHref}: {doc: Doc; brandHref: string}) {
  const h = doc.hero || {}
  const l = h.labels || {}
  const m = doc.meta || {}
  const crumbs: string[] = has(h.breadcrumb) ? h.breadcrumb : ['Home', 'Brands', m.brand, doc.title]
  const crumbHref = [`${SITE.live}/`, `${BRANDS_PATH}/`, brandHref]
  const bg = imageUrl(h.image, 2000)
  return (
    <section className="bp-hero" aria-labelledby="bp-hero-title">
      {bg && <img className="bp-hero-bg" src={bg} alt="" fetchPriority="high" />}
      <div className="bp-wrap bp-hero-grid">
        <div className="bp-hero-copy">
          <nav className="bp-crumbs" aria-label="Breadcrumb">
            <ol>
              {crumbs.map((c, i) => (
                <li key={i}>{i < crumbs.length - 1 && crumbHref[i] ? <a href={crumbHref[i]}>{c}</a> : <span aria-current="page">{c}</span>}</li>
              ))}
            </ol>
          </nav>
          <div className="bp-rating">
            <a href={SITE.mapsPlace} className="bp-rating-item" target="_blank" rel="noopener noreferrer" aria-label={`Rated ${SITE.google.rating} out of 5 from ${SITE.google.count} Google reviews`}>
              <GoogleMark size={30} />
              <b className="bp-rating-num">{SITE.google.rating}</b>
              <Stars className="bp-stars bp-stars--gold" />
              <u>{h.mobile?.reviewCount || SITE.google.count} Google reviews</u>
            </a>
            <span className="bp-rating-sep" aria-hidden="true" />
            <span className="bp-rating-item" aria-label={`Rated ${SITE.yelp.rating} on Yelp`}>
              <YelpMark size={30} />
              <b className="bp-rating-num">{SITE.yelp.rating}</b>
              <span className="bp-yelp-stars" aria-hidden="true">{Array.from({length: 5}, (_, i) => <i key={i}>★</i>)}</span>
            </span>
          </div>
          <h1 id="bp-hero-title" className="bp-h1">
            {h.h1} {h.h1Accent && <span className="bp-accent">{h.h1Accent}</span>}
          </h1>
          {h.lede && <p className="bp-hero-lede">{h.lede}</p>}
          {has(h.mobile?.valueStrip) && (
            <ul className="bp-hero-values">
              {h.mobile.valueStrip.map((v: Doc, i: number) => <li key={i}><b>{v.value}</b><span>{v.label}</span></li>)}
            </ul>
          )}
          <div className="bp-hero-actions">
            <a className="bp-btn bp-btn--red" href={TEL}><Icon name="phone" size={18} />Call {SITE.phone}</a>
            <a className="bp-btn bp-btn--outline" href="#quote">{h.secondaryCta || 'Get a free quote'}<Icon name="arrow" size={18} /></a>
          </div>
          {has(h.mobile?.symptomChips) && (
            <div className="bp-hero-symptoms">
              {h.mobile.symptomsHeading && <p>{h.mobile.symptomsHeading}</p>}
              <ul>{h.mobile.symptomChips.map((s: string, i: number) => <li key={i}><a href="#quote">{s}</a></li>)}</ul>
            </div>
          )}
        </div>
        {/* Sent to /brands/api/lead/ (Resend email + Zapier to Jobber). site.js sends it without leaving the page;
            before that script loads, the plain form post still works. */}
        <form id="quote" className="bp-form" aria-labelledby="bp-form-title" method="post" action="/brands/api/lead/" data-lead-form>
          <h2 id="bp-form-title" className="bp-form-title">{h.formTitle || 'Request a free'} <span className="bp-accent">{h.formTitleAccent || 'quote'}</span></h2>
          {h.formSubtitle && <p className="bp-form-intro">{h.formSubtitle}</p>}
          <input type="hidden" name="brand" value={m.brand || ''} />
          <input type="hidden" name="service" value={[m.equipment, m.service].filter(Boolean).join(' ')} />
          <input type="hidden" name="form" value="Brand page quote form" />
          <label className="bp-trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
          <div className="bp-form-row">
            <label><span>{l.nameLabel || 'Name'}</span><input name="name" autoComplete="name" required placeholder={l.namePlaceholder || 'Your name'} /></label>
            <label><span>{l.phoneLabel || 'Phone number'}</span><input name="phone" type="tel" autoComplete="tel" required minLength={10} placeholder={l.phonePlaceholder || 'Your phone number'} /></label>
          </div>
          {/* Jobber needs an email to create the client, as on the area page forms. */}
          <label><span>Email</span><input name="email" type="email" autoComplete="email" required placeholder="you@example.com" /></label>
          <label><span>{l.streetLabel || 'Street or cross streets'}</span><input name="street" autoComplete="street-address" placeholder={h.streetPlaceholder || ''} /></label>
          {has(h.needOptions) && (
            <label>
              <span>{h.needLabel || 'What do you need?'}</span>
              <select name="issue" defaultValue={h.needOptions[0]}>
                {h.needOptions.map((o: string) => <option key={o}>{o}</option>)}
              </select>
            </label>
          )}
          {has(h.modelChoices) && (
            <fieldset className="bp-form-chips">
              <legend>{h.modelChoicesLabel}</legend>
              {h.modelChoices.map((c: string, i: number) => (
                <label key={c} className="bp-chip-option"><input type="radio" name="model" value={c} defaultChecked={i === 0} /><span>{c}</span></label>
              ))}
            </fieldset>
          )}
          <button type="submit" className="bp-btn bp-btn--red bp-btn--block">{l.submit || 'Request service'}<Icon name="arrow" size={18} /></button>
          <p className="bp-form-done" role="status" hidden>Thanks, your request is in. We&apos;ll call you shortly; for no heat or no cooling, call <a href={TEL}>{SITE.phone}</a> now.</p>
          <p className="bp-form-error" role="alert" hidden>Sorry, your request did not send. Please call <a href={TEL}>{SITE.phone}</a>.</p>
          <p className="bp-form-call">{l.orCall || 'Or call'} <a href={TEL}>{SITE.phone}</a></p>
        </form>
      </div>
    </section>
  )
}

function Services({doc}: {doc: Doc}) {
  const s = doc.services
  if (!has(s?.groups)) return null
  const panels = s.groups.map((g: Doc, gi: number) => (
    <ol key={gi} className="bp-svc-box">
      {(g.services || []).map((it: Doc, i: number) => (
        <li key={i}><span className="bp-num">{pad(i + 1)}</span><h3 className="bp-h6">{it.title}</h3>{it.description && <p>{it.description}</p>}</li>
      ))}
    </ol>
  ))
  return (
    <Section id="services" title={s.h2}>
      <ServiceTabs tabs={s.groups.map((g: Doc) => ({name: g.name, summary: g.summary}))} panels={panels} />
    </Section>
  )
}

function Models({doc}: {doc: Doc}) {
  const m = doc.models
  if (!has(m?.series)) return null
  return (
    <Section id="models" tone="alt" title={m.h2}>
      {/* Each card is five rows of one shared grid, so photos, names, text and tags line up across cards. */}
      <div className="bp-row bp-row--4 bp-subgrid">
        {m.series.map((c: Doc, i: number) => (
          <article key={i} className="bp-card bp-model" style={{gridRow: 'span 5'}}>
            <div className="bp-model-media"><Img image={c.image} width={600} alt={`${doc.meta?.brand || ''} ${c.name || ''}`.trim()} /></div>
            <p className="bp-label bp-label--accent">{c.tag}</p>
            <h3 className="bp-h5">{c.name}</h3>
            <p>{c.summary}</p>
            {has(c.tags) ? <ul className="bp-tags">{c.tags.map((t: string) => <li key={t}>{t}</li>)}</ul> : <span />}
          </article>
        ))}
      </div>
    </Section>
  )
}

function ModelTable({doc}: {doc: Doc}) {
  const m = doc.modelTable
  if (!has(m?.columns) || !has(m?.rows)) return null
  const l = m.labels || {}
  return (
    <Section id="model-table" tone="alt" title={m.h2}>
      <div className="bp-matrix-scroll">
        <table className="bp-matrix">
          <colgroup>{[0, ...m.columns].map((_: unknown, i: number) => <col key={i} />)}</colgroup>
          <thead>
            <tr>
              <th scope="col" className="bp-matrix-first">{l.serviceColumn || 'Service'}</th>
              {m.columns.map((c: Doc, i: number) => (
                <th key={i} scope="col">{c.name && <span className="bp-label bp-label--accent">{c.name}</span>}<b>{c.label}</b>{c.note && <small>{c.note}</small>}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {m.rows.map((r: Doc, i: number) => (
              <tr key={i}>
                <th scope="row">{r.label}</th>
                {m.columns.map((_: Doc, ci: number) => <td key={ci} className={/not needed|^n\/a|checked along/i.test(r.cells?.[ci] || '') ? 'is-muted' : ''}>{r.cells?.[ci]}</td>)}
              </tr>
            ))}
          </tbody>
          {has(m.costs) && (
            <tfoot>
              <tr>
                <th scope="row">{l.costRow || 'Typical cost'}<small>{l.terms || 'Terms and conditions apply'}</small></th>
                {m.columns.map((_: Doc, i: number) => {
                  const c = m.costs[i] || {}
                  return <td key={i}>{c.caption && <small>{c.caption}</small>}<Price value={c.price} terms={false} /></td>
                })}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </Section>
  )
}

function Parts({doc}: {doc: Doc}) {
  const p = doc.parts
  if (!has(p?.items)) return null
  return (
    <Section id="parts" tone="alt" title={p.h2}>
      <Carousel label={p.h2 || 'Parts'} counter>
        {p.items.map((c: Doc, i: number) => (
          <article key={i} className="bp-card bp-part">
            <div className="bp-part-media"><Img image={c.image} width={600} alt={c.title} /></div>
            <span className="bp-num">{pad(i + 1)}</span>
            <h3 className="bp-h6">{c.title}</h3>
            {c.body && <p>{c.body}</p>}
            {has(c.ticks) && <ul className="bp-ticks">{c.ticks.map((t: string, ti: number) => <li key={ti}>{t}</li>)}</ul>}
            <div className="bp-part-foot">
              {has(c.chips) ? (
                <ul className="bp-chips">{c.chips.map((t: string, ti: number) => <li key={t} className={ti === 0 ? 'is-accent' : ''}>{t}</li>)}</ul>
              ) : (
                <><span>{c.footerLabel}</span><Price value={c.price} terms={false} /></>
              )}
            </div>
          </article>
        ))}
      </Carousel>
      {p.note && <p className="bp-note">{p.note}</p>}
    </Section>
  )
}

function Comparison({doc}: {doc: Doc}) {
  const c = doc.comparison
  if (!has(c?.options)) return null
  // Every card gets the same rows, so the labels sit level across the cards.
  const rows = Math.max(...c.options.map((o: Doc) => (o.rows || []).length))
  return (
    <Section id="comparison" title={c.h2}>
      <div className={`bp-row bp-row--${Math.min(3, c.options.length)} bp-subgrid`}>
        {c.options.map((o: Doc, i: number) => (
          <article key={i} className="bp-card bp-compare" style={{gridRow: `span ${rows + 1}`}}>
            <header className="bp-compare-head">
              <h3 className="bp-h6">{o.name}</h3>
              <Drawing kind={o.drawing} />
            </header>
            <dl>
              {(o.rows || []).map((r: Doc, ri: number) => (
                <div key={ri} className={/best fit/i.test(r.label || '') ? 'is-highlight' : ''}><dt>{r.label}</dt><dd>{r.value}</dd></div>
              ))}
            </dl>
          </article>
        ))}
      </div>
    </Section>
  )
}

function Sizing({doc}: {doc: Doc}) {
  const s = doc.sizing
  if (!s?.h2) return null
  return (
    <Section id="sizing" tone="alt" title={s.h2}>
      {(s.calloutTitle || s.calloutBody) && (
        <div className="bp-callout">
          <span className="bp-callout-icon"><Icon name="info" size={22} /></span>
          <div>{s.calloutTitle && <h3 className="bp-h6">{s.calloutTitle}</h3>}{s.calloutBody && <p>{s.calloutBody}</p>}</div>
        </div>
      )}
      {has(s.scenarios) && (
        <div className="bp-row bp-row--3">
          {s.scenarios.map((sc: Doc, i: number) => (
            <article key={i} className="bp-card bp-scenario">
              <div className="bp-scenario-media"><Drawing kind={sc.drawing} /></div>
              <h3 className="bp-h6">{sc.title}</h3>
              {sc.body && <p>{sc.body}</p>}
            </article>
          ))}
        </div>
      )}
      {s.note && <p className="bp-info-line"><span className="bp-icon-badge"><Icon name="list-checks" size={20} /></span><span>{s.note}</span></p>}
    </Section>
  )
}

function EstimateChecks({doc}: {doc: Doc}) {
  const e = doc.estimateChecks
  if (!has(e?.checks)) return null
  return (
    <section id="estimate" className="bp-section bp-section--white" aria-labelledby="estimate-title">
      <div className="bp-wrap">
        <div className="bp-estimate">
          <div className="bp-estimate-side">
            <h2 id="estimate-title" className="bp-h2">{e.h2}</h2>
            {imageUrl(e.image) && (
              <div className="bp-estimate-photo">
                <Img image={e.image} width={900} alt="A City & Suburban technician checking a system" />
                {e.count && <span className="bp-badge"><b>{e.count}</b>{e.countLabel}</span>}
              </div>
            )}
          </div>
          <ol className="bp-checks">
            {e.checks.map((c: Doc, i: number) => (
              <li key={i}>
                <span className="bp-checks-num">{pad(i + 1)}</span>
                <span className="bp-icon-badge"><Icon name={CHECK_ICONS[i % CHECK_ICONS.length]} /></span>
                <div><h3 className="bp-h6">{c.title}</h3>{c.body && <p>{c.body}</p>}</div>
              </li>
            ))}
          </ol>
        </div>
        {has(e.routes) && (
          <div className="bp-routes">
            {e.routesHeading && <h3 className="bp-h4 bp-routes-title"><span className="bp-icon-badge"><Icon name="route" /></span>{e.routesHeading}</h3>}
            <ol className="bp-routes-row">
              {e.routes.map((r: Doc, i: number) => (
                <li key={i} className={`bp-route bp-route--${['accent', 'warn', 'blue'][i % 3]}`}>
                  <span className="bp-route-num">{i + 1}</span>
                  <h4 className="bp-h6">{r.title}</h4>
                  {r.body && <p>{r.body}</p>}
                </li>
              ))}
            </ol>
          </div>
        )}
        {(e.routesNote || e.costNote) && (
          <p className="bp-note-box">
            <span className="bp-icon-badge"><Icon name="clipboard" size={20} /></span>
            <span>
              {e.routesNote}
              {e.costNote && <>{e.routesNote && <br />}{e.costNote} <a href="#pricing">{e.costLink || 'price table'}</a>.</>}
            </span>
          </p>
        )}
      </div>
    </section>
  )
}

function Installations({doc}: {doc: Doc}) {
  const s = doc.installations
  // A photo row without photos is only arrows: the section shows once Sanity has at least one photo.
  const photos = (s?.photos || []).filter((p: Doc) => imageUrl(p.image))
  if (!photos.length) return null
  return (
    <Section id="installations" title={s.h2}>
      <Carousel label={s.h2 || 'Setups we service'}>
        {photos.map((p: Doc, i: number) => (
          <figure key={i} className="bp-slide">
            <Img image={p.image} width={900} alt={p.caption || ''} />
            {p.caption && <figcaption>{p.caption}</figcaption>}
          </figure>
        ))}
      </Carousel>
    </Section>
  )
}

function Pricing({doc}: {doc: Doc}) {
  const p = doc.pricing
  if (!p?.h2) return null
  const l = p.labels || {}
  return (
    <Section id="pricing" title={p.h2}>
      {has(p.fees) && (
        <div className="bp-row bp-row--3 bp-fees">
          {p.fees.map((f: Doc, i: number) => (
            <article key={i} className="bp-card bp-fee">
              <p className="bp-label">{f.label}</p>
              <p className="bp-fee-price">{f.price}</p>
              {f.price && f.terms && <small className="bp-terms">{f.terms}</small>}
              {f.note && <p>{f.note}</p>}
            </article>
          ))}
        </div>
      )}
      <div className="bp-price-grid">
        {has(p.repairs) && (
          <div className="bp-card bp-price-table">
            <div className="bp-price-table-head"><span>{p.repairsTitle}</span><span>{l.priceColumn || 'Price'}</span></div>
            <ul>
              {p.repairs.map((r: Doc, i: number) => (
                <li key={i}><div><b>{r.item}</b>{r.note && <small>{r.note}</small>}</div><Price value={r.range} terms={false} /></li>
              ))}
            </ul>
            {p.sourceNote && <p className="bp-price-table-note">{clean(p.sourceNote)}</p>}
          </div>
        )}
        {(has(p.included) || p.financingTitle) && (
          <aside className="bp-included">
            <span className="bp-icon-badge bp-icon-badge--navy"><Icon name="shield" /></span>
            <h3 className="bp-h5">{l.includedTitle || 'With every price'}</h3>
            {has(p.included) && <ul className="bp-ticks bp-ticks--light">{p.included.map((t: string, i: number) => <li key={i}>{t}</li>)}</ul>}
            {(p.financingTitle || p.financingBody) && (
              <div className="bp-incentives">
                {p.financingTitle && <p className="bp-label">{p.financingTitle}</p>}
                {p.financingBody && <p>{p.financingBody}</p>}
                <a href={SITE.finance} target="_blank" rel="noopener noreferrer">Apply for financing</a>
              </div>
            )}
            <a className="bp-btn bp-btn--light bp-btn--block" href="#quote">{l.cta || 'Get a price'}<Icon name="arrow" size={18} /></a>
          </aside>
        )}
      </div>
      {has(p.tiles) && (
        <ul className="bp-row bp-row--3 bp-medians">
          {p.tiles.map((m: Doc, i: number) => <li key={i} className="bp-card"><b>{m.value}</b><span>{m.label}</span></li>)}
        </ul>
      )}
      {clean(p.tilesSource) && <p className="bp-note">{clean(p.tilesSource)}</p>}
    </Section>
  )
}

function WhoYoureCalling({doc}: {doc: Doc}) {
  const t = doc.whoYoureCalling
  if (!t?.h2) return null
  const stats: Doc[] = t.stats || []
  const icon = (label: string) => (/owner/i.test(label) ? 'user' : /techn|licen|nate/i.test(label) ? 'shieldCheck' : /bbb|rating/i.test(label) ? 'award' : 'home')
  return (
    <Section id="about" tone="navy" title={t.h2}>
      <div className="bp-trust">
        <div className="bp-trust-photo">
          <Img image={t.image} width={900} alt="City & Suburban Heating & Cooling" />
          <span className="bp-trust-pin"><Icon name="pin" size={16} />{SITE.address}</span>
        </div>
        <div className="bp-facts">
          {stats.map((f, i) => (
            <div key={i} className="bp-fact">
              {f.label && <p className="bp-label bp-label--accent"><Icon name={icon(f.label)} size={16} />{f.label}</p>}
              <p className="bp-fact-value">{f.value}</p>
              {f.body && <p>{f.body}</p>}
            </div>
          ))}
          <div className="bp-fact bp-fact--wide bp-fact--google">
            <span className="bp-fact-g"><GoogleMark size={36} /></span>
            <p className="bp-fact-value">{SITE.google.rating}<small>/5</small></p>
            <span className="bp-fact-rule" aria-hidden="true" />
            <div className="bp-fact-stars"><Stars className="bp-stars bp-stars--gold" /><p>{SITE.google.count} Google reviews</p></div>
            <p className="bp-label bp-fact-tag"><Icon name="check" size={16} />{t.labels?.ratingTag || 'Google rating'}</p>
          </div>
        </div>
      </div>
      {has(t.points) && (
        <div className="bp-points">
          {t.points.map((p: Doc, i: number) => (
            <div key={i}><span className="bp-icon-badge bp-icon-badge--navy"><Icon name={['fileCheck', 'shieldCheck', 'clock'][i % 3]} /></span><h3 className="bp-h6">{p.title}</h3>{p.body && <p>{p.body}</p>}</div>
          ))}
        </div>
      )}
    </Section>
  )
}

function Reviews({doc}: {doc: Doc}) {
  const r = doc.reviews
  if (!has(r?.reviews)) return null
  const l = r.labels || {}
  return (
    <Section id="reviews" title={r.h2}>
      <div className="bp-card bp-review-bar">
        <a href={SITE.mapsPlace} target="_blank" rel="noopener noreferrer"><GoogleMark size={26} /><b>{SITE.google.rating}</b><small>{SITE.google.count} Google reviews</small></a>
        <span className="bp-rating-sep" aria-hidden="true" />
        <span><YelpMark size={26} /><b>{SITE.yelp.rating}</b><small>{l.yelpLabel || 'on Yelp'}</small></span>
      </div>
      <Carousel label={r.h2 || 'Reviews'}>
        {r.reviews.map((c: Doc, i: number) => (
          <article key={i} className="bp-card bp-review">
            <header>
              <span className="bp-avatar" aria-hidden="true">{(c.name || '?').charAt(0)}</span>
              <div><b>{c.name}</b><small>{c.source}</small></div>
              {/google/i.test(c.source || '') ? <GoogleMark size={20} /> : /yelp/i.test(c.source || '') ? <YelpMark size={20} /> : null}
            </header>
            <Stars className="bp-stars bp-stars--gold" />
            <blockquote>{/^[“"]/.test(c.text || '') ? c.text : `“${c.text}”`}</blockquote>
            {c.url && <a href={c.url} target="_blank" rel="noopener noreferrer">{l.viewLink || 'View on Google'}</a>}
          </article>
        ))}
      </Carousel>
    </Section>
  )
}

function TrustBand({doc}: {doc: Doc}) {
  const items: string[] = doc.trustBand?.items || []
  if (!items.length) return null
  return (
    <section className="bp-trustband" aria-label="Why customers choose us">
      <ul className="bp-wrap">{items.map((t, i) => <li key={i}><span className="bp-icon-badge bp-icon-badge--glass"><Icon name="check" size={16} /></span>{t}</li>)}</ul>
    </section>
  )
}

function Process({doc}: {doc: Doc}) {
  const p = doc.process
  if (!has(p?.steps)) return null
  return (
    <Section id="process" tone="alt" title={p.h2}>
      <ol className={`bp-row bp-row--${Math.min(4, p.steps.length)} bp-steps`}>
        {p.steps.map((s: Doc, i: number) => (
          <li key={i} className={`bp-card bp-step${i === p.steps.length - 1 ? ' is-last' : ''}`}>
            <span className="bp-step-num">{i + 1}</span>
            <h3 className="bp-h6">{s.title}</h3>
            {s.body && <p>{s.body}</p>}
          </li>
        ))}
      </ol>
    </Section>
  )
}

/* The service-area map: a drawn base map of Chicago's North and West Sides with the lake to the east. Each pin
   Sanity lists that the map has a spot for sits on it; any other pin is shown as a chip under the map. */
const MAP_W = 1200
const MAP_H = 560
const PIN_SPOTS: Record<string, {x: number; y: number; side?: 'r'}> = {
  'rogers park': {x: 560, y: 40, side: 'r'},
  edgewater: {x: 560, y: 95, side: 'r'},
  uptown: {x: 520, y: 150, side: 'r'},
  lakeview: {x: 470, y: 205, side: 'r'},
  wrigleyville: {x: 470, y: 205, side: 'r'},
  'lincoln park': {x: 470, y: 290, side: 'r'},
  'old town': {x: 455, y: 350, side: 'r'},
  'logan square': {x: 330, y: 230},
  bucktown: {x: 420, y: 270},
  'humboldt park': {x: 250, y: 330},
  'wicker park': {x: 420, y: 330},
  'ukrainian village': {x: 360, y: 395},
  'west town': {x: 330, y: 360},
  'west loop': {x: 470, y: 455},
  pilsen: {x: 420, y: 520},
}
const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`
const PinMark = ({w = 22, h = 28}: {w?: number; h?: number}) => (
  <svg width={w} height={h} viewBox="0 0 22 28" aria-hidden="true">
    <path d="M11 1C5.5 1 1.5 5.2 1.5 10.4C1.5 17.3 11 27 11 27C11 27 20.5 17.3 20.5 10.4C20.5 5.2 16.5 1 11 1Z" fill="#DD382B" stroke="#FFFFFF" strokeWidth="1.5" />
    <circle cx="11" cy="10.5" r="3.5" fill="#FFFFFF" />
  </svg>
)

function BaseMap() {
  const v = Array.from({length: 50}, (_, i) => `M${12 + i * 24} 0V560`).join(' ')
  const h = Array.from({length: 26}, (_, i) => `M0 ${11 + i * 22}H1200`).join(' ')
  return (
    <svg className="bp-map-base" viewBox={`0 0 ${MAP_W} ${MAP_H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect width="1200" height="560" fill="#E9EDF1" />
      <path d={v} fill="none" stroke="#F4F6F8" />
      <path d={h} fill="none" stroke="#F4F6F8" />
      <g fill="#D7E6D1"><rect x="230" y="300" width="60" height="40" rx="4" /><rect x="520" y="250" width="40" height="110" rx="4" /><rect x="300" y="200" width="30" height="24" rx="4" /></g>
      <path d="M0 120H1200 M0 190H1200 M0 260H1200 M0 330H1200 M0 400H1200 M0 470H1200 M140 0V560 M260 0V560 M380 0V560 M500 0V560" fill="none" stroke="#FFFFFF" strokeWidth="3" />
      <path d="M140 60L300 200L420 300L520 420" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinejoin="round" />
      <path d="M360 0C372 80 380 160 400 240C420 320 430 380 480 430C520 470 560 500 600 560" fill="none" stroke="#C9DDEB" strokeWidth="6" strokeLinecap="round" />
      <path d="M640 0C626 70 610 140 596 210C584 270 574 330 566 380C560 420 556 470 560 560L1200 560L1200 0Z" fill="#C9DDEB" />
    </svg>
  )
}

function ServiceArea({doc}: {doc: Doc}) {
  const a = doc.serviceArea
  if (!a?.h2) return null
  const pins: string[] = (a.mapPins || []).map((p: Doc) => p.name).filter(Boolean)
  const placed = pins.filter((p) => PIN_SPOTS[p.toLowerCase()])
  const extra = pins.filter((p) => !PIN_SPOTS[p.toLowerCase()])
  return (
    <Section
      id="areas"
      tone="navy"
      title={a.h2}
      head={<a className="bp-link-accent" href={SITE.mapsPlace} target="_blank" rel="noopener noreferrer">{a.mapLink || 'Open in Google Maps'}<Icon name="arrowUpRight" size={14} /></a>}
    >
      <div className="bp-map">
        <a className="bp-map-canvas" href={SITE.mapsPlace} target="_blank" rel="noopener noreferrer" aria-label={`${SITE.name} service area on Google Maps: ${pins.join(', ')}`}>
          <BaseMap />
          {placed.map((p) => {
            const s = PIN_SPOTS[p.toLowerCase()]
            const pos = s.side === 'r' ? {right: pct(MAP_W - s.x, MAP_W), top: pct(s.y, MAP_H)} : {left: pct(s.x, MAP_W), top: pct(s.y, MAP_H)}
            return <span key={p} className={`bp-map-pin${s.side === 'r' ? ' bp-map-pin--r' : ''}`} style={pos}><PinMark /><span>{p}</span></span>
          })}
          <span className="bp-map-shop" style={{left: pct(330, MAP_W), top: pct(372, MAP_H)}}>
            <span className="bp-map-shop-ring" />
            <svg className="bp-map-shop-pin" width="36" height="46" viewBox="0 0 36 46" aria-hidden="true">
              <path d="M18 1.5C9 1.5 2 8.4 2 17C2 28.5 18 44.5 18 44.5C18 44.5 34 28.5 34 17C34 8.4 27 1.5 18 1.5Z" fill="#09263A" stroke="#FFFFFF" strokeWidth="2" />
              <circle cx="18" cy="17" r="8.5" fill="#FFFFFF" />
              <path d="M12 18l6-5 6 5v6h-12z" fill="#DD382B" />
            </svg>
            <span className="bp-map-shop-name">{SITE.shortName}</span>
          </span>
          {a.mapOutsideLabel && (
            <span className="bp-map-off" style={{left: pct(20, MAP_W), top: pct(24, MAP_H)}}>
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M17 17L7 7M7 15V7h8" fill="none" stroke="#AF281D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <PinMark w={14} h={18} />
              {a.mapOutsideLabel}
            </span>
          )}
          <span className="bp-map-lake" style={{left: pct(820, MAP_W), top: pct(270, MAP_H)}}>{a.mapWaterLabel || 'Lake Michigan'}</span>
        </a>
        <div className="bp-map-card">
          <img src="/brands/cs/city-suburban-transparent-logo.png" alt="" width={140} height={50} />
          <div className="bp-map-card-body">
            <h3 className="bp-h5">{SITE.name}</h3>
            <p className="bp-map-address"><Icon name="pin" size={20} />{SITE.address}</p>
          </div>
          {a.shop?.status && <p className="bp-map-hours"><span aria-hidden="true" />{a.shop.status}</p>}
          <a className="bp-btn bp-btn--red bp-btn--block" href={SITE.mapsDirections} target="_blank" rel="noopener noreferrer"><Icon name="navigate" size={18} />{a.shop?.cta || 'Get directions'}</a>
        </div>
        {extra.length > 0 && <ul className="bp-map-extra">{extra.map((p) => <li key={p}><PinMark w={14} h={18} />{p}</li>)}</ul>}
      </div>
      {has(a.areas) && (
        <div className={`bp-row bp-row--${Math.min(4, a.areas.length)} bp-regions`}>
          {a.areas.map((r: Doc, i: number) => (
            <div key={i} className="bp-region"><h3 className="bp-h6"><span>{pad(i + 1)}</span>{r.name}</h3>{r.neighborhoods && <p>{r.neighborhoods}</p>}</div>
          ))}
        </div>
      )}
    </Section>
  )
}

function Faq({doc}: {doc: Doc}) {
  const f = doc.faq
  if (!has(f?.items)) return null
  const shown = 8
  return (
    <section id="faq" className="bp-section bp-section--alt" aria-labelledby="faq-title">
      <div className="bp-wrap bp-faq">
        <div className="bp-faq-side">
          <h2 id="faq-title" className="bp-h3">{f.h2}</h2>
          <div className="bp-faq-call">
            <Img image={f.image} width={800} alt="" />
            <div>
              <p className="bp-h6">{f.labels?.photoCardTitle || 'Didn’t find the question?'}</p>
              <a className="bp-btn bp-btn--red" href={TEL}><Icon name="phone" size={18} />Call {SITE.phone}</a>
            </div>
          </div>
          <div className="bp-card bp-faq-proof">
            <div><GoogleMark size={34} /><span><b>{SITE.google.rating} <Stars className="bp-stars bp-stars--gold" /></b><small>{SITE.google.count} Google reviews</small></span></div>
            {f.trustCard?.title && <div><span className="bp-icon-badge bp-icon-badge--accent"><Icon name="shield" /></span><span><b>{f.trustCard.title}</b><small>{f.trustCard.line}</small></span></div>}
          </div>
        </div>
        <div className={`bp-faq-list${f.items.length > shown ? ' has-more' : ''}`}>
          {f.items.map((q: Doc, i: number) => (
            <details key={i} className={`bp-faq-item${i >= shown ? ' is-extra' : ''}`} open={i === 0}>
              <summary><span className="bp-faq-num">{pad(i + 1)}</span><span className="bp-faq-q">{q.question}</span><span className="bp-faq-pm" aria-hidden="true" /></summary>
              <p>{q.answer}</p>
            </details>
          ))}
          {f.items.length > shown && (
            <label className="bp-faq-more">
              <input type="checkbox" />
              <span>{f.mobile?.seeAll || `See all ${f.items.length} questions`}</span>
            </label>
          )}
        </div>
      </div>
    </section>
  )
}

function Closing({doc}: {doc: Doc}) {
  const c = doc.closingCta
  if (!c?.h2) return null
  const bg = imageUrl(c.image, 2000)
  const partners = (c.partnerBrands || []).map((b: Doc) => ({name: b.name, logo: logoFor(b.name, b.logo)})).filter((b: Doc) => b.logo)
  return (
    <section id="closing" className="bp-closing" aria-labelledby="closing-title">
      {bg && <img className="bp-closing-bg" src={bg} alt="" loading="lazy" />}
      <div className="bp-wrap">
        <h2 id="closing-title" className="bp-h2">{c.h2}</h2>
        {c.body && <p className="bp-closing-text">{c.body}</p>}
        <div className="bp-hero-actions">
          <a className="bp-btn bp-btn--red" href={TEL}><Icon name="phone" size={18} />Call {SITE.phone}</a>
          <a className="bp-btn bp-btn--outline" href="#quote">{c.secondaryCta || 'Get a free quote'}</a>
        </div>
        {has(c.haveReady) && (
          <div className="bp-ready">
            <div className="bp-ready-head">
              <span className="bp-ready-icon"><Icon name="clipboard" size={26} /></span>
              <h3 className="bp-h5">{c.labels?.haveReadyTitle || 'Have these ready'}</h3>
              <a className="bp-link-accent" href={TEL}>Call {SITE.phone}<Icon name="arrow" size={14} /></a>
            </div>
            <ul>{c.haveReady.map((t: string, i: number) => <li key={i}><span className="bp-icon-badge bp-icon-badge--glass"><Icon name="check" /></span>{t}</li>)}</ul>
          </div>
        )}
        {partners.length > 0 && (
          <ul className="bp-partners" aria-label="Brands we service">
            {partners.map((b: Doc, i: number) => <li key={i} className={b.logo.dark ? 'is-dark' : undefined}><img src={b.logo.src} alt={`${b.name} logo`} loading="lazy" decoding="async" style={tileLogo(b.logo.ratio)} /></li>)}
          </ul>
        )}
      </div>
    </section>
  )
}

function SiblingLinks({doc, link}: {doc: Doc; link: (u?: string) => string | null}) {
  const o = doc.siblingLinks
  // Only cards whose page is live are shown, so nothing here leads to a 404.
  const cards = (o?.relatedCards || []).map((c: Doc) => ({...c, href: link(c.url)})).filter((c: Doc) => c.href)
  const brands = (o?.otherBrands || []).map((b: Doc) => ({...b, href: link(b.url)})).filter((b: Doc) => b.href)
  if (!cards.length && !brands.length) return null
  return (
    <Section id="other-brands" title={o.h2}>
      {cards.length > 0 && (
        <div className="bp-row bp-row--3">
          {cards.map((e: Doc, i: number) => (
            <a key={i} className="bp-card bp-equip" href={e.href}>
              <div className="bp-equip-media"><Img image={e.image} width={700} alt={e.title} /></div>
              <div className="bp-equip-body"><span><b>{e.title}</b>{e.subtitle && <small>{e.subtitle}</small>}</span><span className="bp-round-arrow"><Icon name="arrow" size={16} /></span></div>
            </a>
          ))}
        </div>
      )}
      {brands.length > 0 && (
        <div className="bp-row bp-row--4 bp-logos">
          {brands.map((b: Doc, i: number) => (
            <a key={i} className="bp-card bp-logo-card" href={b.href}>
              {(() => {
                const name = splitPath(String(b.url || '').replace(/^\/(services|brands)\//, '/'))[0] || str(b.label).split(' ')[0]
                const l = logoFor(name, b.logo)
                return l && <span className={`bp-logo-tile${l.dark ? ' is-dark' : ''}`}><img src={l.src} alt={`${str(b.label).split(' ')[0]} logo`} loading="lazy" decoding="async" style={tileLogo(l.ratio)} /></span>
              })()}
              <span>{b.label}<Icon name="arrow" size={14} /></span>
            </a>
          ))}
        </div>
      )}
    </Section>
  )
}

function Library({doc}: {doc: Doc}) {
  const lib = doc.library
  // A guide with no heading, intro or sections is not written yet: its tab is left out.
  const guides = (lib?.guides || []).filter((g: Doc) => g.title || g.intro || has(g.sections))
  if (!guides.length) return null
  const inThis = lib.labels?.inThisGuideTitle || 'In this guide'
  const n = guides.length
  const tabs = guides.map((g: Doc, i: number) => (
    <span key={i} className="bp-lib-tab-in">
      <span className="bp-lib-tab-icon"><Icon name={['file', 'home', 'pin', 'wrench'][i % 4]} size={20} /></span>
      <span><small>{g.label || `Guide ${pad(i + 1)}`}</small><b>{g.title}</b></span>
      <span className="bp-lib-tab-go"><Icon name="chevronRight" size={18} /></span>
    </span>
  ))
  const nav = guides.map((g: Doc, i: number) => (
    has(g.sections) ? (
      <nav key={i} className="bp-lib-toc" aria-label={inThis}>
        <p className="bp-label">{inThis}</p>
        <ul>{g.sections.map((s: Doc, si: number) => <li key={si}><a href={`#guide-${i}-${si}`}>{s.title}</a></li>)}</ul>
      </nav>
    ) : null
  ))
  const panels = guides.map((g: Doc, i: number) => (
    <article key={i} className="bp-card bp-guide">
      <header className="bp-guide-head">
        <Img image={g.image} width={1200} alt="" />
        <div><p className="bp-label bp-label--accent">{g.progress || `Guide ${pad(i + 1)} / ${pad(n)}`}</p><h3 className="bp-h4">{g.title}</h3></div>
      </header>
      <div className="bp-guide-body">
        {g.intro && <p className="bp-guide-intro">{g.intro}</p>}
        {has(g.stats) && <ul className="bp-guide-stats">{g.stats.map((s: Doc, si: number) => <li key={si}><b>{s.value}</b><span>{s.label}</span></li>)}</ul>}
        {(g.sections || []).map((s: Doc, si: number) => (
          <section key={si} id={`guide-${i}-${si}`} className="bp-guide-section"><h4 className="bp-h6">{s.title}</h4><p>{s.body}</p></section>
        ))}
      </div>
    </article>
  ))
  return (
    <Section id="library" title={lib.h2}>
      <LibraryTabs tabs={tabs} panels={panels} nav={nav} />
    </Section>
  )
}

/* ---------- page ---------- */

// Removes editor notes ("[CONFIRM: ...]") from every text field before anything is shown.
export function scrub(v: any): any {
  if (typeof v === 'string') return /\[(CONFIRM|TODO|NOTE)/i.test(v) ? clean(v) : v
  if (Array.isArray(v)) return v.map(scrub)
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, scrub(x)]))
  return v
}

export function BrandServicePage({doc: raw, brandHref, livePaths}: {doc: Doc; brandHref: string; livePaths: string[]}) {
  const doc = scrub(raw)
  const link = makeLinker(livePaths)
  const booking = doc.bookingPill
  return (
    <div className="bp">
      <Hero doc={doc} brandHref={brandHref} />
      <Services doc={doc} />
      <Models doc={doc} />
      <ModelTable doc={doc} />
      <Parts doc={doc} />
      <Comparison doc={doc} />
      <Sizing doc={doc} />
      <EstimateChecks doc={doc} />
      <Installations doc={doc} />
      <Pricing doc={doc} />
      <WhoYoureCalling doc={doc} />
      <Reviews doc={doc} />
      <TrustBand doc={doc} />
      <Process doc={doc} />
      <ServiceArea doc={doc} />
      <Faq doc={doc} />
      <Closing doc={doc} />
      <SiblingLinks doc={doc} link={link} />
      <Library doc={doc} />
      <BookingToggle label={booking?.label || 'Schedule service 24/7'} phone={SITE.phone} />
    </div>
  )
}
