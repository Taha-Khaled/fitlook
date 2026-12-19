import Image from 'next/image'
import Link from 'next/link'
import { StackedCell, StackedRow, StackedTable } from '@/components/admin/stacked-table'
import { Badge } from '@/components/ui/badge'
import type { AdminProductListItem } from '@/lib/api/admin/types'
import { getConfig } from '@/lib/config'
import { formatMoney } from '@/lib/format/money'
import { type Translate, translatorFor } from '@/lib/i18n/translate'
import { imageAlt, imageSrc, isPlaceholder } from '@/lib/images'

const COLUMNS = ['Image', 'Name', 'Category', 'Price', 'Status', 'Variants', 'Stock'] as const

interface ProductRowProps {
  product: AdminProductListItem
  imagesBaseUrl: string
  t: Translate
}

function ProductRow({ product, imagesBaseUrl, t }: Readonly<ProductRowProps>) {
  const src = imageSrc(product.mainImageUrl, imagesBaseUrl)
  return (
    <StackedRow>
      <StackedCell label={t('Image')}>
        <div className="relative size-12 shrink-0 overflow-hidden rounded-md bg-muted">
          <Image src={src} alt={imageAlt(product.name)} fill sizes="48px" unoptimized={isPlaceholder(src)} className="object-cover" />
        </div>
      </StackedCell>
      <StackedCell label={t('Name')}>
        <Link href={`/admin/products/${product.id}`} className="font-medium hover:underline">
          {product.name}
        </Link>
      </StackedCell>
      <StackedCell label={t('Category')}>{product.category.name}</StackedCell>
      <StackedCell label={t('Price')}>
        <span className="tabular-nums">{formatMoney(product.price)}</span>
        {product.compareAtPrice !== null && (
          <del className="ms-2 text-xs text-muted-foreground tabular-nums">
            <span className="sr-only">{t('Price before discount:')} </span>
            {formatMoney(product.compareAtPrice)}
          </del>
        )}
      </StackedCell>
      <StackedCell label={t('Status')}>
        <span className="flex flex-wrap gap-1">
          <Badge variant={product.isActive ? 'default' : 'outline'}>{product.isActive ? t('Active') : t('Inactive')}</Badge>
          {product.isFeatured && <Badge variant="secondary">{t('Featured')}</Badge>}
        </span>
      </StackedCell>
      <StackedCell label={t('Variants')}>
        <span className="tabular-nums">{product.variantCount}</span>
      </StackedCell>
      <StackedCell label={t('Stock')}>
        <span className="flex flex-wrap items-center gap-1">
          <span className="tabular-nums">{product.totalStock}</span>
          {product.hasLowStock && <Badge variant="destructive">{t('Low stock')}</Badge>}
        </span>
      </StackedCell>
    </StackedRow>
  )
}

/** The admin product list: inactive products included (spec FR-011). */
export function ProductTable({ products, t = translatorFor('en') }: Readonly<{ products: AdminProductListItem[]; t?: Translate }>) {
  const { imagesBaseUrl } = getConfig()
  return (
    <StackedTable label={t('Products')} columns={COLUMNS.map((column) => t(column))} hiddenHeaders={[t('Image')]}>
      {products.map((product) => (
        <ProductRow key={product.id} product={product} imagesBaseUrl={imagesBaseUrl} t={t} />
      ))}
    </StackedTable>
  )
}
