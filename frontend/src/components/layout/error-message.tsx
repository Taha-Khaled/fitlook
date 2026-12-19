'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { GENERIC_ERROR_MESSAGE } from '@/lib/api/error-messages'
import { useT } from '@/lib/i18n/client'

/** Shared body of the error and global-error pages: friendly text only, never error details. */
export function ErrorMessage({ retry }: Readonly<{ retry: () => void }>) {
  const t = useT()
  return (
    <section className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold">{t('Something went wrong')}</h1>
      <p className="text-muted-foreground">{t(GENERIC_ERROR_MESSAGE)}</p>
      <div className="flex gap-3">
        <Button onClick={() => retry()}>{t('Try again')}</Button>
        <Button asChild variant="outline">
          <Link href="/">{t('Go to the home page')}</Link>
        </Button>
      </div>
    </section>
  )
}
