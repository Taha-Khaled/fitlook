'use client'

import Link from 'next/link'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { TrackMetaEvent } from '@/components/analytics/track-meta-event'
import { CartLines } from '@/components/cart/cart-lines'
import { CartSummary } from '@/components/cart/cart-summary'
import { EmptyCart } from '@/components/cart/empty-cart'
import { META_CURRENCY } from '@/lib/analytics/meta-pixel'
import type { CartView } from '@/lib/cart/cart-view'
import { resolveGuestCartAction } from '@/lib/cart/guest-actions'
import { useGuestCart } from '@/lib/cart/guest-cart-store'
import type { GuestLine } from '@/lib/cart/guest-lines'
import { isBuyable } from '@/lib/cart/line-status'
import { CheckoutForm } from './checkout-form'

type Resolved = { lines: readonly GuestLine[]; cart: CartView | null }

const noSubscription = () => () => {}

/** False during server rendering and hydration, when the browser's cart cannot be read yet. */
function useHydrated(): boolean {
  return useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  )
}

interface GuestCheckoutProps {
  /** The API's shipping fee, or null when it could not be loaded (the order still shows it after). */
  shippingFee: number | null
}

/**
 * Checkout without an account: the visitor's browser cart, resolved to current details, and the
 * shipping form (no email). A cart with items that cannot be bought goes back to the cart first.
 */
export function GuestCheckout({ shippingFee }: Readonly<GuestCheckoutProps>) {
  const hydrated = useHydrated()
  const lines = useGuestCart()
  const [resolved, setResolved] = useState<Resolved | null>(null)

  useEffect(() => {
    if (lines.length === 0) return
    let current = true
    resolveGuestCartAction(lines).then((result) => {
      if (current) setResolved({ lines, cart: result.ok ? result.cart : null })
    })
    return () => {
      current = false
    }
  }, [lines])

  if (!hydrated) return <p className="text-muted-foreground">Loading your cart…</p>
  if (lines.length === 0) return <EmptyCart />
  if (!resolved || resolved.lines !== lines) return <p className="text-muted-foreground">Loading your cart…</p>
  if (!resolved.cart) {
    return (
      <p role="alert">
        We couldn&apos;t load your cart. Please try again, or{' '}
        <Link href="/cart" className="underline underline-offset-4">
          go back to your cart
        </Link>
        .
      </p>
    )
  }

  const { cart } = resolved
  if (!cart.lines.every((line) => isBuyable(line.status))) {
    return (
      <div role="alert" className="flex flex-col items-start gap-3 rounded-lg border p-6">
        <p>Some items in your cart changed. Please review your cart before checking out.</p>
        <Link href="/cart" className="font-medium underline underline-offset-4">
          Review your cart
        </Link>
      </div>
    )
  }

  const shipping = shippingFee === null ? null : { fee: shippingFee, total: cart.subtotal + shippingFee, canCheckout: true }
  const productSlugs = [...new Set(cart.lines.flatMap((line) => (line.slug ? [line.slug] : [])))]

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_22rem]">
      <CheckoutForm defaultName="" guestLines={lines} />
      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Your order</h2>
        <CartLines lines={cart.lines} />
        <CartSummary cart={{ subtotal: cart.subtotal, shipping }} />
      </div>
      <TrackMetaEvent
        event="InitiateCheckout"
        params={{
          content_ids: productSlugs,
          content_type: 'product',
          num_items: cart.unitCount,
          value: cart.subtotal,
          currency: META_CURRENCY,
        }}
      />
    </div>
  )
}
