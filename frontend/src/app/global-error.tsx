'use client'

import { useSyncExternalStore } from 'react'
import { ErrorMessage } from '@/components/layout/error-message'
import { I18nProvider } from '@/lib/i18n/client'
import { directionOf, LOCALE_COOKIE, type Locale, toLocale } from '@/lib/i18n/config'
import { translatorFor } from '@/lib/i18n/translate'
import { STORE_NAME } from '@/lib/site'
import './globals.css'

// This page replaces the root layout (and its language provider), so it reads the language cookie
// itself in the browser. The server render is English.
const noSubscription = () => () => {}

function cookieLocale(): Locale {
  const prefix = `${LOCALE_COOKIE}=`
  const value = document.cookie
    .split('; ')
    .find((cookie) => cookie.startsWith(prefix))
    ?.slice(prefix.length)
  return toLocale(value)
}

const serverLocale = (): Locale => 'en'

/** Replaces the root layout when the layout itself fails (contracts/routes.md). */
export default function GlobalError({ retry }: Readonly<{ error: unknown; retry: () => void }>) {
  const locale = useSyncExternalStore(noSubscription, cookieLocale, serverLocale)
  const t = translatorFor(locale)
  return (
    <html lang={locale} dir={directionOf(locale)}>
      <body>
        <title>{`${t('Something went wrong')} | ${STORE_NAME}`}</title>
        <main>
          <I18nProvider locale={locale}>
            <ErrorMessage retry={retry} />
          </I18nProvider>
        </main>
      </body>
    </html>
  )
}
