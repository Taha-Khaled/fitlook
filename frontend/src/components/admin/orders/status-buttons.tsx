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
import { Button } from '@/components/ui/button'
import { changeOrderStatusAction } from '@/lib/admin/orders/actions'
import { orderStatusActions } from '@/lib/admin/orders/status-actions'
import type { OrderStatus } from '@/lib/api/types'
import { useT } from '@/lib/i18n/client'

interface StatusButtonsProps {
  orderId: number
  orderNumber: string
  allowedNextStatuses: OrderStatus[]
}

type Message = { kind: 'status' | 'alert'; text: string }

interface ConfirmButtonProps {
  label: string
  confirmation: string
  disabled: boolean
  loading: boolean
  onConfirm: () => void
}

function ConfirmButton({ label, confirmation, disabled, loading, onConfirm }: Readonly<ConfirmButtonProps>) {
  const t = useT()
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" disabled={disabled} loading={loading}>
          {label}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('Cancel this order?')}</AlertDialogTitle>
          <AlertDialogDescription>{confirmation}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t('Keep order')}</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onConfirm}>
            {t('Cancel order')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/**
 * One button per status the API allows next (spec US5, research R9); none for Delivered or
 * Cancelled orders. The action revalidates the page, so the new status and its buttons appear; the
 * message stays after that refresh.
 */
export function StatusButtons({ orderId, orderNumber, allowedNextStatuses }: Readonly<StatusButtonsProps>) {
  const t = useT()
  const [pending, startTransition] = useTransition()
  const [target, setTarget] = useState<OrderStatus | null>(null)
  const [message, setMessage] = useState<Message | null>(null)
  const actions = orderStatusActions(orderNumber, allowedNextStatuses)

  const change = (status: OrderStatus) => {
    setMessage(null)
    setTarget(status)
    startTransition(async () => {
      const result = await changeOrderStatusAction({ orderId, status })
      if (result.ok) {
        setMessage(result.notice ? { kind: 'status', text: t(result.notice) } : null)
        return
      }
      setMessage({ kind: 'alert', text: t(result.message) })
    })
  }

  return (
    <section aria-labelledby="order-actions" className="flex flex-col gap-3">
      <h2 id="order-actions" className="text-lg font-semibold">
        {t('Actions')}
      </h2>
      {message && <Notice kind={message.kind}>{message.text}</Notice>}
      {actions.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('No further status changes are possible.')}</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {actions.map((action) =>
            action.confirmation ? (
              <ConfirmButton
                key={action.status}
                label={t(action.label)}
                confirmation={t('Cancel order {number}? The items go back to stock.', { number: orderNumber })}
                disabled={pending}
                loading={pending && target === action.status}
                onConfirm={() => change(action.status)}
              />
            ) : (
              <Button key={action.status} disabled={pending} loading={pending && target === action.status} onClick={() => change(action.status)}>
                {t(action.label)}
              </Button>
            ),
          )}
        </div>
      )}
    </section>
  )
}
