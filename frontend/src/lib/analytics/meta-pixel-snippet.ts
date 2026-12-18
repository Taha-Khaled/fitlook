/**
 * Meta's base code: defines a queueing `fbq` at once, loads fbevents.js in the background, starts
 * the Pixel and sends the first PageView. Events sent before fbevents.js arrives wait in the queue.
 * `pixelId` must be digits only (getSiteConfig checks it), as it is written into the script.
 */
export function metaPixelBaseCode(pixelId: string): string {
  if (!/^\d+$/.test(pixelId)) throw new Error('The Meta Pixel ID must be digits only.')
  return [
    '!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?',
    'n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;',
    "n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;",
    't.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,',
    "document,'script','https://connect.facebook.net/en_US/fbevents.js');",
    `fbq('init','${pixelId}');fbq('track','PageView');`,
  ].join('')
}

/** The no-JavaScript fallback: a 1x1 image that records the page view. */
export function metaPixelNoScriptUrl(pixelId: string): string {
  return `https://www.facebook.com/tr?id=${encodeURIComponent(pixelId)}&ev=PageView&noscript=1`
}
