'use client'

import { Languages } from 'lucide-react'
import { useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { setLocaleAction } from '@/lib/i18n/actions'
import { useLocale } from '@/lib/i18n/client'

/** Switches between English and Arabic; each choice is named in its own language. */
export function LanguageSwitch() {
  const locale = useLocale()
  const [pending, startTransition] = useTransition()
  const next = locale === 'ar' ? 'en' : 'ar'

  const switchLanguage = () =>
    startTransition(async () => {
      // The action revalidates the layout, so the page comes back in the new language.
      await setLocaleAction(next)
    })

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={switchLanguage}
      loading={pending}
      lang={next}
      aria-label={next === 'ar' ? 'العربية' : 'English'}
    >
      {!pending && <Languages aria-hidden="true" />}
      {next === 'ar' ? 'عربي' : 'English'}
    </Button>
  )
}
