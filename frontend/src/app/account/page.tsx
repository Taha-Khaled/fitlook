import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { me } from '@/lib/api/auth'
import { isApiError } from '@/lib/api/errors'
import type { AuthUser } from '@/lib/api/types'
import { getSession } from '@/lib/auth/session'
import { getT } from '@/lib/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())('My account') }
}

const RETURN_HERE = encodeURIComponent('/account')

/**
 * The current user from the API. A 401 means the session is no longer valid: the session-ended
 * handler clears the cookies first, so the login page cannot bounce the user back here.
 */
async function loadUser(): Promise<AuthUser> {
  try {
    return await me()
  } catch (error) {
    if (isApiError(error) && error.status === 401) redirect(`/auth/session-ended?returnUrl=${RETURN_HERE}`)
    throw error
  }
}

export default async function AccountPage() {
  if (!(await getSession())) redirect(`/login?returnUrl=${RETURN_HERE}`)
  const [user, t] = await Promise.all([loadUser(), getT()])

  return (
    <section className="mx-auto flex w-full max-w-lg flex-col gap-6 py-6">
      <h1 className="text-2xl font-semibold">{t('My account')}</h1>
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 rounded-lg border p-5">
        <dt className="text-muted-foreground">{t('Name')}</dt>
        <dd className="font-medium">{user.fullName}</dd>
        <dt className="text-muted-foreground">{t('Email')}</dt>
        <dd className="font-medium break-all">{user.email}</dd>
      </dl>
      <Button asChild variant="outline" className="self-start">
        <Link href="/account/orders">{t('My orders')}</Link>
      </Button>
    </section>
  )
}
