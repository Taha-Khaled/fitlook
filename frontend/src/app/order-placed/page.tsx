import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { TrackMetaEvent } from '@/components/analytics/track-meta-event'
import { Button } from '@/components/ui/button'
import { META_CURRENCY } from '@/lib/analytics/meta-pixel'
import { formatMoney } from '@/lib/format/money'
import { readPlacedOrder } from '@/lib/orders/placed-order'

export const metadata: Metadata = { title: 'Order placed' }

/** The guest's confirmation (customers see their order page instead). Without a recent order: home. */
export default async function OrderPlacedPage() {
  const order = readPlacedOrder(await cookies())
  if (!order) redirect('/')

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-6 py-10">
      <div role="status" className="flex flex-col gap-3 rounded-lg border bg-muted p-6">
        <h1 className="text-xl font-semibold">Thank you! Your order {order.orderNumber} has been placed.</h1>
        <p>You&apos;ll pay {formatMoney(order.total)} in cash when it arrives.</p>
        <p className="text-sm text-muted-foreground">
          Keep your order number, <span className="font-medium text-foreground">{order.orderNumber}</span>, in case you
          need to contact us about it.
        </p>
        <div>
          <Button asChild>
            <Link href="/products">Keep shopping</Link>
          </Button>
        </div>
      </div>
      {/* Once per order in this browser: reloading the confirmation must not count a second sale. */}
      <TrackMetaEvent
        event="Purchase"
        params={{ value: order.total, currency: META_CURRENCY, num_items: order.itemCount }}
        eventId={`order-${order.orderNumber}`}
        onceKey={`purchase:${order.orderNumber}`}
      />
    </section>
  )
}
