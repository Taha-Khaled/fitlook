'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/i18n/client'

/** An empty cart, with a way back to the products (spec FR-017). */
export function EmptyCart() {
  const t = useT()
  return (
    <div className="flex flex-col items-start gap-4 rounded-lg border p-6">
      <p>{t("There's nothing in your cart yet.")}</p>
      <Button asChild>
        <Link href="/products">{t('Keep shopping')}</Link>
      </Button>
    </div>
  )
}
