'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import type { OrderSummary } from '@/lib/api/types'
import { formatCairoDate } from '@/lib/format/date'
import { formatMoney } from '@/lib/format/money'
import { useT } from '@/lib/i18n/client'
import type { Translate } from '@/lib/i18n/translate'
import { ordersPageHref } from '@/lib/orders/orders-page'
import { OrderStatusBadge } from './order-status-badge'

interface OrderListProps {
  /** Newest first, as the API returns them. */
  orders: readonly OrderSummary[]
  page: number
  totalPages: number
}

function itemCount(count: number, t: Translate): string {
  return count === 1 ? t('1 item') : t('{count} items', { count })
}

function OrdersPagination({ page, totalPages, t }: Readonly<{ page: number; totalPages: number; t: Translate }>) {
  if (totalPages <= 1) return null
  return (
    <nav aria-label={t('Pagination')} className="flex items-center justify-center gap-3">
      {page > 1 ? (
        <Button asChild variant="outline">
          <Link href={ordersPageHref(page - 1)}>
            <ChevronLeft aria-hidden="true" className="rtl:rotate-180" />
            {t('Previous')}
          </Link>
        </Button>
      ) : null}
      <p className="text-sm text-muted-foreground">{t('Page {page} of {totalPages}', { page, totalPages })}</p>
      {page < totalPages ? (
        <Button asChild variant="outline">
          <Link href={ordersPageHref(page + 1)}>
            {t('Next')}
            <ChevronRight aria-hidden="true" className="rtl:rotate-180" />
          </Link>
        </Button>
      ) : null}
    </nav>
  )
}

/** The customer's orders (spec FR-029): number, date in Cairo time, status, items and total. */
export function OrderList({ orders, page, totalPages }: Readonly<OrderListProps>) {
  const t = useT()
  return (
    <div className="flex flex-col gap-6">
      <ul aria-label={t('Orders')} className="flex flex-col divide-y rounded-lg border">
        {orders.map((order) => (
          <li key={order.id} className="grid gap-2 p-4 sm:grid-cols-[1fr_auto_auto_auto] sm:items-center sm:gap-6">
            <div className="flex flex-col">
              <Link href={`/account/orders/${order.id}`} className="font-medium hover:underline">
                {order.orderNumber}
              </Link>
              <span className="text-sm text-muted-foreground">{formatCairoDate(order.createdAt)}</span>
            </div>
            <OrderStatusBadge status={order.status} />
            <span className="text-sm">{itemCount(order.itemCount, t)}</span>
            <span className="font-semibold tabular-nums">{formatMoney(order.total)}</span>
          </li>
        ))}
      </ul>
      <OrdersPagination page={page} totalPages={totalPages} t={t} />
    </div>
  )
}
