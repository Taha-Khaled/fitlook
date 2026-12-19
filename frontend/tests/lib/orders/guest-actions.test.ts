// @vitest-environment node
import { http } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { placeGuestOrderAction } from '@/lib/orders/guest-actions'
import { PLACED_ORDER_COOKIE, readPlacedOrder } from '@/lib/orders/placed-order'
import { RIBBED_TOP_WHITE_S } from '../../fixtures/cart'
import { createCookieJar, type CookieJar } from '../../helpers/cookie-jar'
import { apiError, callCount } from '../../msw/handlers'
import { server } from '../../msw/server'

let jar: CookieJar
vi.mock('next/headers', () => ({ cookies: async () => jar }))

const API = 'http://api.test'
const shipping = {
  shippingName: ' Guest Buyer ',
  shippingPhone: '+201000000002',
  governorateId: '1',
  addressLine: '12 Tahrir Street',
  notes: '',
}
const lines = [{ variantId: RIBBED_TOP_WHITE_S, slug: 'basic-ribbed-top', quantity: 2 }]

beforeEach(() => {
  jar = createCookieJar()
})

describe('placeGuestOrderAction', () => {
  it('orders without a session, sending only ids and quantities, and keeps a summary for the confirmation', async () => {
    let sent: unknown
    server.events.on('request:start', async ({ request }) => {
      if (request.method === 'POST' && request.url.endsWith('/api/guest-orders')) sent = await request.clone().json()
    })

    await expect(placeGuestOrderAction({ shipping, lines })).resolves.toEqual({ ok: true })

    expect(sent).toEqual({
      shippingName: 'Guest Buyer',
      shippingPhone: '+201000000002',
      governorateId: 1,
      addressLine: '12 Tahrir Street',
      items: [{ variantId: RIBBED_TOP_WHITE_S, quantity: 2 }],
    })
    expect(readPlacedOrder(jar)).toEqual({ orderNumber: expect.stringMatching(/^ORD-/), total: 650, itemCount: 2 })
    expect(jar.options(PLACED_ORDER_COOKIE)).toMatchObject({ httpOnly: true, sameSite: 'lax', path: '/' })
    server.events.removeAllListeners()
  })

  it('checks the shipping details before calling the API', async () => {
    const result = await placeGuestOrderAction({ shipping: { ...shipping, governorateId: '' }, lines })
    expect(result).toMatchObject({ ok: false, fieldErrors: { governorateId: expect.any(String) } })
    expect(callCount('POST /api/guest-orders')).toBe(0)
  })

  it('refuses an empty cart', async () => {
    await expect(placeGuestOrderAction({ shipping, lines: [] })).resolves.toEqual({ ok: false, formError: 'Your cart is empty.' })
  })

  it('names the items that changed (409 cartChanged)', async () => {
    server.use(
      http.post(`${API}/api/guest-orders`, () =>
        apiError(409, 'cartChanged', 'Some items in your cart changed.', undefined, {
          items: [{ itemId: null, variantId: RIBBED_TOP_WHITE_S, status: 'outOfStock', maxQuantity: 0 }],
        }),
      ),
    )
    const result = await placeGuestOrderAction({ shipping, lines })
    expect(result).toEqual({
      ok: false,
      changedItems: [{ name: 'Basic Ribbed Top', colorName: 'White', sizeName: 'S', status: 'outOfStock', maxQuantity: 0 }],
    })
    expect(jar.get(PLACED_ORDER_COOKIE)).toBeUndefined()
  })

  it("puts the API's field errors on their fields", async () => {
    server.use(
      http.post(`${API}/api/guest-orders`, () =>
        apiError(400, 'validationFailed', 'Invalid.', { shippingPhone: ['Enter a valid phone number.'] }),
      ),
    )
    await expect(placeGuestOrderAction({ shipping, lines })).resolves.toEqual({
      ok: false,
      fieldErrors: { shippingPhone: 'Enter a valid phone number.' },
    })
  })
})
