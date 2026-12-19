import 'server-only'
import { cookies } from 'next/headers'
import { LOCALE_COOKIE, type Locale, toLocale } from './config'
import { type Translate, translatorFor } from './translate'

/** The visitor's language from the `locale` cookie (English when unset). */
export async function getLocale(): Promise<Locale> {
  return toLocale((await cookies()).get(LOCALE_COOKIE)?.value)
}

/** The translator for Server Components, Server Actions and Route Handlers. */
export async function getT(): Promise<Translate> {
  return translatorFor(await getLocale())
}
