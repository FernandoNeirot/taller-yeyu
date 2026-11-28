import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/features/products/components/product-card";
import {
  categoryPageHref,
  isCategoryPageId,
  topicPageContent,
  topicPageHref,
  topicsWithPages,
} from "@/features/products/lib/category-pages";
import { getCatalogProducts } from "@/features/products/services/get-catalog-products";
import { JsonLd, getCategoryJsonLd } from "@/lib/seo/json-ld";
import { sharePageMetadata } from "@/lib/seo/metadata";
import { catalogCategories, topicLabel } from "@/types/product";

export const revalidate = 300;

type TopicPageProps = {
  params: Promise<{ categoria: string; tema: string }>;
};

/** Devuelve null si la combinación no tiene página (categoría inválida o pocos productos). */
async function loadTopicPage({
  categoria,
  tema,
}: {
  categoria: string;
  tema: string;
}) {
  if (!isCategoryPageId(categoria)) return null;
  const all = await getCatalogProducts();
  const withPages = topicsWithPages(all, categoria);
  if (!withPages.includes(tema)) return null;
  const products = all.filter(
    (product) =>
      product.categories.includes(categoria) && product.topics.includes(tema),
  );
  const siblings = withPages.filter((topic) => topic !== tema);
  return { categoria, tema, products, siblings };
}

export async function generateMetadata({
  params,
}: TopicPageProps): Promise<Metadata> {
  const data = await loadTopicPage(await params);
  if (!data) {
    return {
      title: "Página no encontrada",
      robots: { index: false, follow: false },
    };
  }
  const content = topicPageContent(data.categoria, data.tema);
  return sharePageMetadata({
    title: content.metaTitle,
    description: content.metaDescription,
    path: topicPageHref(data.categoria, data.tema),
  });
}

export default async function TopicPage({ params }: TopicPageProps) {
  const data = await loadTopicPage(await params);
  if (!data) notFound();

  const { categoria, tema, products, siblings } = data;
  const content = topicPageContent(categoria, tema);
  const categoryName = catalogCategories.find(
    (item) => item.id === categoria,
  )!.label;
  const pillClass =
    "touch-target inline-flex items-center justify-center rounded-full border border-outline-variant px-4 font-label-caps text-label-caps text-on-surface-variant hover:bg-surface-container-high";

  return (
    <main id="contenido" className="w-full">
      <JsonLd
        data={getCategoryJsonLd(
          {
            name: content.name,
            description: content.metaDescription,
            path: topicPageHref(categoria, tema),
            parent: { name: categoryName, path: categoryPageHref(categoria) },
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
              <li>
                <Link
                  href={categoryPageHref(categoria)}
                  className="hover:text-primary"
                >
                  {categoryName}
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">{content.name}</li>
            </ol>
          </nav>
          <h1 className="font-headline-xl text-headline-xl text-primary">
            {content.heading}
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-3xl">
            {content.intro}
          </p>
        </section>

        <section className="px-container-margin pb-xl">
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
        </section>

        <nav
          aria-label="Otras temáticas"
          className="px-container-margin pb-xl flex flex-wrap gap-2"
        >
          {siblings.map((topic) => (
            <Link
              key={topic}
              href={topicPageHref(categoria, topic)}
              className={pillClass}
            >
              {topicLabel(topic)}
            </Link>
          ))}
          <Link href={categoryPageHref(categoria)} className={pillClass}>
            Ver todo en {categoryName}
          </Link>
        </nav>
      </div>
    </main>
  );
}
