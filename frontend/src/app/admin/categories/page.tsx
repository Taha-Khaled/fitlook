import type { Metadata } from 'next'
import { CategoryForm } from '@/components/admin/categories/category-form'
import { CategoryTree } from '@/components/admin/categories/category-tree'
import { loadAdminPage } from '@/lib/admin/load'
import { getLookups } from '@/lib/api/admin/lookups'
import { getT } from '@/lib/i18n/server'

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())('Categories') }
}

/** The category tree with create, rename and delete (spec US4). */
export default async function CategoriesPage() {
  const [{ categories }, t] = await Promise.all([loadAdminPage('/admin/categories', getLookups), getT()])

  return (
    <section className="flex flex-col gap-8">
      <h1 className="text-2xl font-semibold">{t('Categories')}</h1>
      <CategoryTree categories={categories} />
      <section aria-labelledby="new-category" className="flex flex-col gap-4">
        <h2 id="new-category" className="text-lg font-semibold">
          {t('New category')}
        </h2>
        <CategoryForm categories={categories} />
      </section>
    </section>
  )
}
