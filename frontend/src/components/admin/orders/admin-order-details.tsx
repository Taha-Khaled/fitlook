'use client'

import { CartSummary } from '@/components/cart/cart-summary'
import { OrderStatusBadge } from '@/components/orders/order-status-badge'
import type { AdminOrderDetails as Order } from '@/lib/api/admin/types'
import { formatCairoDate } from '@/lib/format/date'
import { formatMoney } from '@/lib/format/money'
import { useT } from '@/lib/i18n/client'
import { StatusButtons } from './status-buttons'

/**
 * One order for the admin (spec US5): the customer, shipping details, the items as snapshotted at
 * checkout, totals in EGP, the status with the allowed next steps, and dates in Cairo time.
 */
export function AdminOrderDetails({ order }: Readonly<{ order: Order }>) {
  const t = useT()
  return (
    <article className="flex flex-col gap-6" aria-labelledby="order-heading">
      <header className="flex flex-wrap items-center gap-3">
        <h1 id="order-heading" className="text-2xl font-semibold">
          {t('Order {number}', { number: order.orderNumber })}
        </h1>
        <OrderStatusBadge status={order.status} />
      </header>

      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
        <dt className="text-muted-foreground">{t('Placed')}</dt>
        <dd>
          <time dateTime={order.createdAt}>{formatCairoDate(order.createdAt)}</time>
        </dd>
        <dt className="text-muted-foreground">{t('Last updated')}</dt>
        <dd>
          <time dateTime={order.updatedAt}>{formatCairoDate(order.updatedAt)}</time>
        </dd>
      </dl>

      <StatusButtons orderId={order.id} orderNumber={order.orderNumber} allowedNextStatuses={order.allowedNextStatuses} />

      <div className="grid gap-6 md:grid-cols-[1fr_20rem]">
        <section aria-labelledby="order-items" className="flex flex-col gap-3">
          <h2 id="order-items" className="text-lg font-semibold">
            {t('Items')}
          </h2>
          <ul className="flex flex-col">
            {order.items.map((item) => (
              <li key={item.productVariantId} className="flex justify-between gap-4 border-b py-3 last:border-b-0">
                <div className="flex flex-col gap-0.5">
                  <span className="font-medium">{item.productName}</span>
                  <span className="text-sm text-muted-foreground">
                    {item.colorName} / {item.sizeName}
                  </span>
                  <span className="text-sm">
                    {formatMoney(item.unitPrice)} × {item.quantity}
                  </span>
                </div>
                <span className="font-semibold tabular-nums">{formatMoney(item.lineTotal)}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex flex-col gap-6">
          <CartSummary cart={{ subtotal: order.subtotal, shipping: { fee: order.shippingFee, total: order.total, canCheckout: false } }} />
          <section aria-labelledby="order-customer" className="flex flex-col gap-1 text-sm">
            <h2 id="order-customer" className="text-lg font-semibold">
              {t('Customer')}
            </h2>
            {order.customer ? (
              <>
                <p>{order.customer.fullName}</p>
                <p>{order.customer.email}</p>
                <p>{order.customer.phone}</p>
              </>
            ) : (
              <p>{t('Guest (no account): see the shipping details.')}</p>
            )}
          </section>
          <section aria-labelledby="order-shipping" className="flex flex-col gap-1 text-sm">
            <h2 id="order-shipping" className="text-lg font-semibold">
              {t('Shipping to')}
            </h2>
            <p>{order.shippingName}</p>
            <p>{order.shippingPhone}</p>
            <p>{order.addressLine}</p>
            <p>{order.city}</p>
            {order.notes && (
              <p className="mt-2">
                <span className="text-muted-foreground">{t('Notes:')} </span>
                {order.notes}
              </p>
            )}
          </section>
        </div>
      </div>
    </article>
  )
}
