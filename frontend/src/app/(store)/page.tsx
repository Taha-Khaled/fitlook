import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ProductGrid } from "@/components/catalog/product-grid";
import { Button } from "@/components/ui/button";
import { getCategoriesOrEmpty, getProducts } from "@/lib/api/catalog";
import { categoryHref, PAGE_SIZE } from "@/lib/catalog/product-query";
import { getT } from "@/lib/i18n/server";
import { HERO_IMAGE } from "@/lib/site";

export default async function HomePage() {
  const [featured, categories, t] = await Promise.all([
    getProducts({ featured: true, pageSize: PAGE_SIZE }),
    getCategoriesOrEmpty(),
    getT(),
  ]);

  return (
    <div className="flex flex-col gap-12">
      <section className="relative isolate overflow-hidden rounded-xl bg-neutral-900">
        <Image
          src={HERO_IMAGE.src}
          alt={t("Two people relaxing on a sofa in Fit Look hoodies and sweatpants")}
          fill
          priority
          sizes="(min-width: 1280px) 1248px, 100vw"
          className="-z-10 object-cover object-[70%_center]"
        />
        <div className="flex min-h-[22rem] flex-col items-start justify-end px-6 py-8 sm:min-h-[28rem] sm:px-10 sm:py-10 lg:min-h-[32rem]">
          {/* No visible text on the photo; the heading stays for screen readers and search engines. */}
          <h1 className="sr-only">{t("Everyday style, no fuss.")}</h1>
          <Button asChild size="lg" className="bg-white text-neutral-900 hover:bg-white/90">
            <Link href="/products">
              {t("Shop all products")}
              <ArrowRight aria-hidden="true" className="rtl:rotate-180" />
            </Link>
          </Button>
        </div>
      </section>

      {categories.length > 0 && (
        <section
          aria-labelledby="shop-by-category"
          className="flex flex-col gap-4"
        >
          <h2 id="shop-by-category" className="text-xl font-semibold">
            {t("Shop by category")}
          </h2>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {categories.map((category) => (
              <li key={category.slug}>
                <Link
                  href={categoryHref(category.slug)}
                  className="flex items-center justify-between rounded-lg border px-5 py-6 text-lg font-medium transition-colors hover:bg-muted"
                >
                  {category.name}
                  <ArrowRight
                    aria-hidden="true"
                    className="size-5 rtl:rotate-180"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section
        aria-labelledby="featured-products"
        className="flex flex-col gap-4"
      >
        <h2 id="featured-products" className="text-xl font-semibold">
          {t("Featured products")}
        </h2>
        <ProductGrid products={featured.items} t={t} />
      </section>
    </div>
  );
}
