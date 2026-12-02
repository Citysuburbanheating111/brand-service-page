// The brand logos from the brand cluster pages (logeshmaximus.github.io/city-suburban-brand-pages): each brand's
// real logo, from Wikimedia Commons or the brand's own website, in public/brand-logos/ (transparent edges trimmed).
// They replace the small icons saved in Sanity, so every card and logo strip shows the same sharp logo.
import {slugify} from './brands.mjs'

// slug: [file type, width / height]
const FILES = {"amana":["png",4.44],"american-standard":["png",8.26],"ao-smith":["png",3.68],"aprilaire":["svg",4.53],"armstrong":["png",4.0],"bosch":["png",4.44],"bradford-white":["png",4.23],"bryant":["svg",1.89],"buderus":["png",3.82],"burnham":["png",5.46],"carrier":["png",2.5],"coleman":["png",6.76],"comfortmaker":["png",6.43],"daikin":["png",4.67],"ducane":["png",4.46],"ecobee":["png",5.08],"ecosmart":["png",3.26],"fujitsu":["png",2.05],"goodman":["png",2.86],"gree":["png",3.76],"heil":["png",2.88],"honeywell":["png",5.61],"lennox":["png",3.41],"lg":["png",2.25],"lochinvar":["svg",5.29],"luxaire":["png",3.71],"mitsubishi":["png",2.0],"mrcool":["svg",4.24],"navien":["png",7.41],"nest":["png",2.87],"noritz":["png",3.83],"payne":["png",1.0],"peerless":["png",1.4],"pioneer":["png",6.84],"rheem":["png",1.0],"rinnai":["png",4.59],"ruud":["png",1.39],"samsung":["png",6.49],"slant-fin":["png",2.73],"state":["svg",3.45],"takagi":["png",2.64],"tempstar":["png",4.44],"trane":["png",3.57],"triangle-tube":["svg",3.19],"utica":["svg",2.62],"viessmann":["png",4.07],"weil-mclain":["svg",7.77],"whirlpool":["png",1.83],"york":["png",4.83]}

// Logos these brands publish only in white: shown on a dark tile.
const DARK = new Set(['bradford-white', 'aprilaire', 'weil-mclain', 'lochinvar', 'takagi', 'luxaire', 'triangle-tube'])

// Names Sanity writes differently from the logo file names.
const ALIASES = {'a-o-smith': 'ao-smith', 'google-nest': 'nest', 'state-water-heaters': 'state', 'mr-cool': 'mrcool', 'slantfin': 'slant-fin'}

/** The brand's logo by name or slug: {src, dark, ratio}, or null when there is none. */
export function brandLogo(nameOrSlug) {
  const s = slugify(nameOrSlug)
  const slug = ALIASES[s] || s
  const f = FILES[slug]
  return f ? {src: `/brands/brand-logos/${slug}.${f[0]}`, dark: DARK.has(slug), ratio: f[1]} : null
}

/**
 * One visual size for every logo: the same area whatever its shape, so a square logo and a long wordmark look
 * equally heavy, within a maximum width and height. Returns the width in px (the height follows).
 */
export function logoWidth(ratio, {area, maxW, maxH}) {
  const r = ratio || 3
  return Math.round(Math.min(Math.sqrt(area * r), maxW, maxH * r))
}
