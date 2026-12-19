'use client'

import Link from 'next/link'
import type { CartLineStatus } from '@/lib/api/types'
import { useT } from '@/lib/i18n/client'
import type { Translate } from '@/lib/i18n/translate'
import type { ChangedItem } from '@/lib/orders/actions'

/** The name the place-order actions give an item they cannot name (product data stays as is). */
const UNKNOWN_ITEM = 'An item'

function statusText(status: CartLineStatus, maxQuantity: number, t: Translate): string {
  if (status === 'unavailable') return t('no longer available')
  if (status === 'outOfStock' || maxQuantity === 0) return t('out of stock')
  return t('only {count} available', { count: maxQuantity })
}

/**
 * What changed in the cart since the customer opened checkout (409 `cartChanged`, spec AC 7): nothing
 * was ordered and nothing charged; they fix the cart and try again.
 */
export function ChangedItems({ items }: Readonly<{ items: readonly ChangedItem[] }>) {
  const t = useT()
  return (
    <div role="alert" className="flex flex-col gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm">
      <p className="font-medium">{t('Your order was not placed: some items in your cart changed.')}</p>
      {items.length > 0 && (
        <ul className="list-disc ps-5">
          {items.map((item, index) => {
            const details = [item.colorName, item.sizeName].filter(Boolean).join(' / ')
            return (
              // Items have no id of their own; the list never changes while it is shown.
              <li key={index}>
                {item.name === UNKNOWN_ITEM ? t('An item') : item.name}
                {details && ` (${details})`} — {statusText(item.status, item.maxQuantity, t)}
              </li>
            )
          })}
        </ul>
      )}
      <Link href="/cart" className="font-medium underline underline-offset-4">
        {t('Review your cart')}
      </Link>
    </div>
  )
}
