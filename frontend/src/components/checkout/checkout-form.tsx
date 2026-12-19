'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { type FormEvent, useRef, useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { NativeSelect } from '@/components/admin/native-select'
import { applyActionFailure, FormError } from '@/components/auth/action-failure'
import { FormField } from '@/components/auth/form-field'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import type { Governorate } from '@/lib/api/types'
import { clearGuestCart } from '@/lib/cart/guest-cart-store'
import type { GuestLine } from '@/lib/cart/guest-lines'
import { useLocale, useT } from '@/lib/i18n/client'
import { type ChangedItem, placeOrderAction } from '@/lib/orders/actions'
import { placeGuestOrderAction } from '@/lib/orders/guest-actions'
import { CHECKOUT_FIELDS, type CheckoutInput, checkoutSchema } from '@/lib/validation/checkout-schema'
import { ChangedItems } from './changed-items'

/** Where a guest goes after ordering: the summary is in a cookie set by the action. */
export const ORDER_PLACED_PATH = '/order-placed'

interface CheckoutFormProps {
  defaultName: string
  /** The governorates to ship to; the chosen one sets the shipping fee. */
  governorates: readonly Governorate[]
  /** Called with the chosen governorate (or null), so the summary can show its shipping fee. */
  onGovernorateChange?: (governorate: Governorate | null) => void
  /** Set for a visitor (guest checkout): the browser cart's lines to order. */
  guestLines?: readonly GuestLine[]
}

/**
 * Shipping details, checked in the browser with the API's rules, then sent to the place-order
 * Server Action. Only the name is prefilled (the shipping phone may differ from the account's).
 * Whatever was typed stays on every failure (spec FR-027). A visitor orders without an account:
 * on success the browser cart is emptied and the confirmation shown.
 */
export function CheckoutForm({ defaultName, governorates, onGovernorateChange, guestLines }: Readonly<CheckoutFormProps>) {
  const t = useT()
  const locale = useLocale()
  const router = useRouter()
  const [formError, setFormError] = useState<string | null>(null)
  const [changedItems, setChangedItems] = useState<ChangedItem[] | null>(null)
  const [pending, startTransition] = useTransition()
  // Set synchronously, so a second click before React re-renders sends nothing (research R9).
  const submitting = useRef(false)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { shippingName: defaultName, shippingPhone: '', governorateId: '', addressLine: '', notes: '' },
  })

  const placeOrder = (values: CheckoutInput) => {
    if (submitting.current) return
    submitting.current = true
    setFormError(null)
    setChangedItems(null)
    startTransition(async () => {
      try {
        // A customer's success redirects to the confirmation and returns nothing here.
        const result = guestLines
          ? await placeGuestOrderAction({ shipping: values, lines: guestLines })
          : await placeOrderAction(values)
        if (!result) return
        if (result.ok) {
          clearGuestCart()
          router.replace(ORDER_PLACED_PATH)
          return
        }
        if ('changedItems' in result) setChangedItems(result.changedItems)
        else setFormError(applyActionFailure(result, CHECKOUT_FIELDS, setError))
      } finally {
        submitting.current = false
      }
    })
  }

  // handleSubmit is called in the event, so the ref is only ever read when the form is submitted.
  const onSubmit = (event: FormEvent<HTMLFormElement>) => handleSubmit(placeOrder)(event)

  const governorateField = register('governorateId', {
    onChange: (event: { target: { value: string } }) =>
      onGovernorateChange?.(governorates.find((governorate) => String(governorate.id) === event.target.value) ?? null),
  })
  const governorateError = errors.governorateId?.message

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4" aria-label={t('Shipping details')}>
      {changedItems && <ChangedItems items={changedItems} />}
      <FormError message={formError} />
      <FormField
        id="checkout-name"
        label={t('Full name')}
        autoComplete="name"
        error={errors.shippingName?.message}
        {...register('shippingName')}
      />
      <FormField
        id="checkout-phone"
        label={t('Phone')}
        type="tel"
        autoComplete="tel"
        error={errors.shippingPhone?.message}
        {...register('shippingPhone')}
      />
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="checkout-governorate">{t('Governorate')}</Label>
        <NativeSelect
          id="checkout-governorate"
          autoComplete="address-level1"
          aria-invalid={governorateError ? true : undefined}
          aria-describedby={governorateError ? 'checkout-governorate-error' : undefined}
          {...governorateField}
        >
          <option value="">{t('Choose your governorate')}</option>
          {governorates.map((governorate) => (
            <option key={governorate.id} value={governorate.id}>
              {locale === 'ar' ? governorate.nameAr : governorate.nameEn}
            </option>
          ))}
        </NativeSelect>
        {governorateError && (
          <p id="checkout-governorate-error" className="text-sm text-destructive">
            {t(governorateError)}
          </p>
        )}
      </div>
      <FormField
        id="checkout-address"
        label={t('Address')}
        autoComplete="street-address"
        error={errors.addressLine?.message}
        {...register('addressLine')}
      />
      <FormField id="checkout-notes" label={t('Notes (optional)')} error={errors.notes?.message} {...register('notes')} />
      <p className="text-sm text-muted-foreground">{t('Payment: cash on delivery. You pay when your order arrives.')}</p>
      <Button type="submit" size="lg" className="h-11" loading={pending}>
        {pending ? t('Placing your order…') : t('Place order')}
      </Button>
    </form>
  )
}
