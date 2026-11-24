// The brands hub and brand pages are built only from brand pages published in Sanity: a brand appears on
// /brands/ and gets its own /brands/<brand>/ page as soon as its first page is published, and not before.

export const BRANDS_PATH = '/brands';
export const slugify = (s = '') => String(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** "/carrier/furnace-repair-chicago/" -> ["carrier", "furnace-repair-chicago"] */
export const splitPath = (path = '') => String(path).split('/').filter(Boolean);
export const brandPath = (brandSlug) => `${BRANDS_PATH}/${brandSlug}/`;
/** The public address of a page from its Sanity `path` field. */
export const pagePath = (path) => `${BRANDS_PATH}/${splitPath(path).join('/')}/`;

// Equipment kinds, in the order the hub lists them, with the word used on cards.
export const CATEGORIES = {
  furnace: 'Furnaces',
  'air conditioner': 'Air conditioners',
  'heat pump': 'Heat pumps',
  boiler: 'Boilers',
  'tankless water heater': 'Tankless water heaters',
  'water heater': 'Water heaters',
  thermostat: 'Thermostats',
};
export const categoryOf = (equipment = '') => {
  const e = String(equipment).toLowerCase();
  return Object.keys(CATEGORIES).find((k) => e.includes(k)) || 'other';
};

/**
 * Brands with at least one published page, each with its pages, sorted by page count then name.
 * @param {{brand: string, equipment?: string, service?: string, title?: string, path: string, image?: string}[]} pages
 */
export function buildBrands(pages = []) {
  const map = new Map();
  for (const p of pages) {
    const [brandSlug, pageSlug] = splitPath(p?.path);
    if (!brandSlug || !pageSlug || !p.brand) continue;
    if (!map.has(brandSlug)) map.set(brandSlug, { slug: brandSlug, name: p.brand, pages: [] });
    map.get(brandSlug).pages.push({ ...p, pageSlug, href: pagePath(p.path), cat: categoryOf(p.equipment) });
  }
  const order = Object.keys(CATEGORIES);
  const brands = [...map.values()];
  for (const b of brands) {
    b.pages.sort((x, y) => order.indexOf(x.cat) - order.indexOf(y.cat) || String(x.title).localeCompare(String(y.title)));
    b.liveCount = b.pages.length;
  }
  return brands.sort((a, b) => b.liveCount - a.liveCount || a.name.localeCompare(b.name));
}
