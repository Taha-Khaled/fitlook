'use client'

import { ShoppingBag } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n/client'
import type { Translate } from '@/lib/i18n/translate'

function cartLabel(t: Translate, count: number | null): string {
  if (count === null) return t('Cart')
  return count === 1 ? t('Cart, 1 item') : t('Cart, {count} items', { count })
}

/** The header's link to /cart with the number of units, when it is known (spec FR-007). */
export function CartLink({ count }: Readonly<{ count: number | null }>) {
  const t = useT()
  return (
    <Button asChild variant="ghost" size="icon-lg" className="relative">
      <Link href="/cart" aria-label={cartLabel(t, count)}>
        <ShoppingBag aria-hidden="true" />
        {count !== null && count > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-1 -end-1 flex min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-semibold text-primary-foreground tabular-nums"
          >
            {count}
          </span>
        )}
      </Link>
    </Button>
  )
}
