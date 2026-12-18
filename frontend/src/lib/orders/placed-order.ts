import 'server-only'
import { z } from 'zod'

// What the guest confirmation page shows (/order-placed). A guest cannot open their order through
// the API afterwards, so the place-order action keeps a short summary in an httpOnly cookie for
// that page. Nothing private is in it: order number, totals and item count.

export const PLACED_ORDER_COOKIE = 'placed_order'
const MAX_AGE_SECONDS = 24 * 60 * 60

const placedOrderSchema = z.object({
  orderNumber: z.string().min(1).max(20),
  total: z.number().nonnegative(),
  itemCount: z.number().int().nonnegative(),
})

export type PlacedOrder = z.infer<typeof placedOrderSchema>

interface CookieStore {
  get(name: string): { value: string } | undefined
  set(name: string, value: string, options: Record<string, unknown>): unknown
}

export function writePlacedOrder(store: CookieStore, order: PlacedOrder): void {
  store.set(PLACED_ORDER_COOKIE, JSON.stringify(order), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: MAX_AGE_SECONDS,
  })
}

/** The last order placed in this browser, or null when there is none or the cookie is not valid. */
export function readPlacedOrder(store: CookieStore): PlacedOrder | null {
  const raw = store.get(PLACED_ORDER_COOKIE)?.value
  if (!raw) return null
  try {
    const parsed = placedOrderSchema.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : null
  } catch {
    return null
  }
}
