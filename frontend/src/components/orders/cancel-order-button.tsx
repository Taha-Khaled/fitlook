'use client'

import { useState, useTransition } from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n/client'
import { cancelOrderAction } from '@/lib/orders/actions'

interface CancelOrderButtonProps {
  orderId: number
  orderNumber: string
  /** From the API: true only while the order is Pending (spec FR-031). */
  canCancel: boolean
}

/**
 * Cancel, after the customer confirms. Rendered for every order so that its message survives the
 * page refresh that follows: when the status changed meanwhile, the refreshed page has no cancel
 * button but still says why.
 */
export function CancelOrderButton({ orderId, orderNumber, canCancel }: Readonly<CancelOrderButtonProps>) {
  const t = useT()
  const [pending, startTransition] = useTransition()
  const [message, setMessage] = useState<string | null>(null)

  const cancel = () => {
    setMessage(null)
    startTransition(async () => {
      const result = await cancelOrderAction({ orderId })
      if (!result.ok) setMessage(result.message)
    })
  }

  return (
    <div className="flex flex-col items-start gap-2">
      {canCancel && (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" disabled={pending} loading={pending}>
              {pending ? t('Cancelling…') : t('Cancel order')}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t('Cancel order {orderNumber}?', { orderNumber })}</AlertDialogTitle>
              <AlertDialogDescription>{t("This can't be undone.")}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t('Keep order')}</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={cancel}>
                {t('Cancel order')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
      {message && (
        <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {t(message)}
        </p>
      )}
    </div>
  )
}
