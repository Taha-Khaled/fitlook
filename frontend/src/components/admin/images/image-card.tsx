'use client'

import { Trash2 } from 'lucide-react'
import Image from 'next/image'
import { type FormEvent, useState, useTransition } from 'react'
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
import { Input } from '@/components/ui/input'
import type { AdminActionResult } from '@/lib/admin/action-result'
import { deleteImageAction, updateImageAction } from '@/lib/admin/images/actions'
import { displayOrderSchema, MAX_DISPLAY_ORDER } from '@/lib/admin/images/schema'
import { useT } from '@/lib/i18n/client'
import type { PanelMessage } from '@/components/admin/variants/variants-table'

export interface ImageCardImage {
  id: number
  /** Absolute: the page resolves it with the images base URL. */
  src: string
  alt: string
  displayOrder: number
  isMain: boolean
}

interface ImageCardProps {
  productId: number
  image: ImageCardImage
  /** "Black image 2", for accessible names and messages. */
  label: string
  /** The images panel shows the outcome, so it stays after the page refreshes. */
  onResult: (message: PanelMessage | null) => void
}

type Running = 'order' | 'main' | 'delete'

/** One image with its main badge and display order: Make main, change the order, delete (FR-021). */
export function ImageCard({ productId, image, label, onResult }: Readonly<ImageCardProps>) {
  const t = useT()
  const [order, setOrder] = useState(String(image.displayOrder))
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const [running, setRunning] = useState<Running | null>(null)
  const orderId = `image-order-${image.id}`

  const run = (which: Running, action: () => Promise<AdminActionResult>, success: (notice?: string) => string) => {
    onResult(null)
    setError(null)
    setRunning(which)
    startTransition(async () => {
      const result = await action()
      if (result.ok) {
        onResult({ kind: 'status', text: success(result.notice) })
        return
      }
      if (result.fieldErrors?.displayOrder) setError(result.fieldErrors.displayOrder)
      else onResult({ kind: 'alert', text: t(result.message) })
    })
  }

  const makeMain = () =>
    run('main', () => updateImageAction({ productId, imageId: image.id, isMain: true }), () => t('{label} is now the main image.', { label }))

  const saveOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const parsed = displayOrderSchema.safeParse(order.trim() === '' ? Number.NaN : Number(order))
    if (!parsed.success) {
      setError(parsed.error.issues[0].message)
      return
    }
    run(
      'order',
      () => updateImageAction({ productId, imageId: image.id, displayOrder: parsed.data }),
      () => t('Display order for {label} saved: {order}.', { label, order: parsed.data }),
    )
  }

  const remove = () =>
    run('delete', () => deleteImageAction({ productId, imageId: image.id }), (notice) => (notice ? t(notice) : t('{label} deleted.', { label })))

  const busy = (which: Running) => pending && running === which

  return (
    <li className="flex flex-col gap-2 rounded-lg border p-2" aria-label={label}>
      <div className="relative aspect-square overflow-hidden rounded-md bg-muted">
        <Image src={image.src} alt={image.alt} fill sizes="(min-width: 768px) 200px, 50vw" className="object-cover" />
        {image.isMain && <Badge className="absolute top-2 start-2">{t('Main')}</Badge>}
      </div>
      <form onSubmit={saveOrder} noValidate className="flex items-center gap-2" aria-label={t('Display order for {label}', { label })}>
        <Input
          id={orderId}
          type="number"
          inputMode="numeric"
          min={1}
          max={MAX_DISPLAY_ORDER}
          step={1}
          className="w-20"
          aria-label={t('Display order for {label}', { label })}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${orderId}-error` : undefined}
          value={order}
          onChange={(event) => setOrder(event.target.value)}
        />
        <Button type="submit" variant="outline" size="sm" disabled={pending} loading={busy('order')}>
          {t('Save')}
        </Button>
      </form>
      {error && (
        <p id={`${orderId}-error`} role="alert" className="text-sm text-destructive">
          {t(error)}
        </p>
      )}
      <div className="flex items-center justify-between gap-2">
        {image.isMain ? (
          <span className="text-sm text-muted-foreground">{t('Main image')}</span>
        ) : (
          <Button variant="outline" size="sm" disabled={pending} loading={busy('main')} onClick={makeMain} aria-label={t('Make {label} main', { label })}>
            {t('Make main')}
          </Button>
        )}
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="icon" aria-label={t('Delete {name}', { name: label })} disabled={pending} loading={busy('delete')}>
              {!busy('delete') && <Trash2 aria-hidden="true" />}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t('Delete {name}?', { name: label })}</AlertDialogTitle>
              <AlertDialogDescription>
                {t("This can't be undone. Deleting the last image of an active product takes it out of the store.")}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t('Keep image')}</AlertDialogCancel>
              <AlertDialogAction variant="destructive" onClick={remove}>
                {t('Delete')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </li>
  )
}
