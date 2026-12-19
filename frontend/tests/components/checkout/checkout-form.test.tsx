import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { CheckoutForm } from '@/components/checkout/checkout-form'
import { addToGuestCart, clearGuestCart, readGuestCart } from '@/lib/cart/guest-cart-store'
import { placeOrderAction } from '@/lib/orders/actions'
import { placeGuestOrderAction } from '@/lib/orders/guest-actions'

const replace = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }) }))
vi.mock('@/lib/orders/actions', () => ({ placeOrderAction: vi.fn() }))
vi.mock('@/lib/orders/guest-actions', () => ({ placeGuestOrderAction: vi.fn() }))

const action = vi.mocked(placeOrderAction)
const GOVERNORATES = [
  { id: 1, nameEn: 'Cairo', nameAr: 'القاهرة', shippingFee: 50 },
  { id: 23, nameEn: 'Red Sea', nameAr: 'البحر الأحمر', shippingFee: 120 },
]
const guestAction = vi.mocked(placeGuestOrderAction)
const field = (label: string) => screen.getByLabelText(label)
const placeOrder = () => screen.getByRole('button', { name: /Place order|Placing your order/ })

async function fillValid() {
  await userEvent.type(field('Phone'), '+201000000002')
  await userEvent.selectOptions(field('Governorate'), '1')
  await userEvent.type(field('Address'), '12 Tahrir Street')
}

beforeEach(() => {
  action.mockReset()
  guestAction.mockReset()
  replace.mockReset()
  localStorage.clear()
  clearGuestCart()
})

describe('CheckoutForm for a guest', () => {
  const LINE = { variantId: 902, slug: 'basic-ribbed-top', quantity: 2 }

  it('sends the details and the browser cart, then empties it and shows the confirmation', async () => {
    addToGuestCart(LINE, 5)
    guestAction.mockResolvedValue({ ok: true })
    render(<CheckoutForm governorates={GOVERNORATES} defaultName="" guestLines={[LINE]} />)
    await userEvent.type(field('Full name'), 'Guest Buyer')
    await fillValid()
    await userEvent.click(placeOrder())
    expect(guestAction).toHaveBeenCalledWith({
      shipping: { shippingName: 'Guest Buyer', shippingPhone: '+201000000002', governorateId: '1', addressLine: '12 Tahrir Street', notes: '' },
      lines: [LINE],
    })
    expect(action).not.toHaveBeenCalled()
    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith('/order-placed'))
    expect(readGuestCart()).toEqual([])
  })

  it('keeps the cart and shows the problem when the order fails', async () => {
    addToGuestCart(LINE, 5)
    guestAction.mockResolvedValue({ ok: false, formError: 'Please try again.' })
    render(<CheckoutForm governorates={GOVERNORATES} defaultName="Guest Buyer" guestLines={[LINE]} />)
    await fillValid()
    await userEvent.click(placeOrder())
    expect(await screen.findByText('Please try again.')).toBeInTheDocument()
    expect(replace).not.toHaveBeenCalled()
    expect(readGuestCart()).toEqual([LINE])
  })
})

