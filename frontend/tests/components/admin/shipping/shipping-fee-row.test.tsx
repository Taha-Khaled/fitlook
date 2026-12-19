import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ShippingFeeRow } from '@/components/admin/shipping/shipping-fee-row'
import { I18nProvider } from '@/lib/i18n/client'

const updateShippingFeeAction = vi.fn()
vi.mock('@/lib/admin/shipping/actions', () => ({ updateShippingFeeAction: (input: unknown) => updateShippingFeeAction(input) }))

const RED_SEA = { id: 23, nameEn: 'Red Sea', nameAr: 'البحر الأحمر', shippingFee: 120 }

const renderRow = (locale: 'en' | 'ar' = 'en') =>
  render(
    <I18nProvider locale={locale}>
      <table>
        <tbody>
          <ShippingFeeRow governorate={RED_SEA} />
        </tbody>
      </table>
    </I18nProvider>,
  )

beforeEach(() => updateShippingFeeAction.mockReset())

describe('ShippingFeeRow', () => {
  it('shows the governorate and its fee, and saves a new one', async () => {
    updateShippingFeeAction.mockResolvedValue({ ok: true })
    renderRow()
    const field = screen.getByLabelText('Red Sea')
    expect(field).toHaveValue(120)
    const u = userEvent.setup()
    await u.clear(field)
    await u.type(field, '150')
    await u.click(screen.getByRole('button', { name: 'Save' }))
    expect(updateShippingFeeAction).toHaveBeenCalledWith({ governorateId: 23, shippingFee: 150 })
    expect(await screen.findByRole('status')).toHaveTextContent('Saved.')
  })

  it('shows why a fee was refused', async () => {
    updateShippingFeeAction.mockResolvedValue({
      ok: false,
      message: 'Please check the highlighted fields.',
      fieldErrors: { shippingFee: 'Enter a fee from 0 to 10,000 EGP, with at most 2 decimals.' },
    })
    renderRow()
    await userEvent.setup().click(screen.getByRole('button', { name: 'Save' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Enter a fee from 0 to 10,000 EGP, with at most 2 decimals.')
    expect(screen.getByLabelText('Red Sea')).toHaveAttribute('aria-invalid', 'true')
  })

  it('names the governorate in Arabic for an Arabic visitor', () => {
    renderRow('ar')
    expect(screen.getByLabelText('البحر الأحمر')).toBeInTheDocument()
  })
})
