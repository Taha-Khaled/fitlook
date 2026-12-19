// @vitest-environment node
import { revalidatePath } from 'next/cache'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { updateShippingFeeAction } from '@/lib/admin/shipping/actions'
import { writeSession } from '@/lib/auth/cookies'
import { adminUser, authResponse } from '../../../fixtures/auth'
import { createCookieJar, type CookieJar } from '../../../helpers/cookie-jar'
import { callCount } from '../../../msw/handlers'

let jar: CookieJar
vi.mock('next/headers', () => ({ cookies: async () => jar }))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

const FEE_MESSAGE = 'Enter a fee from 0 to 10,000 EGP, with at most 2 decimals.'

beforeEach(() => {
  jar = createCookieJar()
  writeSession(jar, authResponse(adminUser))
  vi.mocked(revalidatePath).mockClear()
})

describe('updateShippingFeeAction', () => {
  it('saves the new fee and refreshes the shipping page', async () => {
    expect(await updateShippingFeeAction({ governorateId: 23, shippingFee: 135.5 })).toEqual({ ok: true })
    expect(callCount('PUT /api/admin/governorates/:id/shipping-fee')).toBe(1)
    expect(revalidatePath).toHaveBeenCalledWith('/admin/shipping')
  })

  it.each([[-1], [10_000.01], [12.345], [Number.NaN]])('refuses %s without calling the API', async (shippingFee) => {
    const result = await updateShippingFeeAction({ governorateId: 1, shippingFee })
    expect(result).toMatchObject({ ok: false, fieldErrors: { shippingFee: FEE_MESSAGE } })
    expect(callCount('PUT /api/admin/governorates/:id/shipping-fee')).toBe(0)
  })

  it('accepts free shipping', async () => {
    expect(await updateShippingFeeAction({ governorateId: 1, shippingFee: 0 })).toEqual({ ok: true })
  })

  it('says so when the governorate no longer exists', async () => {
    expect(await updateShippingFeeAction({ governorateId: 99, shippingFee: 50 })).toMatchObject({
      ok: false,
      message: 'This governorate no longer exists.',
    })
  })
})
