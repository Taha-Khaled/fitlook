import { z } from 'zod'
import type { Translate } from '@/lib/i18n/translate'

// Messages for redirects to /cart (specs/006-frontend-shopping/data-model.md "URL state", `notice`;
// research R8). Unknown values are ignored.

const cartNoticeSchema = z.enum(['empty', 'unavailable']).optional().catch(undefined)

export type CartNoticeKind = 'empty' | 'unavailable'

function message(notice: CartNoticeKind, t: Translate): string {
  return notice === 'empty' ? t('Your cart is empty.') : t('Some items in your cart need your attention before checkout.')
}

export function parseCartNotice(value: unknown): CartNoticeKind | undefined {
  return cartNoticeSchema.parse(value)
}

export function CartNotice({ notice, t }: Readonly<{ notice: CartNoticeKind | undefined; t: Translate }>) {
  if (!notice) return null
  return (
    <p role="status" className="rounded-md border bg-muted px-3 py-2 text-sm">
      {message(notice, t)}
    </p>
  )
}
