import { afterEach, describe, expect, it } from 'vitest'
import { getSiteConfig } from '@/lib/site-config'

afterEach(() => {
  delete process.env.SITE_URL
  delete process.env.META_PIXEL_ID
})

describe('getSiteConfig', () => {
  it('is all null when nothing is set', () => {
    expect(getSiteConfig()).toEqual({ siteUrl: null, metaPixelId: null })
  })

  it('keeps only the origin of SITE_URL', () => {
    process.env.SITE_URL = ' https://fit-look.store/shop/ '
    expect(getSiteConfig().siteUrl).toBe('https://fit-look.store')
  })

  it.each(['fit-look.store', 'ftp://fit-look.store', 'javascript:alert(1)'])('refuses SITE_URL %s', (value) => {
    process.env.SITE_URL = value
    expect(() => getSiteConfig()).toThrow('SITE_URL')
  })

  it('accepts a numeric Pixel ID', () => {
    process.env.META_PIXEL_ID = ' 123456789012345 '
    expect(getSiteConfig().metaPixelId).toBe('123456789012345')
  })

  it.each(["123');alert(1);//", 'abc', '12'])('refuses META_PIXEL_ID %s', (value) => {
    process.env.META_PIXEL_ID = value
    expect(() => getSiteConfig()).toThrow('META_PIXEL_ID')
  })
})
