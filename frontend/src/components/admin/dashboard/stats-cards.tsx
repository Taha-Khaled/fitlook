'use client'

import Link from 'next/link'
import type { DashboardStats } from '@/lib/api/admin/types'
import type { OrderStatus } from '@/lib/api/types'
import { formatMoney } from '@/lib/format/money'
import { useT } from '@/lib/i18n/client'
import { orderStatusLabel } from '@/lib/orders/status'

const STATUSES: readonly { key: keyof DashboardStats['ordersByStatus']; status: OrderStatus }[] = [
  { key: 'pending', status: 'Pending' },
  { key: 'confirmed', status: 'Confirmed' },
  { key: 'shipped', status: 'Shipped' },
  { key: 'delivered', status: 'Delivered' },
  { key: 'cancelled', status: 'Cancelled' },
]

/** Revenue (Delivered orders, the API's rule), total orders and all five status counts (FR-008). */
export function StatsCards({ stats }: Readonly<{ stats: DashboardStats }>) {
  const t = useT()
  return (
    <section aria-label={t('Figures')} className="flex flex-col gap-4">
      <dl className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border p-4">
          <dt className="text-sm text-muted-foreground">{t('Revenue')}</dt>
          <dd className="text-2xl font-semibold tabular-nums">{formatMoney(stats.totalRevenue)}</dd>
        </div>
        <div className="rounded-lg border p-4">
          <dt className="text-sm text-muted-foreground">{t('Orders')}</dt>
          <dd className="text-2xl font-semibold tabular-nums">{stats.totalOrders}</dd>
        </div>
      </dl>
      <ul aria-label={t('Orders by status')} className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {STATUSES.map(({ key, status }) => {
          const count = stats.ordersByStatus[key]
          const label = t(orderStatusLabel(status))
          return (
            <li key={key}>
              <Link
                href={`/admin/orders?status=${status}`}
                className="flex flex-col rounded-lg border p-3 hover:bg-muted"
                aria-label={count === 1 ? t('{status}: 1 order', { status: label }) : t('{status}: {count} orders', { status: label, count })}
              >
                <span className="text-sm text-muted-foreground">{label}</span>
                <span className="text-xl font-semibold tabular-nums">{count}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
