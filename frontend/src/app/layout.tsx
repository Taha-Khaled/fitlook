import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import { unstable_rethrow } from 'next/navigation'
import Script from 'next/script'
import type { ReactNode } from 'react'
import { MetaPixelPageViews } from '@/components/analytics/meta-pixel'
import { AccountMenu } from '@/components/layout/account-menu'
import type { CartSlotState } from '@/components/layout/cart-slot'
import { CategoryMenu } from '@/components/layout/category-menu'
import { MergeResultNotice } from '@/components/layout/merge-result-notice'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { getCart } from '@/lib/api/cart'
import { getCategoriesOrEmpty } from '@/lib/api/catalog'
import { metaPixelBaseCode } from '@/lib/analytics/meta-pixel-snippet'
import type { UserRole } from '@/lib/api/types'
import { getSession } from '@/lib/auth/session'
import { unitCount } from '@/lib/cart/cart-view'
import { siteShareMetadata } from '@/lib/seo'
import { STORE_NAME } from '@/lib/site'
import { getSiteConfig } from '@/lib/site-config'
import { cn } from '@/lib/utils'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' })

/** Units in the customer's server cart, or null when it cannot be read: the page must still render. */
async function customerCartCount(): Promise<number | null> {
  try {
    return unitCount((await getCart()).items)
  } catch (error) {
    unstable_rethrow(error)
    return null
  }
}

/** Visitors: the browser's guest cart; admins: no cart; customers: the server cart (006 research R6). */
async function cartFor(role: UserRole | null): Promise<CartSlotState> {
  if (role === null) return { mode: 'guest' }
  if (role === 'Admin') return { mode: 'none' }
  return { mode: 'customer', count: await customerCartCount() }
}

const DESCRIPTION = 'Clothes and shoes, delivered across Egypt. Prices in EGP, cash on delivery.'

/** Read per request: SITE_URL (absolute link-preview URLs) is a runtime setting. */
export function generateMetadata(): Metadata {
  const { siteUrl } = getSiteConfig()
  return {
    ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
    title: { default: STORE_NAME, template: `%s | ${STORE_NAME}` },
    description: DESCRIPTION,
    ...siteShareMetadata(DESCRIPTION),
  }
}

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  // Categories are empty when the API is down, so the page still renders (contracts/routes.md "Layout").
  const [categories, session] = await Promise.all([getCategoriesOrEmpty(), getSession()])
  const user = session ? { fullName: session.user.fullName, role: session.user.role } : null
  const cart = await cartFor(user?.role ?? null)
  const { metaPixelId } = getSiteConfig()

  return (
    <html lang="en" dir="ltr" className={cn('font-sans', geist.variable)}>
      <body className="flex min-h-dvh flex-col bg-background text-foreground antialiased">
        <SiteHeader
          categoryMenu={<CategoryMenu categories={categories} />}
          accountMenu={<AccountMenu user={user} />}
          cart={cart}
        />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
          {/* Clears the guest cart and reports the merge after login (006 research R4). */}
          <MergeResultNotice />
          {children}
        </main>
        <SiteFooter categories={categories} />
        {metaPixelId && (
          <>
            {/* Before the page is interactive, so events sent as pages show are queued, not lost. */}
            <Script id="meta-pixel" strategy="beforeInteractive">
              {metaPixelBaseCode(metaPixelId)}
            </Script>
            <MetaPixelPageViews pixelId={metaPixelId} />
          </>
        )}
      </body>
    </html>
  )
}