describe('CheckoutForm', () => {
  it('prefills only the full name and says payment is cash on delivery', () => {
    render(<CheckoutForm governorates={GOVERNORATES} defaultName="Demo Customer" />)
    expect(field('Full name')).toHaveValue('Demo Customer')
    expect(field('Phone')).toHaveValue('')
    expect(field('Governorate')).toHaveValue('')
    expect(screen.getByText('Payment: cash on delivery. You pay when your order arrives.')).toBeInTheDocument()
  })

  it('checks each field in the browser before sending anything (US3-6)', async () => {
    render(<CheckoutForm governorates={GOVERNORATES} defaultName="" />)
    await userEvent.type(field('Phone'), '0100abc')
    await userEvent.click(placeOrder())
    expect(await screen.findByText('Full name is required.')).toBeInTheDocument()
    expect(screen.getByText('Use digits only, with an optional leading +.')).toBeInTheDocument()
    expect(screen.getByText('Choose a governorate.')).toBeInTheDocument()
    expect(screen.getByText('Address is required.')).toBeInTheDocument()
    expect(field('Governorate')).toHaveAttribute('aria-invalid', 'true')
    expect(action).not.toHaveBeenCalled()
  })

  it('sends the details to the place-order action', async () => {
    action.mockResolvedValue(undefined as never)
    render(<CheckoutForm governorates={GOVERNORATES} defaultName="Demo Customer" />)
    await fillValid()
    await userEvent.type(field('Notes (optional)'), 'Ring twice')
    await userEvent.click(placeOrder())
    expect(action).toHaveBeenCalledWith({
      shippingName: 'Demo Customer',
      shippingPhone: '+201000000002',
      governorateId: '1',
      addressLine: '12 Tahrir Street',
      notes: 'Ring twice',
    })
  })

  it('sends one order for a double click, and disables the button while it runs (US3-7)', async () => {
    let finish: (value: never) => void = () => {}
    action.mockReturnValue(new Promise((resolve) => (finish = resolve)))
    render(<CheckoutForm governorates={GOVERNORATES} defaultName="Demo Customer" />)
    await fillValid()
    await userEvent.dblClick(placeOrder())
    expect(await screen.findByRole('button', { name: 'Placing your order…' })).toBeDisabled()
    expect(action).toHaveBeenCalledOnce()
    finish(undefined as never)
    await vi.waitFor(() => expect(placeOrder()).toBeEnabled())
  })

  it('lists the changed items and keeps what was typed (AC 7)', async () => {
    action.mockResolvedValue({
      ok: false,
      changedItems: [{ name: 'Linen Summer Shirt', colorName: 'Beige', sizeName: 'M', status: 'outOfStock', maxQuantity: 0 }],
    })
    render(<CheckoutForm governorates={GOVERNORATES} defaultName="Demo Customer" />)
    await fillValid()
    await userEvent.click(placeOrder())
    expect(await screen.findByRole('alert')).toHaveTextContent('Linen Summer Shirt (Beige / M) — out of stock')
    expect(field('Governorate')).toHaveValue('1')
  })

  it('asks to try again after a conflict, keeping what was typed (US3-8)', async () => {
    action.mockResolvedValue({ ok: false, formError: 'Please try again.' })
    render(<CheckoutForm governorates={GOVERNORATES} defaultName="Demo Customer" />)
    await fillValid()
    await userEvent.click(placeOrder())
    expect(await screen.findByRole('alert')).toHaveTextContent('Please try again.')
    expect(field('Address')).toHaveValue('12 Tahrir Street')
  })

  it("puts the server's field errors on their fields", async () => {
    action.mockResolvedValue({ ok: false, fieldErrors: { addressLine: 'Address is too short.' } })
    render(<CheckoutForm governorates={GOVERNORATES} defaultName="Demo Customer" />)
    await fillValid()
    await userEvent.click(placeOrder())
    expect(await screen.findByText('Address is too short.')).toBeInTheDocument()
    expect(field('Address')).toHaveAccessibleDescription('Address is too short.')
  })

  it('clears the previous result when the order is sent again', async () => {
    action.mockResolvedValueOnce({ ok: false, formError: 'Please try again.' }).mockResolvedValueOnce(undefined as never)
    render(<CheckoutForm governorates={GOVERNORATES} defaultName="Demo Customer" />)
    await fillValid()
    await userEvent.click(placeOrder())
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    await userEvent.click(placeOrder())
    await vi.waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
    expect(action).toHaveBeenCalledTimes(2)
  })
})

describe('CheckoutForm governorates', () => {
  it('lists the governorates and reports the chosen one, so the summary shows its fee', async () => {
    const onChange = vi.fn()
    render(<CheckoutForm governorates={GOVERNORATES} defaultName="" onGovernorateChange={onChange} />)
    expect(screen.getByRole('option', { name: 'Choose your governorate' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Red Sea' })).toBeInTheDocument()
    await userEvent.selectOptions(field('Governorate'), '23')
    expect(onChange).toHaveBeenLastCalledWith(GOVERNORATES[1])
    await userEvent.selectOptions(field('Governorate'), '')
    expect(onChange).toHaveBeenLastCalledWith(null)
  })
})
