import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { ProductDetail } from "@/features/products/components/product-detail";
import {
  productHref,
  productShareImage,
} from "@/features/products/lib/product-url";
import { lookupCatalogProduct } from "@/features/products/services/get-catalog-products";
import { JsonLd, getProductJsonLd } from "@/lib/seo/json-ld";
import { sharePageMetadata } from "@/lib/seo/metadata";
import { categoryLabel } from "@/types/product";

export const revalidate = 300;

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const lookup = await lookupCatalogProduct(slug);

  if (lookup.status === "moved") {
    // La página redirige: el metadata no se usa, pero no debe ser noindex.
    return { title: "Taller Yeyu" };
  }

  if (lookup.status === "missing") {
    return {
      title: "Producto no encontrado",
      robots: { index: false, follow: false },
    };
  }

  const { product } = lookup;

  const base = sharePageMetadata({
    title: product.title,
    description: product.shortDescription || product.fullDescription,
    path: productHref(product.slug),
    images: [productShareImage(product)],
    keywords: [
      product.title,
      ...product.categories.map(categoryLabel),
      ...product.topics,
    ],
  });

  const prices = [
    product.price,
    ...(product.variants ?? []).map((variant) => variant.price),
    ...(product.packOptions ?? []).map((pack) => pack.price),
    ...(product.quantityPrices ?? []).map((option) => option.price),
  ].filter((price): price is number => typeof price === "number" && price > 0);

  return {
    ...base,
    // Moneda explícita para los buscadores (el precio visible solo lleva "$").
    other: prices.length
      ? {
          "product:price:amount": String(Math.min(...prices)),
          "product:price:currency": "ARS",
        }
      : undefined,
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const lookup = await lookupCatalogProduct(slug);

  if (lookup.status === "moved") {
    permanentRedirect(productHref(lookup.slug));
  }
  if (lookup.status === "missing") {
    notFound();
  }

  const { product } = lookup;

  return (
    <main id="contenido" className="w-full">
      <JsonLd data={getProductJsonLd(product)} />
      <ProductDetail product={product} />
    </main>
  );
}
