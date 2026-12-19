'use client'

import { Trash2 } from 'lucide-react'
import { useTransition } from 'react'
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
import { deleteVariantAction } from '@/lib/admin/variants/actions'
import { useT } from '@/lib/i18n/client'
import type { PanelMessage } from './variants-table'

interface DeleteVariantButtonProps {
  productId: number
  variantId: number
  /** "Black / M (MTS-001-BLK-M)". */
  variantLabel: string
  /** The panel shows the outcome, so it stays after the row is gone. */
  onResult: (message: PanelMessage | null) => void
}

/** Deletes a variant after a confirmation (spec FR-020): an ordered one can't be deleted. */
export function DeleteVariantButton({ productId, variantId, variantLabel, onResult }: Readonly<DeleteVariantButtonProps>) {
  const t = useT()
  const [pending, startTransition] = useTransition()

  const remove = () => {
    onResult(null)
    startTransition(async () => {
      const result = await deleteVariantAction({ productId, variantId })
      if (!result.ok) onResult({ kind: 'alert', text: t(result.message) })
      else onResult({ kind: 'status', text: result.notice ? t(result.notice) : t('{variant} deleted.', { variant: variantLabel }) })
    })
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t('Delete {variant}', { variant: variantLabel })} disabled={pending} loading={pending}>
          {!pending && <Trash2 aria-hidden="true" />}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('Delete {variant}?', { variant: variantLabel })}</AlertDialogTitle>
          <AlertDialogDescription>{t("This can't be undone. A variant that has been ordered can't be deleted.")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t('Keep variant')}</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={remove}>
            {t('Delete')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
