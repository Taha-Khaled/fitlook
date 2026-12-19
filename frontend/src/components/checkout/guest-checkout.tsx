'use client'

import Link from 'next/link'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { TrackMetaEvent } from '@/components/analytics/track-meta-event'
import { CartLines } from '@/components/cart/cart-lines'
import { EmptyCart } from '@/components/cart/empty-cart'
import { META_CURRENCY } from '@/lib/analytics/meta-pixel'
import type { Governorate } from '@/lib/api/types'
import type { CartView } from '@/lib/cart/cart-view'
import { resolveGuestCartAction } from '@/lib/cart/guest-actions'
import { useGuestCart } from '@/lib/cart/guest-cart-store'
import type { GuestLine } from '@/lib/cart/guest-lines'
import { isBuyable } from '@/lib/cart/line-status'
import { useT } from '@/lib/i18n/client'
import { CheckoutPanel } from './checkout-panel'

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
  /** The governorates to ship to; the chosen one sets the shipping fee. */
  governorates: readonly Governorate[]
}

/**
 * Checkout without an account: the visitor's browser cart, resolved to current details, and the
 * shipping form (no email). A cart with items that cannot be bought goes back to the cart first.
 */
export function GuestCheckout({ governorates }: Readonly<GuestCheckoutProps>) {
  const t = useT()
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

  if (!hydrated) return <p className="text-muted-foreground">{t('Loading your cart…')}</p>
  if (lines.length === 0) return <EmptyCart />
  if (!resolved || resolved.lines !== lines) return <p className="text-muted-foreground">{t('Loading your cart…')}</p>
  if (!resolved.cart) {
    return (
      <p role="alert">
        {t("We couldn't load your cart. Please try again, or")}{' '}
        <Link href="/cart" className="underline underline-offset-4">
          {t('go back to your cart')}
        </Link>
        .
      </p>
    )
  }

  const { cart } = resolved
  if (!cart.lines.every((line) => isBuyable(line.status))) {
    return (
      <div role="alert" className="flex flex-col items-start gap-3 rounded-lg border p-6">
        <p>{t('Some items in your cart changed. Please review your cart before checking out.')}</p>
        <Link href="/cart" className="font-medium underline underline-offset-4">
          {t('Review your cart')}
        </Link>
      </div>
    )
  }

  const productSlugs = [...new Set(cart.lines.flatMap((line) => (line.slug ? [line.slug] : [])))]

  return (
    <>
      <CheckoutPanel
        defaultName=""
        governorates={governorates}
        subtotal={cart.subtotal}
        lines={<CartLines lines={cart.lines} />}
        guestLines={lines}
      />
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
    </>
  )
}
