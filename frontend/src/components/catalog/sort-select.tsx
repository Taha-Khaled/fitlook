'use client'

import { useRouter } from 'next/navigation'
import { useId, useOptimistic, useTransition } from 'react'
import type { ProductSort } from '@/lib/api/types'
import { PRODUCT_SORTS, productsHref, type ProductListQuery, updateQuery } from '@/lib/catalog/product-query'
import { useT } from '@/lib/i18n/client'

function isProductSort(value: string): value is ProductSort {
  return (PRODUCT_SORTS as readonly string[]).includes(value)
}

/**
 * Changing the sort writes it to the URL (page reset); the page re-renders on the server.
 * The select shows the new value at once (optimistic) until the new page arrives.
 */
export function SortSelect({ query }: Readonly<{ query: ProductListQuery }>) {
  const t = useT()
  const router = useRouter()
  const id = useId()
  const [, startTransition] = useTransition()
  const [sort, setOptimisticSort] = useOptimistic(query.sort)

  const labels: Record<ProductSort, string> = {
    newest: t('Newest'),
    priceAsc: t('Price: low to high'),
    priceDesc: t('Price: high to low'),
    nameAsc: t('Name: A to Z'),
  }

  return (
    <div className="flex items-center gap-2 text-sm">
      <label htmlFor={id} className="text-muted-foreground">
        {t('Sort by')}
      </label>
      <select
        id={id}
        value={sort}
        onChange={(event) => {
          const next = event.target.value
          if (!isProductSort(next)) return
          startTransition(() => {
            setOptimisticSort(next)
            router.push(productsHref(updateQuery(query, { sort: next })))
          })
        }}
        className="h-9 rounded-md border border-input bg-background px-2"
      >
        {PRODUCT_SORTS.map((option) => (
          <option key={option} value={option}>
            {labels[option]}
          </option>
        ))}
      </select>
    </div>
  )
}
