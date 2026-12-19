import { describe, expect, it } from 'vitest'
import { checkoutSchema, toPlaceOrderInput } from '@/lib/validation/checkout-schema'

const valid = {
  shippingName: 'Demo Customer',
  shippingPhone: '+201000000002',
  governorateId: '1',
  addressLine: '12 Tahrir Street',
  notes: '',
}

function errorFor(input: Record<string, unknown>, field: string): string | undefined {
  const result = checkoutSchema.safeParse(input)
  return result.success ? undefined : result.error.issues.find((issue) => issue.path[0] === field)?.message
}

describe('checkoutSchema (003 FR-014)', () => {
  it('accepts valid details and trims every text field', () => {
    const result = checkoutSchema.parse({ ...valid, shippingName: '  Demo Customer ', notes: '  Ring twice ' })
    expect(result).toEqual({ ...valid, notes: 'Ring twice' })
  })

  it.each([
    ['shippingName', '', 'Full name is required.'],
    ['shippingName', 'A', 'Full name must be at least 2 characters.'],
    ['shippingName', 'a'.repeat(101), 'Full name must be at most 100 characters.'],
    ['shippingPhone', '', 'Phone is required.'],
    ['shippingPhone', '0100abc', 'Use digits only, with an optional leading +.'],
    ['shippingPhone', '1'.repeat(21), 'Phone must be at most 20 characters.'],
    ['governorateId', '', 'Choose a governorate.'],
    ['governorateId', '0', 'Choose a governorate.'],
    ['governorateId', 'cairo', 'Choose a governorate.'],
    ['addressLine', 'Main', 'Address must be at least 5 characters.'],
    ['addressLine', 'a'.repeat(301), 'Address must be at most 300 characters.'],
    ['notes', 'n'.repeat(501), 'Notes must be at most 500 characters.'],
  ])('refuses %s = %j', (field, value, message) => {
    expect(errorFor({ ...valid, [field]: value }, field)).toBe(message)
  })

  it.each([
    ['shippingName', 'a'.repeat(100)],
    ['governorateId', '27'],
    ['addressLine', '12 St'],
    ['notes', 'n'.repeat(500)],
    ['shippingPhone', '01000000002'],
  ])('accepts %s at its limit', (field, value) => {
    expect(checkoutSchema.safeParse({ ...valid, [field]: value }).success).toBe(true)
  })
})

describe('toPlaceOrderInput', () => {
  it('sends the governorate as a number and leaves empty notes out of the API body', () => {
    expect(toPlaceOrderInput(valid)).toEqual({
      shippingName: 'Demo Customer',
      shippingPhone: '+201000000002',
      governorateId: 1,
      addressLine: '12 Tahrir Street',
    })
  })

  it('keeps notes that were written', () => {
    expect(toPlaceOrderInput({ ...valid, notes: 'Call first' })).toMatchObject({ notes: 'Call first' })
  })
})
