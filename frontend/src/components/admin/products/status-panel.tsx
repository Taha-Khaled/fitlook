'use client'

import { useState, useTransition } from 'react'
import { Notice } from '@/components/admin/notice'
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
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { AdminActionFailure } from '@/lib/admin/action-result'
import { setProductStatusAction } from '@/lib/admin/products/actions'
import { useT } from '@/lib/i18n/client'

interface StatusPanelProps {
  productId: number
  productName: string
  isActive: boolean
}

type Message = { kind: 'status' | 'alert'; text: string; missing?: string }

/** "It has no variants and no images yet." for a `productNotReady` result (FR-014). */
export function missingText(missing: NonNullable<AdminActionFailure['missing']>): string | undefined {
  if (missing.variants && missing.images) return 'It has no variants and no images yet.'
  if (missing.variants) return 'It has no variants yet.'
  if (missing.images) return 'It has no images yet.'
  return undefined
}

/**
 * The product's status with Activate, or Deactivate after a confirmation that says it leaves the
 * store at once (spec FR-014, FR-015). The message stays after the page refreshes with the new status.
 */
export function StatusPanel({ productId, productName, isActive }: Readonly<StatusPanelProps>) {
  const t = useT()
  const [pending, startTransition] = useTransition()
  const [message, setMessage] = useState<Message | null>(null)

  const change = (active: boolean) => {
    setMessage(null)
    startTransition(async () => {
      const result = await setProductStatusAction({ productId, active })
      if (result.ok) {
        setMessage(result.notice ? { kind: 'status', text: result.notice } : null)
        return
      }
      setMessage({ kind: 'alert', text: result.message, missing: result.missing && missingText(result.missing) })
    })
  }

  return (
    <section aria-labelledby="product-status" className="flex flex-col gap-3 rounded-lg border p-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="product-status" className="font-semibold">
          {t('Status')}
        </h2>
        <Badge variant={isActive ? 'default' : 'outline'}>{isActive ? t('Active') : t('Inactive')}</Badge>
      </div>
      <p className="text-sm text-muted-foreground">
        {isActive ? t('Customers can find and buy this product.') : t('This product is hidden from the store.')}
      </p>
      {isActive ? (
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" className="self-start" disabled={pending} loading={pending}>
              {t('Deactivate')}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t('Deactivate {name}?', { name: productName })}</AlertDialogTitle>
              <AlertDialogDescription>
                {t("It disappears from the store at once. Customers can't find or buy it until you activate it again.")}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t('Keep it active')}</AlertDialogCancel>
              <AlertDialogAction onClick={() => change(false)}>{t('Deactivate')}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : (
        <Button className="self-start" disabled={pending} loading={pending} onClick={() => change(true)}>
          {t('Activate')}
        </Button>
      )}
      {message && (
        <Notice kind={message.kind}>
          {t(message.text)}
          {message.missing && ` ${t(message.missing)}`}
        </Notice>
      )}
    </section>
  )
}
