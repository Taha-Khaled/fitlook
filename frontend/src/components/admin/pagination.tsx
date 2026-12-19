import { ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import type { Translate } from '@/lib/i18n/translate'

interface AdminPaginationProps {
  page: number
  totalPages: number
  /** The page's address with every other filter kept (list queries build it). */
  hrefFor: (page: number) => string
  /** The page's translator (this stays a server component, so it cannot read the language itself). */
  t: Translate
}

/** Previous / next links for admin lists, rendered on the server. Hidden when there is one page. */
export function AdminPagination({ page, totalPages, hrefFor, t }: Readonly<AdminPaginationProps>) {
  if (totalPages <= 1) return null

  return (
    <nav aria-label={t('Pagination')} className="flex items-center justify-center gap-3">
      {page > 1 && (
        <Button asChild variant="outline">
          <Link href={hrefFor(page - 1)}>
            <ChevronLeft aria-hidden="true" className="rtl:rotate-180" />
            {t('Previous')}
          </Link>
        </Button>
      )}
      <p className="text-sm text-muted-foreground">{t('Page {page} of {total}', { page, total: totalPages })}</p>
      {page < totalPages && (
        <Button asChild variant="outline">
          <Link href={hrefFor(page + 1)}>
            {t('Next')}
            <ChevronRight aria-hidden="true" className="rtl:rotate-180" />
          </Link>
        </Button>
      )}
    </nav>
  )
}
