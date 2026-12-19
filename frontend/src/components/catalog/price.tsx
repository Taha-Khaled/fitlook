import { formatMoney } from '@/lib/format/money'
import type { Translate } from '@/lib/i18n/translate'
import { cn } from '@/lib/utils'

interface PriceProps {
  price: number
  /** The price before the discount; null or not above `price` means no discount is shown. */
  compareAtPrice?: number | null
  className?: string
  t: Translate
}

/** Whole-number discount, e.g. 899 instead of 1,090 → 18. */
export function discountPercent(price: number, compareAtPrice: number): number {
  return Math.round((1 - price / compareAtPrice) * 100)
}

/**
 * A product's price. When discounted: the sale price, the price before discount crossed out, and
 * the discount in percent. Screen readers hear "Price before discount" (a crossed-out style alone is
 * not announced).
 */
export function Price({ price, compareAtPrice, className, t }: Readonly<PriceProps>) {
  if (compareAtPrice == null || compareAtPrice <= price) {
    return <p className={cn('font-semibold', className)}>{formatMoney(price)}</p>
  }

  return (
    <p className={cn('flex flex-wrap items-baseline gap-x-2 gap-y-1', className)}>
      <span className="font-semibold text-destructive">{formatMoney(price)}</span>
      <del className="text-[0.85em] text-muted-foreground">
        <span className="sr-only">{t('Price before discount:')} </span>
        {formatMoney(compareAtPrice)}
      </del>
      <span className="rounded bg-destructive/10 px-1.5 py-0.5 text-xs font-medium text-destructive">
        −{discountPercent(price, compareAtPrice)}%
      </span>
    </p>
  )
}
