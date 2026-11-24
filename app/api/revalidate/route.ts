import {revalidatePath, revalidateTag} from 'next/cache'
import {type NextRequest, NextResponse} from 'next/server'
import {parseBody} from 'next-sanity/webhook'
import {BRAND_TAG} from '@/sanity/client'
import {revalidateSecret} from '@/sanity/env'
import {BRAND_PAGE_TYPE} from '@/sanity/queries'

type Payload = {_type?: string; path?: string}

// Called by the Sanity webhook "Brand pages → Vercel" on create, update and delete of a published brand page.
// Sanity posts to https://<app>.vercel.app/api/revalidate; vercel.json rewrites that here.
export async function POST(request: NextRequest) {
  if (!revalidateSecret) return NextResponse.json({message: 'SANITY_REVALIDATE_SECRET is not set'}, {status: 503})
  const {isValidSignature, body} = await parseBody<Payload>(request, revalidateSecret, true)
  if (!isValidSignature) return NextResponse.json({message: 'Invalid signature'}, {status: 401})
  if (body?._type !== BRAND_PAGE_TYPE) return NextResponse.json({message: 'Not a brand page'}, {status: 400})
  // One publish can change the listings as well as the page, so refresh them all.
  revalidateTag(BRAND_TAG, 'max')
  // The sitemap route does not pick up the tag on its own, so it is refreshed by path as well.
  revalidatePath('/sitemap.xml')
  return NextResponse.json({revalidated: true, path: body.path ?? null})
}
