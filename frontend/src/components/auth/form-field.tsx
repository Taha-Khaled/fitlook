'use client'

import type { ComponentProps } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useT } from '@/lib/i18n/client'

interface FormFieldProps extends ComponentProps<typeof Input> {
  id: string
  label: string
  /** English source text (from the schema or a Server Action); translated here. */
  error?: string
}

/** Label, input and its error message, linked for screen readers. */
export function FormField({ id, label, error, ...inputProps }: Readonly<FormFieldProps>) {
  const t = useT()
  const errorId = `${id}-error`
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} aria-invalid={error ? true : undefined} aria-describedby={error ? errorId : undefined} {...inputProps} />
      {error && (
        <p id={errorId} className="text-sm text-destructive">
          {t(error)}
        </p>
      )}
    </div>
  )
}
