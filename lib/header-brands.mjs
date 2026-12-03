// Fills the header's brand slots from the published brand pages, so the menu only ever links to pages that exist:
//   <!--CH_BRANDS-->       brand links (the four with the most pages), as <li>s
//   <!--CH_BRAND_LOGOS-->  up to six brand logo tiles
//   <!--CH_KINDS-->        one link per kind of equipment, opening the brands hub with that filter on
import {CATEGORIES, brandPath, BRANDS_PATH} from './brands.mjs'
import {brandLogo, logoWidth} from './brand-logos.mjs'

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

export function fillHeaderBrands(header, brands = []) {
  const top = [...brands].sort((a, b) => b.liveCount - a.liveCount)
  const links = top.slice(0, 4).map((b) => `<li><a href="${brandPath(b.slug)}">${esc(b.name)}</a></li>`).join('')
  const logos = top.slice(0, 6).map((b) => {
    const l = brandLogo(b.slug) || brandLogo(b.name)
    if (!l) return `<a class="ch-logo-tile" href="${brandPath(b.slug)}">${esc(b.name)}</a>`
    const w = logoWidth(l.ratio, {area: 1500, maxW: 76, maxH: 30})
    return `<a class="ch-logo-tile${l.dark ? ' is-dark' : ''}" href="${brandPath(b.slug)}" aria-label="${esc(b.name)}"><img src="${l.src}" alt="${esc(b.name)} logo" style="width:${w}px;max-width:none" loading="lazy" decoding="async"></a>`
  }).join('')
  const kinds = new Set(brands.flatMap((b) => b.pages.map((p) => p.cat)))
  const kindLinks = Object.entries(CATEGORIES).filter(([k]) => kinds.has(k))
    .map(([k, label]) => `<li><a href="${BRANDS_PATH}/#${k.replace(/\s+/g, '-')}">${esc(label)}</a></li>`).join('')
  return header
    .replace('<!--CH_BRANDS-->', links)
    .replace('<!--CH_BRAND_LOGOS-->', logos)
    .replace('<!--CH_KINDS-->', kindLinks)
}
