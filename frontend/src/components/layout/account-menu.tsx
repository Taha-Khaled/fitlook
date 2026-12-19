'use client'

import { LogOut, UserRound } from 'lucide-react'
import Link from 'next/link'
import { useFormStatus } from 'react-dom'
import { Button } from '@/components/ui/button'
import type { AuthUser } from '@/lib/api/types'
import { logoutAction } from '@/lib/auth/actions'
import { useT } from '@/lib/i18n/client'

/** Only what the header shows; tokens never reach this component (contracts/session.md). */
export type AccountMenuUser = Pick<AuthUser, 'fullName' | 'role'>

/** Shows a spinner while the log-out action runs. */
function LogoutButton() {
  const t = useT()
  const { pending } = useFormStatus()
  return (
    <Button type="submit" variant="ghost" size="sm" loading={pending}>
      {!pending && <LogOut aria-hidden="true" />}
      {t('Log out')}
    </Button>
  )
}

/** Visitor: log in / register. Logged in: the user's name (to their area) and a log-out form. */
export function AccountMenu({ user }: Readonly<{ user: AccountMenuUser | null }>) {
  const t = useT()

  if (!user) {
    return (
      <nav aria-label={t('Account')} className="flex items-center gap-1">
        <Button asChild variant="ghost" size="sm">
          <Link href="/login">{t('Log in')}</Link>
        </Button>
        <Button asChild size="sm">
          <Link href="/register">{t('Register')}</Link>
        </Button>
      </nav>
    )
  }

  const areaHref = user.role === 'Admin' ? '/admin' : '/account'

  return (
    <nav aria-label={t('Account')} className="flex items-center gap-1">
      <Button asChild variant="ghost" size="sm" className="max-w-40">
        <Link href={areaHref}>
          <UserRound aria-hidden="true" />
          <span className="truncate">{user.fullName}</span>
        </Link>
      </Button>
      <form action={logoutAction}>
        <LogoutButton />
      </form>
    </nav>
  )
}
