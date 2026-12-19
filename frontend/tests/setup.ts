import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, vi } from 'vitest'
import { setTestEnv } from './helpers/env'
import { resetCallCounts } from './msw/handlers'
import { server } from './msw/server'
import { resetAdminState } from './msw/admin'
import { resetShoppingState } from './msw/shopping'

setTestEnv()

// Pages read the language from the `locale` cookie. Tests that mock next/headers get their cookie;
// the rest (no request scope) render in English instead of failing on cookies().
vi.mock('@/lib/i18n/server', async (importOriginal) => {
  const real = await importOriginal<typeof import('@/lib/i18n/server')>()
  const { translatorFor } = await import('@/lib/i18n/translate')
  const getLocale = async () => {
    try {
      return await real.getLocale()
    } catch {
      return 'en' as const
    }
  }
  return { getLocale, getT: async () => translatorFor(await getLocale()) }
})

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))

afterEach(() => {
  server.resetHandlers()
  resetCallCounts()
  resetShoppingState()
  resetAdminState()
  if (typeof document !== 'undefined') cleanup()
})

afterAll(() => server.close())
