import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/features/products/components/product-card";
import {
  categoryPageContent,
  categoryPageHref,
  isCategoryPageId,
  topicPageHref,
  topicsWithPages,
} from "@/features/products/lib/category-pages";
import { galleryHref } from "@/features/products/lib/gallery-url";
import { getCatalogProducts } from "@/features/products/services/get-catalog-products";
import { JsonLd, getCategoryJsonLd } from "@/lib/seo/json-ld";
import { sharePageMetadata } from "@/lib/seo/metadata";
import { catalogCategories, topicLabel } from "@/types/product";

export const revalidate = 300;
export const dynamicParams = false;

type CategoryPageProps = {
  params: Promise<{ categoria: string }>;
};

export function generateStaticParams() {
  return catalogCategories.map((category) => ({ categoria: category.id }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { categoria } = await params;
  if (!isCategoryPageId(categoria)) return {};

  const content = categoryPageContent[categoria];
  return sharePageMetadata({
    title: content.metaTitle,
    description: content.metaDescription,
    path: categoryPageHref(categoria),
  });
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { categoria } = await params;
  if (!isCategoryPageId(categoria)) notFound();

  const content = categoryPageContent[categoria];
  const label = catalogCategories.find((item) => item.id === categoria)!.label;
  const catalog = await getCatalogProducts();
  const topicsWithOwnPage = new Set(topicsWithPages(catalog, categoria));
  const products = catalog.filter((product) =>
    product.categories.includes(categoria),
  );
  const topics = [...new Set(products.flatMap((product) => product.topics))].sort(
    (a, b) => a.localeCompare(b, "es"),
  );
  const otherCategories = catalogCategories.filter((item) => item.id !== categoria);

  return (
    <main id="contenido" className="w-full">
      <JsonLd
        data={getCategoryJsonLd(
          {
            name: label,
            description: content.metaDescription,
            path: categoryPageHref(categoria),
          },
          products.map((product) => ({
            title: product.title,
            description: product.shortDescription,
            image: product.featuredImage,
            slug: product.slug,
          })),
        )}
      />
      <div className="flex w-full max-w-7xl mx-auto flex-col">
        <section
          className="px-container-margin py-lg flex flex-col gap-sm"
          style={{ paddingTop: "7rem" }}
        >
          <nav aria-label="Ruta de navegación">
            <ol className="flex flex-wrap items-center gap-2 font-body-md text-body-md text-on-surface-variant">
              <li>
                <Link href="/" className="hover:text-primary">
                  Inicio
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/galeria" className="hover:text-primary">
                  Galería
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">{label}</li>
            </ol>
          </nav>
          <h1 className="font-headline-xl text-headline-xl text-primary">
            {content.heading}
          </h1>
          {content.intro.map((paragraph) => (
            <p
              key={paragraph}
              className="font-body-lg text-body-lg text-on-surface-variant max-w-3xl"
            >
              {paragraph}
            </p>
          ))}
        </section>

        {topics.length > 0 && (
          <section className="px-container-margin pb-md flex flex-wrap gap-2">
            {topics.map((topic) => (
              <Link
                key={topic}
                href={
                  topicsWithOwnPage.has(topic)
                    ? topicPageHref(categoria, topic)
                    : galleryHref({ categoria, topic })
                }
                className="touch-target inline-flex items-center justify-center rounded-full border border-outline-variant bg-surface-container px-4 font-label-caps text-label-caps text-on-surface-variant hover:bg-surface-container-high"
              >
                {topicLabel(topic)}
              </Link>
            ))}
          </section>
        )}

        <section className="px-container-margin pb-xl">
          {products.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
              {products.map((product, index) => (
                <ProductCard
                  key={product.id ?? product.slug}
                  product={product}
                  viewMode="grid"
                  priority={index < 2}
                />
              ))}
            </div>
          ) : (
            <p className="font-body-md text-body-md text-on-surface-variant">
              Por ahora no hay piezas publicadas en esta categoría. Escribinos y
              te armamos una a medida.
            </p>
          )}
        </section>

        <nav
          aria-label="Otras categorías"
          className="px-container-margin pb-xl flex flex-wrap gap-2"
        >
          {otherCategories.map((item) => (
            <Link
              key={item.id}
              href={categoryPageHref(item.id)}
              className="touch-target inline-flex items-center justify-center rounded-full border border-outline-variant px-4 font-label-caps text-label-caps text-on-surface-variant hover:bg-surface-container-high"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/galeria"
            className="touch-target inline-flex items-center justify-center rounded-full border border-outline-variant px-4 font-label-caps text-label-caps text-on-surface-variant hover:bg-surface-container-high"
          >
            Ver toda la galería
          </Link>
        </nav>
      </div>
    </main>
  );
}
