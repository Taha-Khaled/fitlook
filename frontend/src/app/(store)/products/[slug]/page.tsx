import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { TrackMetaEvent } from '@/components/analytics/track-meta-event'
import { Price } from '@/components/catalog/price'
import type { CartMode } from '@/components/product/add-to-cart'
import { ProductView } from '@/components/product/product-view'
import { META_CURRENCY } from '@/lib/analytics/meta-pixel'
import { getProduct } from '@/lib/api/catalog'
import type { ProductDetails } from '@/lib/api/types'
import { getSession } from '@/lib/auth/session'
import { categoryHref } from '@/lib/catalog/product-query'
import { getConfig } from '@/lib/config'
import { getT } from '@/lib/i18n/server'
import { withAbsoluteImageUrls } from '@/lib/images'
import { imageSrc } from '@/lib/images'
import { metaDescription, productShareMetadata } from '@/lib/seo'

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

/** One API call per request, shared by the metadata and the page. */
const loadProduct = cache(async (slug: string): Promise<ProductDetails> => {
  const product = await getProduct(slug)
  if (!product) notFound()
  return product
})

export async function generateMetadata({ params }: Readonly<ProductPageProps>): Promise<Metadata> {
  const product = await loadProduct((await params).slug)
  const mainImage = mainImageUrl(product)
  return {
    title: product.name,
    description: metaDescription(product.description),
    ...productShareMetadata({
      ...product,
      imageUrl: mainImage ? imageSrc(mainImage, getConfig().imagesBaseUrl) : null,
    }),
  }
}

/** The first color's main image (else its first image), as the API gives it. */
function mainImageUrl(product: ProductDetails): string | null {
  const images = product.colors[0]?.images ?? []
  return (images.find((image) => image.isMain) ?? images[0])?.url ?? null
}

/** Visitors add to the guest cart, customers to the server cart; admins have no cart (006 FR-003). */
async function cartMode(): Promise<CartMode> {
  const session = await getSession()
  if (!session) return 'guest'
  return session.user.role === 'Customer' ? 'customer' : 'none'
}

export default async function ProductPage({ params }: Readonly<ProductPageProps>) {
  const [product, mode, t] = await Promise.all([params.then(({ slug }) => loadProduct(slug)), cartMode(), getT()])
  const { category } = product

  return (
    <ProductView product={withAbsoluteImageUrls(product, getConfig().imagesBaseUrl)} cartMode={mode}>
      <div className="flex flex-col gap-3">
        <nav aria-label={t('Breadcrumb')} className="text-sm text-muted-foreground">
          <span>{category.parentName}</span>
          <span aria-hidden="true"> / </span>
          <Link href={categoryHref(category.slug)} className="hover:text-foreground hover:underline">
            {category.name}
          </Link>
        </nav>
        <h1 className="text-2xl font-semibold sm:text-3xl">{product.name}</h1>
        <Price price={product.price} compareAtPrice={product.compareAtPrice} className="text-xl" t={t} />
        <p className="whitespace-pre-line text-muted-foreground">{product.description}</p>
        <TrackMetaEvent
          event="ViewContent"
          params={{
            content_ids: [product.slug],
            content_type: 'product',
            content_name: product.name,
            value: product.price,
            currency: META_CURRENCY,
          }}
        />
      </div>
    </ProductView>
  )
}
