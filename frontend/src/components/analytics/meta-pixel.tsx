'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useRef } from 'react'
import { trackMetaPageView } from '@/lib/analytics/meta-pixel'
import { metaPixelNoScriptUrl } from '@/lib/analytics/meta-pixel-snippet'

/** Client-side navigations do not reload the page, so each new URL sends its own PageView. */
function PageViewsOnNavigation() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const firstView = useRef(true)
  const url = `${pathname}?${searchParams.toString()}`

  useEffect(() => {
    if (firstView.current) {
      firstView.current = false // the base code already sent this one
      return
    }
    trackMetaPageView()
  }, [url])

  return null
}

/**
 * What the Meta Pixel needs besides its base code (which the root layout loads before the page
 * becomes interactive): PageViews for client-side navigations and the no-JavaScript fallback.
 */
export function MetaPixelPageViews({ pixelId }: Readonly<{ pixelId: string }>) {
  return (
    <>
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element -- Meta's no-JavaScript fallback is a 1x1 tracking image */}
        <img height="1" width="1" style={{ display: 'none' }} alt="" src={metaPixelNoScriptUrl(pixelId)} />
      </noscript>
      <Suspense fallback={null}>
        <PageViewsOnNavigation />
      </Suspense>
    </>
  )
}
