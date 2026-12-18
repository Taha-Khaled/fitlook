'use client'

import { ShoppingBag } from 'lucide-react'
import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { META_CURRENCY, trackMetaEvent } from '@/lib/analytics/meta-pixel'
import { addToCartAction } from '@/lib/cart/actions'
import { addToGuestCart, readGuestCart } from '@/lib/cart/guest-cart-store'
import type { AddResult } from '@/lib/cart/guest-lines'

/**
 * Which cart the product page adds to: visitors the browser's guest cart, customers the server cart
 * (spec FR-002, FR-006), admins none (FR-003).
 */
export type CartMode = 'guest' | 'customer' | 'none'

const ADDED = 'Added to your cart.'

interface AddToCartProps {
  mode: CartMode
  slug: string
  /** For the Meta Pixel AddToCart event. */
  productName: string
  /** Unit price in EGP, for the Meta Pixel AddToCart event. */
  price: number
  /** The chosen variant when a color and an in-stock size are selected; otherwise null. */
  variant: { id: number; maxQuantity: number } | null
  quantity: number
}

function guestMessage({ kind, limit }: AddResult): string {
  switch (kind) {
    case 'added':
      return ADDED
    case 'capped':
      return `${ADDED} You can have at most ${limit} of this item.`
    case 'atLimit':
      return `You already have the most you can buy of this item (${limit}).`
    default:
      return 'Your cart is full (30 different items).'
  }
}

/** Usable once a color and an in-stock size are chosen (spec FR-004, FR-005). */
export function AddToCart({ mode, slug, productName, price, variant, quantity }: Readonly<AddToCartProps>) {
  const [message, setMessage] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  if (mode === 'none') return null

  const trackAdded = (added: number) =>
    trackMetaEvent('AddToCart', {
      content_ids: [slug],
      content_type: 'product',
      content_name: productName,
      contents: [{ id: slug, quantity: added }],
      value: price * added,
      currency: META_CURRENCY,
    })

  const addForCustomer = (variantId: number) => {
    startTransition(async () => {
      const result = await addToCartAction({ variantId, quantity, returnPath: `/products/${slug}` })
      if (result.ok) trackAdded(quantity)
      setMessage(result.ok ? ADDED : result.message)
    })
  }

  const add = () => {
    if (!variant) return
    setMessage(null)
    if (mode === 'customer') addForCustomer(variant.id)
    else {
      const before = readGuestCart().find((line) => line.variantId === variant.id)?.quantity ?? 0
      const result = addToGuestCart({ variantId: variant.id, slug, quantity }, variant.maxQuantity)
      // A capped add puts in fewer than asked: count only what was added.
      if (result.kind === 'added' || result.kind === 'capped') trackAdded(result.quantity - before)
      setMessage(guestMessage(result))
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Button size="lg" className="h-11" disabled={!variant || pending} onClick={add}>
        <ShoppingBag aria-hidden="true" />
        Add to cart
      </Button>
      {!variant && <p className="text-sm text-muted-foreground">Choose a size to add this item to your cart.</p>}
      <p role="status" className="min-h-5 text-sm">
        {message}
      </p>
    </div>
  )
}
