import {revalidatePath, revalidateTag} from 'next/cache'
import {type NextRequest, NextResponse} from 'next/server'
import {parseBody} from 'next-sanity/webhook'
import {BRAND_TAG} from '@/sanity/client'
import {revalidateSecret} from '@/sanity/env'
import {BRAND_PAGE_TYPE} from '@/sanity/queries'

type Payload = {_type?: string; path?: string}

// Called by the Sanity webhook "Brand pages → Vercel" on create, update and delete of a published brand page.
// Sanity posts to https://<app>.vercel.app/brands/api/revalidate/ (the short /api/revalidate address is rewritten here).
export async function POST(request: NextRequest) {
  if (!revalidateSecret) return NextResponse.json({message: 'SANITY_REVALIDATE_SECRET is not set'}, {status: 503})
  const {isValidSignature, body} = await parseBody<Payload>(request, revalidateSecret, true)
  if (!isValidSignature) return NextResponse.json({message: 'Invalid signature'}, {status: 401})
  if (body?._type !== BRAND_PAGE_TYPE) return NextResponse.json({message: 'Not a brand page'}, {status: 400})
  // One publish can change the listings as well as the page, so refresh them all. Expire at once ({expire: 0}, the
  // Next.js advice for webhooks) rather than stale-while-revalidate, so the first visit after a publish already
  // gets the new content.
  revalidateTag(BRAND_TAG, {expire: 0})
  // Every page of the app as well: a page someone opened before it was published was saved as "not found" and is
  // not tied to the tag. The app is small, so rebuilding all of it on each publish costs little.
  revalidatePath('/', 'layout')
  // The sitemap route does not pick up the tag on its own, so it is refreshed by path as well.
  revalidatePath('/sitemap.xml')
  return NextResponse.json({revalidated: true, path: body.path ?? null})
}
