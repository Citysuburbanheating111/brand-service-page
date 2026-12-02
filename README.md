# City & Suburban brand pages

Next.js app for **citysuburbanheating.com/brands**, reading City & Suburban's Sanity project **`boolyxr0`**
("Service Pages", Studio menu **Brand pages**, document type `brandPage`). Modelled on the Highlights Chicago brand
pages app; everything here is City & Suburban's own: design system, header, footer, phone, address and content.

| Address | Page | Content from |
|---|---|---|
| `/brands/` | Every brand with a published page | published `brandPage` documents |
| `/brands/<brand>/` | One brand's published pages (404 until the brand has one) | same |
| `/brands/<brand>/<page>/` | The brand service page; its address is the document's `path` field | the `brandPage` document |
| `/brands/sitemap.xml` | Hub, brands and published pages, read fresh from Sanity on every request | same |
| `/brands/studio/` | The Studio (brand pages only), with **QC** and **Presentation** tabs | Sanity |

Every URL ends in `/`, like the rest of citysuburbanheating.com (`trailingSlash: true`). The bare Vercel address
redirects to `/brands/`, and `/studio` to `/brands/studio/`. Every file the app serves, including its `_next`
assets, is under `/brands`, so it never collides with the other apps on the domain (`/services`, `/service-areas`,
`/service-area`, `/_next`, `/cs-assets`).

## Publishing flow

1. Write or edit a page in the Studio. The **QC** tab lists anything that locks Publish. **Presentation** shows the draft as a real page.
2. **Publish.** The Sanity webhook calls `https://<app>.vercel.app/brands/api/revalidate/` (the full address: the short `/api/revalidate` is redirected to a trailing slash first and fails); the page, the listings and the sitemap refresh at once.
3. Live through the Cloudflare Worker in `cloudflare/` (route `citysuburbanheating.com/brands*`).

Until `NEXT_SITE_URL` is the live domain, every page is `noindex`. After that, only requests that come through the
Worker (header `x-hc-proxy: brands`) are indexable; the vercel.app copy, the Studio and `/api` never are.

## Environment

See `.env.example` (no `NEXT_PUBLIC_` names). Real values live in `.env.local` (ignored by git) and in Vercel.

## Code

- `components/landing/BrandServicePage.tsx`: the brand page, section by section, from the `brandPage` fields. Empty sections, photo rows without photos, unwritten library guides and `[CONFIRM: …]` notes are left out. Links to other brand pages point here only when that page is live.
- `public/assets/css/brand-page.css`: its styles in City & Suburban tokens; `collections.css`: the hub and brand pages; `live-chrome.css` + `lib/chrome.mjs`: the live header and footer (copied from the area pages app).
- `app/api/lead/route.ts`: the quote form (Resend email + Zapier to Jobber, same as the area pages).
- `sanity/schemaTypes/`, `lib/brand-page/qc.ts`, `sanity/brand-pages/*.json`: the `brandPage` schema and Studio QC, copied from `Citysuburbanheating111/service-page` (PR 14). Keep both in step.
- `cloudflare/`: the Worker and the go-live steps.

```
npm install
npm run dev                  # http://localhost:3000/brands/ (published pages only)
node scripts/dev-local.mjs   # http://localhost:3010/brands/ with drafts, for local review
npm run build
node scripts/test-structured-data.mjs
node --experimental-strip-types scripts/test-lead.mjs
npm run sanity:list          # every brand page and its address (token from .env.local, never printed)
```

