import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ProductGrid } from "@/components/catalog/product-grid";
import { Button } from "@/components/ui/button";
import { getCategoriesOrEmpty, getProducts } from "@/lib/api/catalog";
import { categoryHref, PAGE_SIZE } from "@/lib/catalog/product-query";
import { getT } from "@/lib/i18n/server";
import { STORE_LOGO } from "@/lib/site";

export default async function HomePage() {
  const [featured, categories, t] = await Promise.all([
    getProducts({ featured: true, pageSize: PAGE_SIZE }),
    getCategoriesOrEmpty(),
    getT(),
  ]);

  return (
    <div className="flex flex-col gap-12">
      <section className="flex flex-col-reverse items-start gap-6 rounded-xl bg-muted px-6 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-10 sm:py-14">
        <div className="flex flex-col items-start gap-4">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {t("Everyday style, no fuss.")}
          </h1>
          <p className="max-w-prose text-muted-foreground">
            {t(
              "Pick the piece, size and color, and order directly in a few simple steps.",
            )}
          </p>
          <Button asChild size="lg">
            <Link href="/products">
              {t("Shop all products")}
              <ArrowRight aria-hidden="true" className="rtl:rotate-180" />
            </Link>
          </Button>
        </div>
        {/* The store's name is already the header logo's text; this one is decoration. */}
        <Image
          src={STORE_LOGO.src}
          alt=""
          width={STORE_LOGO.width}
          height={STORE_LOGO.height}
          priority
          className="h-20 w-auto shrink-0 sm:h-32"
        />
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
