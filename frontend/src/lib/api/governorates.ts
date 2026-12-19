import 'server-only'
import { apiFetch } from './client'
import { isApiError } from './errors'
import type { Governorate } from './types'

// Governorates and their shipping fees: public for checkout, editable by the admin.

/** The governorates for checkout; empty when the API cannot be reached (the page says so). */
export async function getGovernoratesOrEmpty(): Promise<Governorate[]> {
  try {
    return await apiFetch<Governorate[]>('/api/governorates')
  } catch (error) {
    if (isApiError(error)) return []
    throw error
  }
}

export function getAdminGovernorates(): Promise<Governorate[]> {
  return apiFetch<Governorate[]>('/api/admin/governorates', { auth: true })
}

export function updateShippingFee(governorateId: number, shippingFee: number): Promise<Governorate> {
  return apiFetch<Governorate>(`/api/admin/governorates/${governorateId}/shipping-fee`, {
    method: 'PUT',
    body: { shippingFee },
    auth: true,
  })
}
