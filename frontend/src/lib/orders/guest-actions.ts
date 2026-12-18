'use server'

import { cookies } from 'next/headers'
import { z } from 'zod'
import { friendlyMessage } from '@/lib/api/error-messages'
import { type ApiError, isApiError } from '@/lib/api/errors'
import { placeGuestOrder } from '@/lib/api/orders'
import type { CartChangedDetails, OrderDetails } from '@/lib/api/types'
import { resolveGuestCartAction } from '@/lib/cart/guest-actions'
import { type GuestLine, guestLinesSchema } from '@/lib/cart/guest-lines'
import { CHECKOUT_FIELDS, type CheckoutField, checkoutSchema, toPlaceOrderInput } from '@/lib/validation/checkout-schema'
import { apiFieldErrors, zodFieldErrors } from '@/lib/validation/field-errors'
import type { ChangedItem, PlaceOrderFailure } from './actions'
import { writePlacedOrder } from './placed-order'

// Guest checkout: a visitor orders from their browser cart with shipping details only (no account,
// no email). The API checks every line against the current catalog and stock.

export type GuestOrderResult = { ok: true } | PlaceOrderFailure

const EMPTY_CART = 'Your cart is empty.'
const UNKNOWN_ITEM = 'An item'

const inputSchema = z.object({ shipping: z.unknown(), lines: guestLinesSchema.min(1, EMPTY_CART) })

/** Names the lines the API reports by variant id, using the cart's current details. */
async function changedItems(details: unknown, lines: readonly GuestLine[]): Promise<ChangedItem[]> {
  const reported = (details as Partial<CartChangedDetails> | undefined)?.items ?? []
  const resolved = await resolveGuestCartAction(lines)
  const views = resolved.ok ? resolved.cart.lines : []
  return reported.map(({ variantId, status, maxQuantity }) => {
    const view = views.find((line) => line.variantId === variantId)
    return {
      name: view?.productName ?? UNKNOWN_ITEM,
      colorName: view?.colorName ?? null,
      sizeName: view?.sizeName ?? null,
      status,
      maxQuantity,
    }
  })
}

function validationFailure(error: ApiError): PlaceOrderFailure {
  const fieldErrors = apiFieldErrors(error.fieldErrors, CHECKOUT_FIELDS)
  if (Object.keys(fieldErrors).length > 0) return { ok: false, fieldErrors }
  return { ok: false, formError: friendlyMessage(error.code) }
}

async function guestFailure(error: unknown, lines: readonly GuestLine[]): Promise<PlaceOrderFailure> {
  if (!isApiError(error)) throw error
  if (error.code === 'cartChanged') return { ok: false, changedItems: await changedItems(error.details, lines) }
  if (error.code === 'validationFailed') return validationFailure(error)
  return { ok: false, formError: friendlyMessage(error.code) }
}

/**
 * Places a guest order. On success the confirmation summary is saved for /order-placed and the
 * browser empties its cart and goes there; on failure returns what the form should show.
 */
export async function placeGuestOrderAction(input: unknown): Promise<GuestOrderResult> {
  const parsedInput = inputSchema.safeParse(input)
  if (!parsedInput.success) return { ok: false, formError: EMPTY_CART }
  const shipping = checkoutSchema.safeParse(parsedInput.data.shipping)
  if (!shipping.success) return { ok: false, fieldErrors: zodFieldErrors<CheckoutField>(shipping.error) }
  const { lines } = parsedInput.data

  let order: OrderDetails
  try {
    order = await placeGuestOrder({
      ...toPlaceOrderInput(shipping.data),
      items: lines.map(({ variantId, quantity }) => ({ variantId, quantity })),
    })
  } catch (error) {
    return guestFailure(error, lines)
  }

  writePlacedOrder(await cookies(), {
    orderNumber: order.orderNumber,
    total: order.total,
    itemCount: order.items.reduce((sum, item) => sum + item.quantity, 0),
  })
  return { ok: true }
}
