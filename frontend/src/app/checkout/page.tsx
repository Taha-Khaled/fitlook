import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { TrackMetaEvent } from '@/components/analytics/track-meta-event'
import { CartLines } from '@/components/cart/cart-lines'
import { CartSummary } from '@/components/cart/cart-summary'
import { CheckoutForm } from '@/components/checkout/checkout-form'
import { GuestCheckout } from '@/components/checkout/guest-checkout'
import { META_CURRENCY } from '@/lib/analytics/meta-pixel'
import { isApiError } from '@/lib/api/errors'
import { getShippingFee } from '@/lib/api/orders'
import { getSession } from '@/lib/auth/session'
import { fromServerCart } from '@/lib/cart/cart-view'
import { loadCartForPage } from '@/lib/cart/load-cart'
import { getConfig } from '@/lib/config'

export const metadata: Metadata = { title: 'Checkout' }

const CHECKOUT_PATH = '/checkout'

/** The fee to show a guest; null when the API cannot say (the order still adds it). */
async function guestShippingFee(): Promise<number | null> {
  try {
    return await getShippingFee()
  } catch (error) {
    if (isApiError(error)) return null
    throw error
  }
}

function GuestCheckoutPage({ shippingFee }: Readonly<{ shippingFee: number | null }>) {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col gap-6 py-6">
      <h1 className="text-2xl font-semibold">Checkout</h1>
      <p className="text-sm text-muted-foreground">
        No account needed.{' '}
        <Link href={`/login?returnUrl=${encodeURIComponent(CHECKOUT_PATH)}`} className="underline underline-offset-4">
          Log in
        </Link>{' '}
        to see your orders later.
      </p>
      <GuestCheckout shippingFee={shippingFee} />
    </section>
  )
}

/**
 * Checkout (spec FR-023–FR-027). A visitor checks out as a guest from the browser cart (no account,
 * no email); a customer from the server cart. Admins go to /admin. A customer's empty cart, or one
 * that cannot be checked out, goes back to /cart with a message.
 */
export default async function CheckoutPage() {
  const session = await getSession()
  if (!session) return <GuestCheckoutPage shippingFee={await guestShippingFee()} />
  if (session.user.role === 'Admin') redirect('/admin')

  const cart = fromServerCart(await loadCartForPage(CHECKOUT_PATH), getConfig().imagesBaseUrl)
  if (cart.lines.length === 0) redirect('/cart?notice=empty')
  if (!cart.shipping?.canCheckout) redirect('/cart?notice=unavailable')
  const productSlugs = [...new Set(cart.lines.flatMap((line) => (line.slug ? [line.slug] : [])))]

  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col gap-6 py-6">
      <h1 className="text-2xl font-semibold">Checkout</h1>
      <div className="grid gap-8 md:grid-cols-[1fr_22rem]">
        <CheckoutForm defaultName={session.user.fullName} />
        <div className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold">Your order</h2>
          <CartLines lines={cart.lines} />
          <CartSummary cart={cart} />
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
    </section>
  )
}
