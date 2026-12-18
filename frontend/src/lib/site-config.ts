import 'server-only'

// Optional server-only settings for sharing and ads, read at runtime (no rebuild to change them):
// - SITE_URL: the store's public origin, e.g. https://fit-look.store. Makes link-preview (Open
//   Graph) URLs absolute; without it, previews fall back to relative URLs.
// - META_PIXEL_ID: the Meta (Facebook) Pixel ID from Events Manager. Without it, no Pixel loads.

export interface SiteConfig {
  /** Public origin without a trailing slash, or null when not set. */
  siteUrl: string | null
  /** Digits only, or null when not set. */
  metaPixelId: string | null
}

const PIXEL_ID = /^\d{5,20}$/

function readSiteUrl(): string | null {
  const raw = process.env.SITE_URL?.trim()
  if (!raw) return null
  if (!URL.canParse(raw) || !['http:', 'https:'].includes(new URL(raw).protocol)) {
    throw new Error('SITE_URL must be an absolute http or https URL.')
  }
  return new URL(raw).origin
}

function readMetaPixelId(): string | null {
  const raw = process.env.META_PIXEL_ID?.trim()
  if (!raw) return null
  if (!PIXEL_ID.test(raw)) throw new Error('META_PIXEL_ID must be the numeric Pixel ID from Meta Events Manager.')
  return raw
}

/** Validated on every read (cheap), so a bad value fails loudly. */
export function getSiteConfig(): SiteConfig {
  return { siteUrl: readSiteUrl(), metaPixelId: readMetaPixelId() }
}
