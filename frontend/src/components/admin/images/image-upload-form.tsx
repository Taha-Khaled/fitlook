'use client'

import { useRouter } from 'next/navigation'
import { type FormEvent, useRef, useState } from 'react'
import { NativeSelect } from '@/components/admin/native-select'
import type { PanelMessage } from '@/components/admin/variants/variants-table'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { AdminActionResult } from '@/lib/admin/action-result'
import { checkImageFile, IMAGE_ACCEPT } from '@/lib/admin/images/upload'
import { GENERIC_ERROR_MESSAGE } from '@/lib/api/error-messages'
import { navigateTo } from '@/lib/browser/navigate'
import { useT } from '@/lib/i18n/client'

interface ImageUploadFormProps {
  productId: number
  /** The colors the product has variants in: the only colors an image can belong to. */
  colors: { id: number; name: string }[]
  onResult: (message: PanelMessage | null) => void
}

type FieldErrors = Partial<Record<'file' | 'colorId', string>>

/** At most this many images per upload, so one click cannot queue an unbounded batch. */
export const MAX_FILES_PER_UPLOAD = 20

const SESSION_ENDED = 'sessionEnded'

const isJson = (response: Response) => response.headers.get('content-type')?.includes('application/json') ?? false

/**
 * Posts one image to the store's upload route (contracts/upload.md). The route sits under `/admin`,
 * so an ended session gets the proxy's redirect to login and a non-admin its HTML page: any
 * redirected or non-JSON answer, like `sessionEnded`, means "log in again" and is never parsed.
 */
async function postUpload(productId: number, body: FormData): Promise<AdminActionResult | typeof SESSION_ENDED> {
  const response = await fetch(`/admin/products/${productId}/images/upload`, { method: 'POST', body })
  if (response.redirected || !isJson(response)) return SESSION_ENDED
  const result = (await response.json()) as AdminActionResult
  return !result.ok && result.sessionEnded ? SESSION_ENDED : result
}

function fieldId(field: keyof FieldErrors) {
  return field === 'file' ? 'image-file' : 'image-color'
}

function FieldError({ field, errors }: Readonly<{ field: keyof FieldErrors; errors: FieldErrors }>) {
  const t = useT()
  const message = errors[field]
  if (!message) return null
  return (
    <p id={`${fieldId(field)}-error`} className="text-sm text-destructive">
      {t(message)}
    </p>
  )
}

const describedBy = (field: keyof FieldErrors, errors: FieldErrors) => (errors[field] ? `${fieldId(field)}-error` : undefined)

/**
 * One or more images at once, all with the same optional color; "Make main" applies to the first
 * (spec FR-021, AC 4, AC 5). The images are sent one after another, so each gets its own answer.
 */
export function ImageUploadForm({ productId, colors, onResult }: Readonly<ImageUploadFormProps>) {
  const t = useT()
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const sending = useRef(false)
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const [errors, setErrors] = useState<FieldErrors>({})

  const endSession = () => navigateTo(`/auth/session-ended?returnUrl=${encodeURIComponent(`/admin/products/${productId}`)}`)

  /** Sends the files in order; stops at a field error (it applies to every file) or an ended session. */
  const uploadAll = async (files: File[], data: FormData) => {
    const failed: string[] = []
    let uploaded = 0
    for (const [index, file] of files.entries()) {
      setProgress({ done: index, total: files.length })
      const body = new FormData()
      body.set('file', file)
      body.set('colorId', String(data.get('colorId') ?? ''))
      if (index === 0 && data.get('isMain')) body.set('isMain', 'true')
      const result = await postUpload(productId, body)
      if (result === SESSION_ENDED) return endSession()
      if (result.ok) {
        uploaded++
        continue
      }
      if (result.fieldErrors?.colorId) {
        setErrors({ colorId: result.fieldErrors.colorId })
        break
      }
      if (files.length === 1) {
        // One image: the problem shows on the field, or in the panel when it is not about the file.
        if (result.fieldErrors?.file) setErrors({ file: result.fieldErrors.file })
        else onResult({ kind: 'alert', text: t(result.message) })
        return
      }
      failed.push(`${file.name}: ${t(result.fieldErrors?.file ?? result.message)}`)
    }

    if (uploaded > 0) {
      formRef.current?.reset()
      router.refresh()
    }
    if (failed.length === 0 && uploaded > 0) {
      onResult({ kind: 'status', text: uploaded === 1 ? t('Image uploaded.') : t('{count} images uploaded.', { count: uploaded }) })
    } else if (failed.length > 0) {
      const head = t('{uploaded} of {total} images uploaded. Not uploaded:', { uploaded, total: files.length })
      onResult({ kind: 'alert', text: `${head} ${failed.join(' · ')}` })
    }
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (sending.current) return
    onResult(null)
    const data = new FormData(event.currentTarget)
    const files = [...(fileRef.current?.files ?? [])]
    if (files.length > MAX_FILES_PER_UPLOAD) {
      setErrors({ file: t('Choose at most {max} images at a time.', { max: MAX_FILES_PER_UPLOAD }) })
      return
    }
    const fileError = files.length === 0 ? checkImageFile(undefined) : files.map((file) => checkImageFile(file)).find(Boolean)
    if (fileError) {
      setErrors({ file: fileError })
      return
    }
    setErrors({})
    sending.current = true
    setProgress({ done: 0, total: files.length })
    try {
      await uploadAll(files, data)
    } catch {
      onResult({ kind: 'alert', text: t(GENERIC_ERROR_MESSAGE) })
    } finally {
      sending.current = false
      setProgress(null)
    }
  }

  const pending = progress !== null
  const label = () => {
    if (!progress) return t('Upload images')
    if (progress.total === 1) return t('Uploading…')
    return t('Uploading {current} of {total}…', { current: progress.done + 1, total: progress.total })
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate aria-label={t('Upload images')} className="grid items-start gap-3 sm:grid-cols-4">
      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <Label htmlFor="image-file">{t('Image files')}</Label>
        <Input
          ref={fileRef}
          id="image-file"
          name="file"
          type="file"
          multiple
          accept={IMAGE_ACCEPT}
          aria-invalid={errors.file ? true : undefined}
          aria-describedby={describedBy('file', errors)}
        />
        <p className="text-xs text-muted-foreground">{t('You can choose several images; each up to 10 MB.')}</p>
        <FieldError field="file" errors={errors} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="image-color">{t('Color')}</Label>
        <NativeSelect
          id="image-color"
          name="colorId"
          defaultValue=""
          aria-invalid={errors.colorId ? true : undefined}
          aria-describedby={describedBy('colorId', errors)}
        >
          <option value="">{t('No color')}</option>
          {colors.map((color) => (
            <option key={color.id} value={color.id}>
              {color.name}
            </option>
          ))}
        </NativeSelect>
        <FieldError field="colorId" errors={errors} />
      </div>
      <div className="flex flex-col gap-3 sm:mt-6">
        <div className="flex items-center gap-2">
          <input id="image-main" name="isMain" type="checkbox" value="true" className="size-4 accent-primary" />
          <Label htmlFor="image-main">{t('Make the first one main')}</Label>
        </div>
        <Button type="submit" loading={pending}>
          {label()}
        </Button>
      </div>
    </form>
  )
}
