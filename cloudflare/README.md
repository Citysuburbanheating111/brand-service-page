# Going live on citysuburbanheating.com/brands

The brand pages stay on their own Vercel app (basePath `/brands`). A Cloudflare Worker on the live domain forwards
`/brands*` to it unchanged. Before deploying, set `ORIGIN` at the top of `worker.js` to the app's vercel.app address.

The Worker does not touch the other Workers on the zone (`/services`, `/service-areas*`, `/service-area/*`,
`/_next/*`, `/cs-assets/*`) or WordPress: it answers only on `/brands*` (and optionally `/robots.txt`), and passes
anything like `/brandsxyz` straight through to WordPress.

## Order (do not skip step 1)

1. **Vercel → Settings → Environment Variables (Production):** set `NEXT_SITE_URL` to
   `https://citysuburbanheating.com`, then redeploy. Canonicals, the sitemap and Open Graph links then use the live
   domain. The vercel.app address stays noindex, because only requests carrying the Worker's `x-hc-proxy: brands`
   header are indexable.
2. **Cloudflare → Workers & Pages → Create Worker** named `city-suburban-brand-pages`, paste `worker.js`, deploy.
   Or run `npx wrangler deploy` from this folder.
3. **Worker → Settings → Domains & Routes → Add route**, zone `citysuburbanheating.com`:
   - `citysuburbanheating.com/brands*` (required). No www route: www already redirects to the bare domain.
   - `citysuburbanheating.com/robots.txt` (optional: appends `Sitemap: https://citysuburbanheating.com/brands/sitemap.xml`).
     Leave it out if the sitemap line is added to robots.txt in WordPress instead.
4. **Google Search Console:** submit `https://citysuburbanheating.com/brands/sitemap.xml`.

Nothing changes in Sanity. The webhook stays on `https://<app>.vercel.app/brands/api/revalidate/`, and the Studio stays at
`https://<app>.vercel.app/brands/studio/`. The Worker sends `/brands/studio` there and returns 404 for
`/brands/api/*` on the live domain, except `/brands/api/lead/`: the quote form posts there, and the app emails each
lead and passes it to Zapier (then Jobber).

## Check after going live

```bash
curl -sI https://citysuburbanheating.com/brands/ | grep -iE "^(HTTP|x-robots-tag)"
```
Expected: `200`, and no `x-robots-tag` line.

```bash
curl -sI https://<app>.vercel.app/brands/ | grep -i x-robots-tag
```
Expected: `X-Robots-Tag: noindex, nofollow` (the vercel.app copy is never indexed).

```bash
curl -s https://citysuburbanheating.com/brands/sitemap.xml
```
Expected: only published pages and brands, all on citysuburbanheating.com, all ending in `/`.

```bash
curl -s -o /dev/null -w "%{http_code}\n" -X POST -H "content-type: application/json" -d "{}" https://citysuburbanheating.com/brands/api/lead/
```
Expected: `400` (the form endpoint is reachable and turns away an empty request; nothing is sent).

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://citysuburbanheating.com/services/
curl -s -o /dev/null -w "%{http_code}\n" https://citysuburbanheating.com/service-areas/
curl -s -o /dev/null -w "%{http_code}\n" https://citysuburbanheating.com/brandsxyz
```
Expected: `200`, `200`, and WordPress's own answer (404) for the last one.
