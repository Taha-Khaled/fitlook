import type { Metadata } from 'next'
import { ShippingFeeRow } from '@/components/admin/shipping/shipping-fee-row'
import { loadAdminPage } from '@/lib/admin/load'
import { getAdminGovernorates } from '@/lib/api/governorates'
import { getT } from '@/lib/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())('Shipping fees') }
}

/** The shipping fee of each governorate; checkout adds the chosen governorate's fee. */
export default async function ShippingPage() {
  const [governorates, t] = await Promise.all([loadAdminPage('/admin/shipping', getAdminGovernorates), getT()])

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">{t('Shipping fees')}</h1>
        <p className="text-sm text-muted-foreground">{t('The fee is added to each order shipped to that governorate. Changes apply to new orders.')}</p>
      </div>
      <div className="overflow-x-auto rounded-lg border px-4">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-muted-foreground">
              <th scope="col" className="py-2 pe-4 text-start font-medium">{t('Governorate')}</th>
              <th scope="col" className="py-2 pe-4 text-start font-medium">{t('Current fee')}</th>
              <th scope="col" className="py-2 text-start font-medium">{t('New fee (EGP)')}</th>
            </tr>
          </thead>
          <tbody>
            {governorates.map((governorate) => (
              <ShippingFeeRow key={governorate.id} governorate={governorate} />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
