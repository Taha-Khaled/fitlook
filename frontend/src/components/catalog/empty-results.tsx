'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n/client'

interface EmptyResultsProps {
  /** Already translated by the caller; a default text when omitted. */
  message?: string
  actionHref?: string
  /** Already translated by the caller; "Clear filters" when omitted. */
  actionLabel?: string
}

export function EmptyResults({ message, actionHref = '/products', actionLabel }: Readonly<EmptyResultsProps>) {
  const t = useT()
  return (
    <section className="flex flex-col items-center gap-3 rounded-lg border border-dashed px-4 py-16 text-center">
      <h2 className="text-lg font-semibold">{t('No products found')}</h2>
      <p className="text-muted-foreground">{message ?? t('Try a different search or fewer filters.')}</p>
      <Button asChild variant="outline">
        <Link href={actionHref}>{actionLabel ?? t('Clear filters')}</Link>
      </Button>
    </section>
  )
}
