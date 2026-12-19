'use client'

import { Badge } from '@/components/ui/badge'
import type { OrderStatus } from '@/lib/api/types'
import { useT } from '@/lib/i18n/client'
import { orderStatusLabel, orderStatusVariant } from '@/lib/orders/status'

// The labels come from lib/orders/status.ts in English; their Arabic is in the common dictionary
// ('Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled').
export function OrderStatusBadge({ status }: Readonly<{ status: OrderStatus }>) {
  const t = useT()
  return <Badge variant={orderStatusVariant(status)}>{t(orderStatusLabel(status))}</Badge>
}
