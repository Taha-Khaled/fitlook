'use client'

import { createContext, type ReactNode, useContext, useMemo } from 'react'
import { DEFAULT_LOCALE, type Locale } from './config'
import { type Translate, translatorFor } from './translate'

interface I18nValue {
  locale: Locale
  t: Translate
}

const I18nContext = createContext<I18nValue>({ locale: DEFAULT_LOCALE, t: translatorFor(DEFAULT_LOCALE) })

/** Gives Client Components the visitor's language (set by the root layout from the cookie). */
export function I18nProvider({ locale, children }: Readonly<{ locale: Locale; children: ReactNode }>) {
  const value = useMemo(() => ({ locale, t: translatorFor(locale) }), [locale])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

/** The translator for Client Components (English outside a provider, e.g. in tests). */
export function useT(): Translate {
  return useContext(I18nContext).t
}

export function useLocale(): Locale {
  return useContext(I18nContext).locale
}
