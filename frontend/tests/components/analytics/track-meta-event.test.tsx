import { render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TrackMetaEvent } from '@/components/analytics/track-meta-event'

const fbq = vi.fn()

beforeEach(() => {
  localStorage.clear()
  fbq.mockReset()
  window.fbq = fbq
})

afterEach(() => {
  delete window.fbq
})

describe('TrackMetaEvent', () => {
  it('sends the event once when shown, even when re-rendered', () => {
    const { rerender } = render(<TrackMetaEvent event="ViewContent" params={{ value: 899 }} />)
    rerender(<TrackMetaEvent event="ViewContent" params={{ value: 900 }} />)
    expect(fbq.mock.calls).toEqual([['track', 'ViewContent', { value: 899 }]])
  })

  it('sends a once-only event a single time per browser, with its event ID', () => {
    const purchase = <TrackMetaEvent event="Purchase" params={{ value: 1798 }} eventId="order-1001" onceKey="purchase:1001" />
    render(purchase).unmount()
    render(purchase) // the confirmation page reloaded
    expect(fbq.mock.calls).toEqual([['track', 'Purchase', { value: 1798 }, { eventID: 'order-1001' }]])
  })

  it('renders nothing', () => {
    const { container } = render(<TrackMetaEvent event="ViewContent" params={{}} />)
    expect(container).toBeEmptyDOMElement()
  })
})
