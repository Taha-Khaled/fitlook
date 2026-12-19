import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { TrackMetaEvent } from '@/components/analytics/track-meta-event'
import { CartLines } from '@/components/cart/cart-lines'
import { CheckoutPanel } from '@/components/checkout/checkout-panel'
import { GuestCheckout } from '@/components/checkout/guest-checkout'
import { META_CURRENCY } from '@/lib/analytics/meta-pixel'
import { getGovernoratesOrEmpty } from '@/lib/api/governorates'
import type { Governorate } from '@/lib/api/types'
import { getSession } from '@/lib/auth/session'
import { fromServerCart } from '@/lib/cart/cart-view'
import { loadCartForPage } from '@/lib/cart/load-cart'
import { getConfig } from '@/lib/config'
import { getT } from '@/lib/i18n/server'
import type { Translate } from '@/lib/i18n/translate'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())('Checkout') }
}

const CHECKOUT_PATH = '/checkout'

function GuestCheckoutPage({ governorates, t }: Readonly<{ governorates: Governorate[]; t: Translate }>) {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col gap-6 py-6">
      <h1 className="text-2xl font-semibold">{t('Checkout')}</h1>
      <p className="text-sm text-muted-foreground">
        {t('No account needed.')}{' '}
        <Link href={`/login?returnUrl=${encodeURIComponent(CHECKOUT_PATH)}`} className="underline underline-offset-4">
          {t('Log in')}
        </Link>{' '}
        {t('to see your orders later.')}
      </p>
      <GuestCheckout governorates={governorates} />
    </section>
  )
}

/**
 * Checkout (spec FR-023–FR-027). A visitor checks out as a guest from the browser cart (no account,
 * no email); a customer from the server cart. Admins go to /admin. A customer's empty cart, or one
 * that cannot be checked out, goes back to /cart with a message. The shipping fee follows the
 * governorate chosen in the form.
 */
export default async function CheckoutPage() {
  const session = await getSession()
  if (!session) {
    const [governorates, t] = await Promise.all([getGovernoratesOrEmpty(), getT()])
    return <GuestCheckoutPage governorates={governorates} t={t} />
  }
  if (session.user.role === 'Admin') redirect('/admin')

  const cart = fromServerCart(await loadCartForPage(CHECKOUT_PATH), getConfig().imagesBaseUrl)
  if (cart.lines.length === 0) redirect('/cart?notice=empty')
  if (!cart.shipping?.canCheckout) redirect('/cart?notice=unavailable')
  const [governorates, t] = await Promise.all([getGovernoratesOrEmpty(), getT()])
  const productSlugs = [...new Set(cart.lines.flatMap((line) => (line.slug ? [line.slug] : [])))]

  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col gap-6 py-6">
      <h1 className="text-2xl font-semibold">{t('Checkout')}</h1>
      <CheckoutPanel
        defaultName={session.user.fullName}
        governorates={governorates}
        subtotal={cart.subtotal}
        lines={<CartLines lines={cart.lines} />}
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
    </section>
  )
}
