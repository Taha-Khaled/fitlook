import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import OrderPlacedPage from '@/app/order-placed/page'
import { PLACED_ORDER_COOKIE } from '@/lib/orders/placed-order'
import { createCookieJar, type CookieJar } from '../helpers/cookie-jar'
import { redirectTarget } from '../helpers/redirect'

let jar: CookieJar
vi.mock('next/headers', () => ({ cookies: async () => jar }))

beforeEach(() => {
  jar = createCookieJar()
  localStorage.clear()
})

describe('order placed page (guest confirmation)', () => {
  it('thanks the guest with the order number and the amount to pay in cash, and counts the sale once', async () => {
    const fbq = vi.fn()
    window.fbq = fbq
    jar.set(PLACED_ORDER_COOKIE, JSON.stringify({ orderNumber: 'ORD-1042', total: 949, itemCount: 1 }))

    render(await OrderPlacedPage())

    expect(screen.getByRole('heading', { name: 'Thank you! Your order ORD-1042 has been placed.' })).toBeInTheDocument()
    expect(screen.getByText(/You.ll pay EGP.949\.00 in cash when it arrives\./)).toBeInTheDocument()
    expect(fbq).toHaveBeenCalledWith('track', 'Purchase', { value: 949, currency: 'EGP', num_items: 1 }, { eventID: 'order-ORD-1042' })
    delete window.fbq
  })

  it('goes home without a recent order', async () => {
    await expect(redirectTarget(OrderPlacedPage())).resolves.toBe('/')
  })

  it('goes home when the cookie is not a valid summary', async () => {
    jar.set(PLACED_ORDER_COOKIE, '{"orderNumber":5}')
    await expect(redirectTarget(OrderPlacedPage())).resolves.toBe('/')
  })
})
