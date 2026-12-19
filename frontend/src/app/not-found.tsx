'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n/client'

export default function NotFound() {
  const t = useT()
  return (
    <section className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold">{t('Page not found')}</h1>
      <p className="text-muted-foreground">{t("We couldn't find the page you were looking for.")}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/products">{t('Browse products')}</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">{t('Go to the home page')}</Link>
        </Button>
      </div>
    </section>
  )
}
