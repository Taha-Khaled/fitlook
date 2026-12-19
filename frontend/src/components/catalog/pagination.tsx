'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { productsHref, type ProductListQuery, updateQuery } from '@/lib/catalog/product-query'
import { useT } from '@/lib/i18n/client'

interface PaginationProps {
  query: ProductListQuery
  totalPages: number
}

/** Previous / next links that keep every filter in the URL. Hidden when there is one page. */
export function Pagination({ query, totalPages }: Readonly<PaginationProps>) {
  const t = useT()
  if (totalPages <= 1) return null

  const hasPrevious = query.page > 1
  const hasNext = query.page < totalPages

  return (
    <nav aria-label={t('Pagination')} className="flex items-center justify-center gap-3">
      <PageLink query={query} page={query.page - 1} enabled={hasPrevious} label={t('Previous page')}>
        <ChevronLeft aria-hidden="true" className="rtl:rotate-180" />
        {t('Previous')}
      </PageLink>
      <p className="text-sm text-muted-foreground">{t('Page {page} of {total}', { page: query.page, total: totalPages })}</p>
      <PageLink query={query} page={query.page + 1} enabled={hasNext} label={t('Next page')}>
        {t('Next')}
        <ChevronRight aria-hidden="true" className="rtl:rotate-180" />
      </PageLink>
    </nav>
  )
}

interface PageLinkProps {
  query: ProductListQuery
  page: number
  enabled: boolean
  label: string
  children: ReactNode
}

function PageLink({ query, page, enabled, label, children }: Readonly<PageLinkProps>) {
  if (!enabled) {
    return (
      <Button variant="outline" disabled aria-label={label}>
        {children}
      </Button>
    )
  }
  return (
    <Button asChild variant="outline">
      <Link href={productsHref(updateQuery(query, { page }))} aria-label={label}>
        {children}
      </Link>
    </Button>
  )
}
