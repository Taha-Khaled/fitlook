'use client'

import type { ReactNode } from 'react'
import type { CartView } from '@/lib/cart/cart-view'
import { formatMoney } from '@/lib/format/money'
import { useT } from '@/lib/i18n/client'

interface CartSummaryProps {
  cart: Pick<CartView, 'subtotal' | 'shipping'>
  /** Said instead of the shipping lines while the fee is not known yet. */
  shippingNote?: string
  /** The checkout action (a link or a button). */
  children?: ReactNode
}

/**
 * Subtotal of available lines; with a known shipping fee also the fee and the total. The fee
 * depends on the governorate, so it is known only at checkout once one is chosen.
 */
export function CartSummary({ cart, shippingNote, children }: Readonly<CartSummaryProps>) {
  const t = useT()
  return (
    <section aria-label={t('Order summary')} className="flex flex-col gap-4 rounded-lg border p-5">
      <dl className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-2">
        <dt>{t('Subtotal')}</dt>
        <dd className="text-end tabular-nums">{formatMoney(cart.subtotal)}</dd>
        {cart.shipping && (
          <>
            <dt>{t('Shipping')}</dt>
            <dd className="text-end tabular-nums">{formatMoney(cart.shipping.fee)}</dd>
            <dt className="font-semibold">{t('Total')}</dt>
            <dd className="text-end font-semibold tabular-nums">{formatMoney(cart.shipping.total)}</dd>
          </>
        )}
      </dl>
      {!cart.shipping && <p className="text-sm text-muted-foreground">{shippingNote ?? t('Shipping is added at checkout.')}</p>}
      {children}
    </section>
  )
}
