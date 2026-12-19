'use client'

import { ShoppingBag, Zap } from 'lucide-react'
import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { META_CURRENCY, trackMetaEvent } from '@/lib/analytics/meta-pixel'
import { navigateTo } from '@/lib/browser/navigate'
import { addToCartAction } from '@/lib/cart/actions'
import { addToGuestCart, readGuestCart } from '@/lib/cart/guest-cart-store'
import type { AddResult } from '@/lib/cart/guest-lines'
import { useT } from '@/lib/i18n/client'
import type { TranslateValues } from '@/lib/i18n/translate'

/**
 * Which cart the product page adds to: visitors the browser's guest cart, customers the server cart
 * (spec FR-002, FR-006), admins none (FR-003).
 */
export type CartMode = 'guest' | 'customer' | 'none'

/** "Order now" adds to the cart, then opens checkout. */
export const CHECKOUT_PATH = '/checkout'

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

/** English source text and its values, translated when shown. */
type Message = { text: string; values?: TranslateValues }

function guestMessage({ kind, limit }: AddResult): Message {
  switch (kind) {
    case 'added':
      return { text: ADDED }
    case 'capped':
      return { text: 'Added to your cart. You can have at most {limit} of this item.', values: { limit } }
    case 'atLimit':
      return { text: 'You already have the most you can buy of this item ({limit}).', values: { limit } }
    default:
      return { text: 'Your cart is full (30 different items).' }
  }
}

/** Usable once a color and an in-stock size are chosen (spec FR-004, FR-005). */
export function AddToCart({ mode, slug, productName, price, variant, quantity }: Readonly<AddToCartProps>) {
  const t = useT()
  const [message, setMessage] = useState<Message | null>(null)
  const [action, setAction] = useState<'add' | 'order' | null>(null)
  const [pending, startTransition] = useTransition()
  if (mode === 'none') return null
  const busy = pending || action === 'order'

  const trackAdded = (added: number) =>
    trackMetaEvent('AddToCart', {
      content_ids: [slug],
      content_type: 'product',
      content_name: productName,
      contents: [{ id: slug, quantity: added }],
      value: price * added,
      currency: META_CURRENCY,
    })

  /** Adds to the customer's server cart; true when the item is in the cart afterwards. */
  const addForCustomer = async (variantId: number): Promise<boolean> => {
    const result = await addToCartAction({ variantId, quantity, returnPath: `/products/${slug}` })
    if (result.ok) trackAdded(quantity)
    setMessage(result.ok ? { text: ADDED } : { text: result.message })
    return result.ok
  }

  /** Adds to the browser cart; true when the item is in the cart afterwards (even if already at the limit). */
  const addForGuest = (selected: { id: number; maxQuantity: number }): boolean => {
    const before = readGuestCart().find((line) => line.variantId === selected.id)?.quantity ?? 0
    const result = addToGuestCart({ variantId: selected.id, slug, quantity }, selected.maxQuantity)
    // A capped add puts in fewer than asked: count only what was added.
    if (result.kind === 'added' || result.kind === 'capped') trackAdded(result.quantity - before)
    setMessage(guestMessage(result))
    return result.kind !== 'cartFull'
  }

  const run = (kind: 'add' | 'order') => {
    if (!variant || busy) return
    setMessage(null)
    setAction(kind)
    startTransition(async () => {
      const inCart = mode === 'customer' ? await addForCustomer(variant.id) : addForGuest(variant)
      if (kind === 'order' && inCart) {
        // Stays "busy" while checkout loads.
        navigateTo(CHECKOUT_PATH)
        return
      }
      setAction(null)
    })
  }

  return (
    <div className="flex flex-col gap-2">
      <Button size="lg" className="h-11" disabled={!variant || busy} loading={pending && action === 'add'} onClick={() => run('add')}>
        {!(pending && action === 'add') && <ShoppingBag aria-hidden="true" />}
        {t('Add to cart')}
      </Button>
      <Button
        size="lg"
        variant="outline"
        className="h-11"
        disabled={!variant || busy}
        loading={action === 'order'}
        onClick={() => run('order')}
      >
        {action !== 'order' && <Zap aria-hidden="true" />}
        {t('Order now')}
      </Button>
      {!variant && <p className="text-sm text-muted-foreground">{t('Choose a size to add this item to your cart.')}</p>}
      <p role="status" className="min-h-5 text-sm">
        {message && t(message.text, message.values)}
      </p>
    </div>
  )
}
