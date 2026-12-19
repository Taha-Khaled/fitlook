import { arabic } from './ar'
import type { Locale } from './config'

export type TranslateValues = Record<string, string | number>

/** Translates English source text; `{name}` placeholders are filled from `values` in both languages. */
export type Translate = (text: string, values?: TranslateValues) => string

function fill(text: string, values?: TranslateValues): string {
  if (!values) return text
  return text.replace(/\{(\w+)\}/g, (match, name: string) => (name in values ? String(values[name]) : match))
}

/** English is the source text: it is returned as is. Arabic falls back to English when missing. */
export function translatorFor(locale: Locale): Translate {
  if (locale === 'en') return fill
  return (text, values) => fill(arabic[text] ?? text, values)
}

/** Whether the Arabic dictionary has this text (used by the completeness test). */
export function hasArabic(text: string): boolean {
  return text in arabic
}
