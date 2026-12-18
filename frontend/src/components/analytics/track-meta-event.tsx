'use client'

import { useEffect, useRef } from 'react'
import { type MetaEventParams, type MetaStandardEvent, trackMetaEvent } from '@/lib/analytics/meta-pixel'

const SENT_PREFIX = 'meta-event-sent:'

interface TrackMetaEventProps {
  event: MetaStandardEvent
  params: MetaEventParams
  /** Sent to Meta as eventID, so Meta can drop duplicates. */
  eventId?: string
  /**
   * Send only once per browser for this key (e.g. a Purchase must not repeat when the
   * confirmation page is reloaded). Remembered in localStorage.
   */
  onceKey?: string
}

function alreadySent(key: string): boolean {
  try {
    return window.localStorage.getItem(SENT_PREFIX + key) !== null
  } catch {
    return false
  }
}

function rememberSent(key: string): void {
  try {
    window.localStorage.setItem(SENT_PREFIX + key, '1')
  } catch {
    // Storage blocked: the event is still sent; at worst it repeats on reload.
  }
}

/** Sends one Meta Pixel event when the page shows (renders nothing). */
export function TrackMetaEvent({ event, params, eventId, onceKey }: Readonly<TrackMetaEventProps>) {
  const sent = useRef(false)

  useEffect(() => {
    if (sent.current) return
    sent.current = true
    if (onceKey && alreadySent(onceKey)) return
    trackMetaEvent(event, params, eventId)
    if (onceKey) rememberSent(onceKey)
    // Sent once per mount: later re-renders with new params do not send it again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return null
}
