'use client'

import { type ReactNode, useState } from 'react'
import { CartSummary } from '@/components/cart/cart-summary'
import type { Governorate } from '@/lib/api/types'
import type { GuestLine } from '@/lib/cart/guest-lines'
import { useT } from '@/lib/i18n/client'
import { CheckoutForm } from './checkout-form'

interface CheckoutPanelProps {
  defaultName: string
  governorates: readonly Governorate[]
  /** The order's subtotal (available lines only). */
  subtotal: number
  /** The order's lines, read-only. */
  lines: ReactNode
  guestLines?: readonly GuestLine[]
}

/** The shipping form and the order summary, whose shipping fee follows the chosen governorate. */
export function CheckoutPanel({ defaultName, governorates, subtotal, lines, guestLines }: Readonly<CheckoutPanelProps>) {
  const t = useT()
  const [governorate, setGovernorate] = useState<Governorate | null>(null)
  const shipping = governorate
    ? { fee: governorate.shippingFee, total: subtotal + governorate.shippingFee, canCheckout: true }
    : null

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_22rem]">
      <CheckoutForm defaultName={defaultName} governorates={governorates} onGovernorateChange={setGovernorate} guestLines={guestLines} />
      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">{t('Your order')}</h2>
        {lines}
        <CartSummary cart={{ subtotal, shipping }} shippingNote={t('Choose your governorate to see the shipping fee.')} />
      </div>
    </div>
  )
}
