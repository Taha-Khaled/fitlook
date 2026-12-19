import type { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { getT } from '@/lib/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())('Not allowed') }
}

/** Shown (status 403) when a logged-in user opens a page their role cannot use, e.g. a customer on /admin. */
export default async function NotAllowedPage() {
  const t = await getT()
  return (
    <section className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-16 text-center">
      <h1 className="text-2xl font-semibold">{t('Not allowed')}</h1>
      <p className="text-muted-foreground">{t("You don't have access to this page.")}</p>
      <Button asChild>
        <Link href="/">{t('Go to the home page')}</Link>
      </Button>
    </section>
  )
}
