// @vitest-environment node
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { directionOf, toLocale } from '@/lib/i18n/config'
import { hasArabic, translatorFor } from '@/lib/i18n/translate'

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return sourceFiles(path)
    return /\.(ts|tsx)$/.test(name) ? [path] : []
  })
}

/** Every literal first argument of a `t(...)` call in the source. */
function translatedLiterals(): Map<string, string> {
  const found = new Map<string, string>()
  const call = /\bt\(\s*(['"`])((?:\\.|(?!\1).)*)\1/g
  for (const file of sourceFiles(join(process.cwd(), 'src'))) {
    const text = readFileSync(file, 'utf8')
    for (const match of text.matchAll(call)) {
      const literal = match[2].replace(/\\(['"`\\])/g, '$1')
      if (match[1] === '`' && literal.includes('${')) continue
      found.set(literal, file)
    }
  }
  return found
}

describe('translatorFor', () => {
  it('returns English as written and fills placeholders', () => {
    expect(translatorFor('en')('Only {count} left in this size.', { count: 2 })).toBe('Only 2 left in this size.')
  })

  it('falls back to English for text without a translation', () => {
    expect(translatorFor('ar')('No translation for this sentence 123')).toBe('No translation for this sentence 123')
  })

  it('reads the locale cookie value safely and maps Arabic to right-to-left', () => {
    expect(toLocale('ar')).toBe('ar')
    expect(toLocale('fr')).toBe('en')
    expect(toLocale(undefined)).toBe('en')
    expect(directionOf('ar')).toBe('rtl')
    expect(directionOf('en')).toBe('ltr')
  })
})

describe('Arabic dictionary', () => {
  it('translates every string the code passes to t()', () => {
    const missing = [...translatedLiterals()].filter(([text]) => !hasArabic(text)).map(([text, file]) => `${text}  (${file})`)
    expect(missing).toEqual([])
  })
})
