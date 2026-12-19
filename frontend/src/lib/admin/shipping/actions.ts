'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { type AdminActionResult, CHECK_FIELDS_MESSAGE, type CodeMessages } from '@/lib/admin/action-result'
import { apiFailure } from '@/lib/admin/api-failure'
import { isUrlId } from '@/lib/admin/id'
import { updateShippingFee } from '@/lib/api/governorates'

const SHIPPING_PATH = '/admin/shipping'
const MAX_SHIPPING_FEE = 10_000
const SHIPPING_FEE_MESSAGE = 'Enter a fee from 0 to 10,000 EGP, with at most 2 decimals.'

const MESSAGES: CodeMessages = {
  validationFailed: { message: CHECK_FIELDS_MESSAGE, field: 'shippingFee' },
  notFound: 'This governorate no longer exists.',
}

const inputSchema = z.object({
  governorateId: z.number().refine(isUrlId),
  shippingFee: z
    .number()
    .min(0, SHIPPING_FEE_MESSAGE)
    .max(MAX_SHIPPING_FEE, SHIPPING_FEE_MESSAGE)
    .refine((fee) => Math.round(fee * 100) === fee * 100, SHIPPING_FEE_MESSAGE),
})

/** Sets one governorate's shipping fee; the next orders to it use the new fee. */
export async function updateShippingFeeAction(input: unknown): Promise<AdminActionResult> {
  const parsed = inputSchema.safeParse(input)
  if (!parsed.success) return { ok: false, message: CHECK_FIELDS_MESSAGE, fieldErrors: { shippingFee: SHIPPING_FEE_MESSAGE } }
  const { governorateId, shippingFee } = parsed.data

  try {
    await updateShippingFee(governorateId, shippingFee)
  } catch (error) {
    return apiFailure(error, SHIPPING_PATH, MESSAGES, ['shippingFee'])
  }

  revalidatePath(SHIPPING_PATH)
  return { ok: true }
}
