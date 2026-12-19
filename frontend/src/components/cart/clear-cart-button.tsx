'use client'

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

interface ClearCartButtonProps {
  onConfirm: () => void
  disabled?: boolean
  /** Shows a spinner on the button while the cart is being cleared. */
  loading?: boolean
}

/** "Clear cart", only after the user confirms (spec FR-014). */
export function ClearCartButton({ onConfirm, disabled = false, loading = false }: Readonly<ClearCartButtonProps>) {
  const t = useT()
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline" disabled={disabled} loading={loading}>
          {t('Clear cart')}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('Clear your cart?')}</AlertDialogTitle>
          <AlertDialogDescription>{t('This removes every item from your cart.')}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t('Keep items')}</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onConfirm}>
            {t('Clear cart')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
