'use client'

import { type FormEvent, useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Governorate } from '@/lib/api/types'
import { updateShippingFeeAction } from '@/lib/admin/shipping/actions'
import { formatMoney } from '@/lib/format/money'
import { useLocale, useT } from '@/lib/i18n/client'

/** One governorate: its current fee and a field to change it. */
export function ShippingFeeRow({ governorate }: Readonly<{ governorate: Governorate }>) {
  const t = useT()
  const locale = useLocale()
  const [pending, startTransition] = useTransition()
  const [value, setValue] = useState(String(governorate.shippingFee))
  const [message, setMessage] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)
  const name = locale === 'ar' ? governorate.nameAr : governorate.nameEn
  const inputId = `fee-${governorate.id}`

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage(null)
    const shippingFee = value.trim() === '' ? Number.NaN : Number(value)
    startTransition(async () => {
      const result = await updateShippingFeeAction({ governorateId: governorate.id, shippingFee })
      if (result.ok) setMessage({ kind: 'ok', text: t('Saved.') })
      else setMessage({ kind: 'error', text: t(result.fieldErrors?.shippingFee ?? result.message) })
    })
  }

  return (
    <tr className="border-b last:border-b-0">
      <th scope="row" className="py-2 pe-4 text-start font-medium">
        <label htmlFor={inputId}>{name}</label>
      </th>
      <td className="py-2 pe-4 text-muted-foreground tabular-nums">{formatMoney(governorate.shippingFee)}</td>
      <td className="py-2">
        <form onSubmit={save} className="flex flex-wrap items-center gap-2" aria-label={t('Shipping fee for {name}', { name })}>
          <Input
            id={inputId}
            type="number"
            inputMode="decimal"
            min={0}
            max={10000}
            step="0.01"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            className="w-28"
            aria-invalid={message?.kind === 'error' ? true : undefined}
          />
          <Button type="submit" size="sm" loading={pending}>
            {t('Save')}
          </Button>
          {message && (
            <span role={message.kind === 'error' ? 'alert' : 'status'} className={message.kind === 'error' ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'}>
              {message.text}
            </span>
          )}
        </form>
      </td>
    </tr>
  )
}
