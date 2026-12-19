'use client'

import { Trash2 } from 'lucide-react'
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
import { deleteProductAction } from '@/lib/admin/products/actions'
import { useT } from '@/lib/i18n/client'

interface DeleteProductButtonProps {
  productId: number
  productName: string
}

/** Deletes the product for good after a confirmation; on success the product list opens. */
export function DeleteProductButton({ productId, productName }: Readonly<DeleteProductButtonProps>) {
  const t = useT()
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const remove = () => {
    setError(null)
    startTransition(async () => {
      // On success the action redirects to the product list.
      const result = await deleteProductAction({ productId })
      if (result) setError(result.message)
    })
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="destructive" loading={pending}>
            {!pending && <Trash2 aria-hidden="true" />}
            {t('Delete product')}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('Delete {name}?', { name: productName })}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("This deletes the product, its variants and images for good, and removes it from shoppers' carts. Past orders keep their items. This can't be undone.")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('Keep product')}</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={remove}>
              {t('Delete for good')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Notice kind="alert">{error && t(error)}</Notice>
    </div>
  )
}
