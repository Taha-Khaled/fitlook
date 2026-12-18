// Meta Pixel standard events (https://developers.facebook.com/docs/meta-pixel/reference).
// Safe to call anywhere in the browser: does nothing when the Pixel is not loaded (no
// META_PIXEL_ID, blocked by the visitor, or on the server).

export const META_CURRENCY = 'EGP'

export interface MetaContent {
  id: string
  quantity: number
}

export interface MetaEventParams {
  value?: number
  currency?: string
  content_ids?: string[]
  content_name?: string
  content_type?: 'product'
  contents?: MetaContent[]
  num_items?: number
}

export type MetaStandardEvent = 'ViewContent' | 'AddToCart' | 'InitiateCheckout' | 'Purchase'

type Fbq = (command: 'track', event: string, params?: MetaEventParams, options?: { eventID: string }) => void

declare global {
  interface Window {
    fbq?: Fbq
  }
}

/** Sends one standard event. `eventId` lets Meta drop duplicates (e.g. the same order sent twice). */
export function trackMetaEvent(event: MetaStandardEvent, params: MetaEventParams, eventId?: string): void {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return
  if (eventId) window.fbq('track', event, params, { eventID: eventId })
  else window.fbq('track', event, params)
}

/** Sends a page view (client-side navigations; the first page view is sent when the Pixel loads). */
export function trackMetaPageView(): void {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return
  window.fbq('track', 'PageView')
}
