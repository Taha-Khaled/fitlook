import type { Metadata } from 'next'
import { Notice } from '@/components/admin/notice'
import { OrderFilters } from '@/components/admin/orders/order-filters'
import { OrderTable } from '@/components/admin/orders/order-table'
import { AdminPagination } from '@/components/admin/pagination'
import { loadAdminPage } from '@/lib/admin/load'
import { adminOrdersHref, parseAdminOrderQuery } from '@/lib/admin/orders/list-query'
import { getAdminOrders } from '@/lib/api/admin/orders'
import { getT } from '@/lib/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())('Orders') }
}

interface OrdersPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

/**
 * Every order, newest first, with status, search and Cairo date filters kept in the address
 * (spec US5). The admin layout already allows admins only.
 */
export default async function AdminOrdersPage({ searchParams }: Readonly<OrdersPageProps>) {
  const { query, api, rangeMessage } = parseAdminOrderQuery(await searchParams)
  const [result, t] = await Promise.all([loadAdminPage(adminOrdersHref(query), () => getAdminOrders(api)), getT()])

  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">{t('Orders')}</h1>
      <OrderFilters query={query} />
      <Notice kind="alert">{rangeMessage && `${t(rangeMessage)} ${t('The dates were ignored.')}`}</Notice>
      <p className="text-sm text-muted-foreground" role="status">
        {result.totalCount === 1 ? t('1 order') : t('{count} orders', { count: result.totalCount })}
      </p>
      {result.items.length === 0 ? <p>{t('No orders match these filters.')}</p> : <OrderTable orders={result.items} />}
      <AdminPagination t={t} page={result.page} totalPages={result.totalPages} hrefFor={(page) => adminOrdersHref({ ...query, page })} />
    </section>
  )
}
