'use client'

import Image from 'next/image'
import Link from 'next/link'
import type { CategoryNode } from '@/lib/api/types'
import { categoryHref } from '@/lib/catalog/product-query'
import { useT } from '@/lib/i18n/client'
import { STORE_LOGO, STORE_NAME } from '@/lib/site'
import { SocialLinks } from './social-links'

export function SiteFooter({ categories = [] }: Readonly<{ categories?: CategoryNode[] }>) {
  const t = useT()
  return (
    <footer className="mt-12 border-t bg-muted/40">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:justify-between">
        <div>
          <Image
            src={STORE_LOGO.src}
            alt={STORE_NAME}
            width={STORE_LOGO.width}
            height={STORE_LOGO.height}
            className="mb-2 h-8 w-auto mix-blend-multiply"
          />
          <p>{t('Clothes and shoes. All prices in EGP. Cash on delivery.')}</p>
          <div className="mt-4">
            <SocialLinks t={t} />
          </div>
        </div>
        <nav aria-label={t('Footer')}>
          <ul className="flex flex-wrap gap-x-4 gap-y-2">
            <li>
              <Link href="/products" className="hover:text-foreground">
                {t('All products')}
              </Link>
            </li>
            {categories.map((category) => (
              <li key={category.slug}>
                <Link href={categoryHref(category.slug)} className="hover:text-foreground">
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  )
}
