import { PageSpinner } from '@/components/ui/spinner'
import { getT } from '@/lib/i18n/server'

/** Shown at once while the next page loads (every page renders on the server). */
export default async function Loading() {
  const t = await getT()
  return <PageSpinner label={t('Loading…')} />
}
