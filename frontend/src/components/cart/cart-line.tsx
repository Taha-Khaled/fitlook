'use client'

import { Minus, Plus, Trash2 } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import type { CartLineStatus } from '@/lib/api/types'
import type { CartLineView } from '@/lib/cart/cart-view'
import { formatMoney } from '@/lib/format/money'
import { imageAlt, isPlaceholder } from '@/lib/images'
import { useT } from '@/lib/i18n/client'
import type { Translate } from '@/lib/i18n/translate'

export interface CartLineProps {
  line: CartLineView
  /** Omitted for a read-only line (checkout summary). */
  onQuantityChange?: (quantity: number) => void
  onRemove?: () => void
  /** Disables the controls while a change to this line is being saved. */
  pending?: boolean
}

function statusMessage(status: CartLineStatus, maxQuantity: number, t: Translate): string | null {
  switch (status) {
    case 'quantityReduced':
      return t('Only {count} left — lower the quantity.', { count: maxQuantity })
    case 'outOfStock':
      return t('This item is out of stock.')
    case 'unavailable':
      return t('This item is no longer available.')
    default:
      return null
  }
}

/** Out-of-stock and unavailable lines can only be removed. */
function canChangeQuantity(status: CartLineStatus): boolean {
  return status === 'available' || status === 'quantityReduced'
}

function ProductName({ line, name }: Readonly<{ line: CartLineView; name: string }>) {
  if (!line.slug) return <span className="font-medium">{name}</span>
  return (
    <Link href={`/products/${line.slug}`} className="font-medium hover:underline">
      {name}
    </Link>
  )
}

function QuantityStepper({ line, name, onChange, pending, t }: Readonly<{
  line: CartLineView
  name: string
  onChange: (quantity: number) => void
  pending: boolean
  t: Translate
}>) {
  return (
    <div className="flex items-center gap-2" role="group" aria-label={t('Quantity of {name}', { name })}>
      <Button
        variant="outline"
        size="icon"
        aria-label={t('Decrease quantity of {name}', { name })}
        disabled={pending || line.quantity <= 1}
        onClick={() => onChange(line.quantity - 1)}
      >
        <Minus aria-hidden="true" />
      </Button>
      <output aria-live="polite" className="min-w-6 text-center tabular-nums">
        {line.quantity}
      </output>
      <Button
        variant="outline"
        size="icon"
        aria-label={t('Increase quantity of {name}', { name })}
        // A reduced line sits above its maximum: it can only go down (tasks.md T010).
        disabled={pending || line.quantity >= line.maxQuantity}
        onClick={() => onChange(line.quantity + 1)}
      >
        <Plus aria-hidden="true" />
      </Button>
    </div>
  )
}

/** One cart line, shared by the guest and customer carts (research R3). */
export function CartLine({ line, onQuantityChange, onRemove, pending = false }: Readonly<CartLineProps>) {
  const t = useT()
  const name = line.productName ?? t('Unavailable item')
  const message = statusMessage(line.status, line.maxQuantity, t)
  const details = [line.colorName, line.sizeName].filter(Boolean).join(' / ')

  return (
    <li className="flex gap-4 border-b py-4 last:border-b-0">
      <div className="relative aspect-[3/4] w-20 shrink-0 overflow-hidden rounded-md bg-muted">
        <Image
          src={line.imageSrc}
          alt={imageAlt(name, line.colorName ?? undefined)}
          fill
          sizes="80px"
          unoptimized={isPlaceholder(line.imageSrc)}
          className="object-cover"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex min-w-0 flex-col gap-0.5">
            <ProductName line={line} name={name} />
            {details && <span className="text-sm text-muted-foreground">{details}</span>}
            {line.unitPrice !== null && <span className="text-sm">{formatMoney(line.unitPrice)}</span>}
          </div>
          {line.lineTotal !== null && <span className="font-semibold tabular-nums">{formatMoney(line.lineTotal)}</span>}
        </div>

        {message && <p className="text-sm text-destructive">{message}</p>}

        <div className="flex flex-wrap items-center gap-3">
          {onQuantityChange && canChangeQuantity(line.status) && (
            <QuantityStepper line={line} name={name} onChange={onQuantityChange} pending={pending} t={t} />
          )}
          {!onQuantityChange && <span className="text-sm text-muted-foreground">{t('Quantity: {quantity}', { quantity: line.quantity })}</span>}
          {onRemove && (
            <Button variant="ghost" size="sm" disabled={pending} onClick={onRemove} aria-label={t('Remove {name}', { name })}>
              <Trash2 aria-hidden="true" />
              {t('Remove')}
            </Button>
          )}
        </div>
      </div>
    </li>
  )
}
