import type { Metadata } from 'next'
import { META_CURRENCY } from './analytics/meta-pixel'
import { STORE_NAME } from './site'

const DESCRIPTION_LIMIT = 160

/** A search-engine description of at most 160 characters, cut at a word boundary. */
export function metaDescription(text: string): string {
  const flat = text.replace(/\s+/g, ' ').trim()
  if (flat.length <= DESCRIPTION_LIMIT) return flat
  const cut = flat.slice(0, DESCRIPTION_LIMIT - 1)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > 0 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`
}

/** The store's share image (public/og-image.jpg): the logo on white, the size Facebook and WhatsApp expect. */
export const SHARE_IMAGE = { url: '/og-image.jpg', width: 1200, height: 630, alt: STORE_NAME } as const

/** Link-preview tags for the whole store (Facebook, WhatsApp, Instagram, X). */
export function siteShareMetadata(description: string): Pick<Metadata, 'openGraph' | 'twitter'> {
  return {
    openGraph: { type: 'website', siteName: STORE_NAME, title: STORE_NAME, description, images: [SHARE_IMAGE] },
    twitter: { card: 'summary_large_image', title: STORE_NAME, description, images: [SHARE_IMAGE.url] },
  }
}

interface ShareableProduct {
  name: string
  slug: string
  description: string
  price: number
  /** Absolute URL of the main image, or null to use the store's share image. */
  imageUrl: string | null
}

/**
 * Link-preview tags for a product: its name, description, main image and price. Next.js replaces
 * (does not merge) the layout's openGraph, so the site name is set again here.
 */
export function productShareMetadata(product: ShareableProduct): Pick<Metadata, 'openGraph' | 'twitter' | 'other'> {
  const description = metaDescription(product.description)
  const images = product.imageUrl ? [{ url: product.imageUrl, alt: product.name }] : [SHARE_IMAGE]
  return {
    openGraph: {
      type: 'website',
      siteName: STORE_NAME,
      title: product.name,
      description,
      url: `/products/${product.slug}`,
      images,
    },
    twitter: { card: 'summary_large_image', title: product.name, description, images: images.map((image) => image.url) },
    other: {
      'product:price:amount': product.price.toFixed(2),
      'product:price:currency': META_CURRENCY,
    },
  }
}
