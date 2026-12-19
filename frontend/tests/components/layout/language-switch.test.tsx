import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { LanguageSwitch } from '@/components/layout/language-switch'
import { I18nProvider } from '@/lib/i18n/client'

const setLocaleAction = vi.fn()
vi.mock('@/lib/i18n/actions', () => ({ setLocaleAction: (locale: unknown) => setLocaleAction(locale) }))

beforeEach(() => {
  setLocaleAction.mockReset()
})

describe('LanguageSwitch', () => {
  it('offers Arabic, named in Arabic, to an English visitor and saves it', async () => {
    render(<LanguageSwitch />)
    const button = screen.getByRole('button', { name: 'العربية' })
    expect(button).toHaveTextContent('عربي')
    expect(button).toHaveAttribute('lang', 'ar')
    await userEvent.setup().click(button)
    expect(setLocaleAction).toHaveBeenCalledWith('ar')
  })

  it('offers English to an Arabic visitor', async () => {
    render(
      <I18nProvider locale="ar">
        <LanguageSwitch />
      </I18nProvider>,
    )
    const button = screen.getByRole('button', { name: 'English' })
    expect(button).toHaveAttribute('lang', 'en')
    await userEvent.setup().click(button)
    expect(setLocaleAction).toHaveBeenCalledWith('en')
  })

  it('shows a spinner and blocks a second click while the page changes language', async () => {
    let finish: () => void = () => {}
    setLocaleAction.mockReturnValue(new Promise<void>((resolve) => (finish = resolve)))
    render(<LanguageSwitch />)
    const button = screen.getByRole('button', { name: 'العربية' })
    await userEvent.setup().click(button)
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    finish()
    await vi.waitFor(() => expect(button).toBeEnabled())
  })
})
