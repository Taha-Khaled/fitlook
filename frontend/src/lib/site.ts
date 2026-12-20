/** The store's display name (header, footer, page titles). */
export const STORE_NAME = 'Fit Look'

/** The store's logo in public/ (1600x716, white background). */
export const STORE_LOGO = { src: '/logo.webp', width: 1600, height: 716 } as const

/** The home page hero photo in public/ (2000x1333, black and white). */
export const HERO_IMAGE = { src: '/hero.webp', width: 2000, height: 1333 } as const

/** The store's social media accounts, shown in the footer. */
export const SOCIAL_LINKS = {
  whatsapp: 'https://wa.me/201130909159',
  instagram: 'https://www.instagram.com/fit__look',
  facebook: 'https://www.facebook.com/people/FitLook/61595682506416/',
} as const
