// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { setLocaleAction } from '@/lib/i18n/actions'

const set = vi.fn()
const revalidatePath = vi.fn()
vi.mock('next/headers', () => ({ cookies: async () => ({ set }) }))
vi.mock('next/cache', () => ({ revalidatePath: (...args: unknown[]) => revalidatePath(...args) }))

beforeEach(() => {
  set.mockReset()
  revalidatePath.mockReset()
})

describe('setLocaleAction', () => {
  it('keeps the language for a year and re-renders the whole site', async () => {
    await setLocaleAction('ar')
    expect(set).toHaveBeenCalledWith('locale', 'ar', expect.objectContaining({ path: '/', maxAge: 31_536_000, sameSite: 'lax' }))
    expect(revalidatePath).toHaveBeenCalledWith('/', 'layout')
  })

  it.each([['fr'], [''], [null], [{ locale: 'ar' }]])('ignores %j', async (value) => {
    await setLocaleAction(value)
    expect(set).not.toHaveBeenCalled()
    expect(revalidatePath).not.toHaveBeenCalled()
  })
})
