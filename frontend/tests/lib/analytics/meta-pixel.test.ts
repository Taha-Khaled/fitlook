import { afterEach, describe, expect, it, vi } from 'vitest'
import { trackMetaEvent, trackMetaPageView } from '@/lib/analytics/meta-pixel'
import { metaPixelBaseCode, metaPixelNoScriptUrl } from '@/lib/analytics/meta-pixel-snippet'

afterEach(() => {
  delete window.fbq
})

describe('trackMetaEvent', () => {
  it('does nothing when the Pixel is not loaded', () => {
    expect(() => trackMetaEvent('ViewContent', { value: 1 })).not.toThrow()
  })

  it('sends the event, with an event ID when given', () => {
    const fbq = vi.fn()
    window.fbq = fbq
    trackMetaEvent('AddToCart', { value: 899, currency: 'EGP' })
    trackMetaEvent('Purchase', { value: 1798, currency: 'EGP' }, 'order-1001')
    trackMetaPageView()
    expect(fbq.mock.calls).toEqual([
      ['track', 'AddToCart', { value: 899, currency: 'EGP' }],
      ['track', 'Purchase', { value: 1798, currency: 'EGP' }, { eventID: 'order-1001' }],
      ['track', 'PageView'],
    ])
  })
})

describe('metaPixelBaseCode', () => {
  it('starts the Pixel with the ID and sends a PageView', () => {
    const code = metaPixelBaseCode('123456789012345')
    expect(code).toContain('https://connect.facebook.net/en_US/fbevents.js')
    expect(code).toContain("fbq('init','123456789012345');fbq('track','PageView');")
  })

  it('refuses an ID that is not digits only', () => {
    expect(() => metaPixelBaseCode("1');alert(1);//")).toThrow()
  })

  it('builds the no-JavaScript image URL', () => {
    expect(metaPixelNoScriptUrl('42424242')).toBe('https://www.facebook.com/tr?id=42424242&ev=PageView&noscript=1')
  })
})
