import type { Metadata } from 'next'
import Link from 'next/link'
import { AdminPagination } from '@/components/admin/pagination'
import { ProductFilters } from '@/components/admin/products/product-filters'
import { ProductTable } from '@/components/admin/products/product-table'
import { Notice } from '@/components/admin/notice'
import { Button } from '@/components/ui/button'
import { loadAdminPage } from '@/lib/admin/load'
import { adminProductsHref, parseAdminProductQuery } from '@/lib/admin/products/list-query'
import { getLookups } from '@/lib/api/admin/lookups'
import { getAdminProducts } from '@/lib/api/admin/products'
import { getT } from '@/lib/i18n/server'
import { firstParam } from '@/lib/search-params'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())('Products') }
}

interface ProductsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

/**
 * Every product, inactive ones included, with search, filters, sort and paging kept in the address
 * (spec US2, FR-011). The admin layout already allows admins only.
 */
export default async function AdminProductsPage({ searchParams }: Readonly<ProductsPageProps>) {
  const params = await searchParams
  const query = parseAdminProductQuery(params)
  const t = await getT()
  const deleted = firstParam(params.notice) === 'deleted'
  const [result, lookups] = await loadAdminPage(adminProductsHref(query), () =>
    Promise.all([getAdminProducts(query), getLookups()]),
  )

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{t('Products')}</h1>
        <Button asChild>
          <Link href="/admin/products/new">{t('New product')}</Link>
        </Button>
      </div>
      {deleted && <Notice kind="status">{t('The product was deleted.')}</Notice>}
      <ProductFilters query={query} categories={lookups.categories} />
      <p className="text-sm text-muted-foreground" role="status">
        {result.totalCount === 1 ? t('1 product') : t('{count} products', { count: result.totalCount })}
      </p>
      {result.items.length === 0 ? (
        <p>{t('No products match these filters.')}</p>
      ) : (
        <ProductTable products={result.items} t={t} />
      )}
      <AdminPagination
        t={t}
        page={result.page}
        totalPages={result.totalPages}
        hrefFor={(page) => adminProductsHref({ ...query, page })}
      />
    </section>
  )
}
