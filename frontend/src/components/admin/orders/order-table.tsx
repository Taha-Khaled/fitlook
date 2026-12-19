'use client'

import Link from 'next/link'
import { StackedCell, StackedRow, StackedTable } from '@/components/admin/stacked-table'
import { OrderStatusBadge } from '@/components/orders/order-status-badge'
import type { AdminOrderSummary } from '@/lib/api/admin/types'
import { formatCairoDate } from '@/lib/format/date'
import { formatMoney } from '@/lib/format/money'
import { useT } from '@/lib/i18n/client'
import type { Translate } from '@/lib/i18n/translate'

const columns = (t: Translate) => [t('Order'), t('Placed'), t('Customer'), t('Status'), t('Items'), t('Total')]

function OrderRow({ order, t }: Readonly<{ order: AdminOrderSummary; t: Translate }>) {
  return (
    <StackedRow>
      <StackedCell label={t('Order')}>
        <Link href={`/admin/orders/${order.id}`} className="font-medium hover:underline">
          {order.orderNumber}
        </Link>
      </StackedCell>
      <StackedCell label={t('Placed')}>
        <time dateTime={order.createdAt}>{formatCairoDate(order.createdAt)}</time>
      </StackedCell>
      <StackedCell label={t('Customer')}>
        <span className="flex flex-col">
          <span>{order.customerName}</span>
          <span className="text-sm text-muted-foreground">{order.customerEmail ?? t('Guest')}</span>
        </span>
      </StackedCell>
      <StackedCell label={t('Status')}>
        <OrderStatusBadge status={order.status} />
      </StackedCell>
      <StackedCell label={t('Items')}>
        <span className="tabular-nums">{order.itemCount}</span>
      </StackedCell>
      <StackedCell label={t('Total')}>
        <span className="tabular-nums">{formatMoney(order.total)}</span>
      </StackedCell>
    </StackedRow>
  )
}

/** The admin order list, newest first as the API returns it (spec US5). */
export function OrderTable({ orders }: Readonly<{ orders: AdminOrderSummary[] }>) {
  const t = useT()
  return (
    <StackedTable label={t('Orders')} columns={columns(t)}>
      {orders.map((order) => (
        <OrderRow key={order.id} order={order} t={t} />
      ))}
    </StackedTable>
  )
}
