import {
  catalogCategories,
  topicLabel,
  type CatalogCategoryId,
  type Product,
} from "@/types/product";

export type CategoryPageContent = {
  /** `h1` visible de la página. */
  heading: string;
  /** Título para metadata (sin el nombre del sitio, lo agrega el template). */
  metaTitle: string;
  metaDescription: string;
  /** Párrafos introductorios, texto propio de cada categoría. */
  intro: string[];
};

/**
 * Texto de cada página de categoría indexable. Es contenido propio (no se repite
 * entre categorías) para que Google no las trate como duplicadas de /galeria.
 * Revisar el tono con el taller antes de publicar.
 */
export const categoryPageContent: Record<CatalogCategoryId, CategoryPageContent> = {
  "souvenirs-y-eventos": {
    heading: "Souvenirs personalizados para eventos",
    metaTitle: "Souvenirs personalizados en madera para eventos",
    metaDescription:
      "Souvenirs personalizados en madera cortada con láser para cumpleaños, comuniones, bodas y fiestas. Hechos a medida en Taller Yeyu, con envíos a todo el país.",
    intro: [
      "Souvenirs, toppers y centros de mesa en madera, cortados con láser y personalizados con el nombre, la fecha o la temática de tu celebración. Cada pieza se produce en nuestro taller familiar, por eso podemos adaptar diseño, colores y cantidades a tu evento.",
      "Trabajamos cumpleaños, comuniones, bautismos, bodas y fiestas de todo tipo. Elegí un modelo, consultanos por packs y por precios según la cantidad, y coordinamos los plazos de entrega.",
    ],
  },
  "juegos-didacticos": {
    heading: "Juegos didácticos de madera",
    metaTitle: "Juegos didácticos de madera para chicos",
    metaDescription:
      "Juegos didácticos de madera cortados con láser: piezas para armar, aprender y jugar. Diseño propio de Taller Yeyu, con terminación artesanal.",
    intro: [
      "Juegos y rompecabezas de madera pensados para aprender jugando. Las piezas se cortan con láser para que encajen con precisión y se terminan a mano, con materiales resistentes y pensados para el uso de los chicos.",
      "Son una opción ideal para regalar, para la sala o para jugar en casa. Si querés una versión personalizada o en otra medida, escribinos.",
    ],
  },
  "iluminacion-y-deco": {
    heading: "Iluminación y decoración en madera",
    metaTitle: "Veladores y decoración en madera",
    metaDescription:
      "Veladores, lámparas y objetos de decoración en madera cortada con láser. Luz cálida y diseño artesanal de Taller Yeyu, personalizables.",
    intro: [
      "Veladores, lámparas y piezas decorativas de madera calada con láser que proyectan luz y sombras cálidas. Algunos modelos funcionan a pila y otros a 220V; en cada ficha indicamos medidas y tipo de alimentación.",
      "Podemos personalizarlos con nombres, figuras o motivos a pedido, para decorar una habitación o regalar algo único.",
    ],
  },
  "cuadros-y-organizadores": {
    heading: "Cuadros y organizadores de madera",
    metaTitle: "Cuadros y organizadores de madera",
    metaDescription:
      "Cuadros decorativos y organizadores de madera cortados con láser para el hogar y la oficina. Diseño artesanal de Taller Yeyu, a medida.",
    intro: [
      "Cuadros calados y organizadores de madera para ordenar y decorar escritorios, estantes y paredes. Combinan el detalle del corte láser con una terminación artesanal.",
      "Si necesitás una medida o un diseño en particular, o querés sumar un nombre o logo, lo armamos a pedido.",
    ],
  },
  "infantil-y-bebes": {
    heading: "Regalos infantiles y para bebés en madera",
    metaTitle: "Regalos infantiles y para bebés en madera",
    metaDescription:
      "Regalos y decoración en madera para chicos y bebés: nacimientos, cumpleaños y cuartos infantiles. Personalizados por Taller Yeyu.",
    intro: [
      "Piezas de madera para el cuarto de los chicos, nacimientos y primeros cumpleaños: letras con nombre, figuras decorativas y regalos personalizados. Usamos madera cortada con láser y terminaciones cuidadas.",
      "Contanos para quién es y cuál es la ocasión, y te ayudamos a elegir o a diseñar una pieza a medida.",
    ],
  },
};

export function isCategoryPageId(value: string): value is CatalogCategoryId {
  return catalogCategories.some((category) => category.id === value);
}

export function categoryPageHref(category: CatalogCategoryId) {
  return `/galeria/${category}`;
}

/** Mínimo de productos para que una temática tenga página propia (evita páginas finas). */
export const MIN_TOPIC_PAGE_PRODUCTS = 2;

export function topicPageHref(category: CatalogCategoryId, topic: string) {
  return `/galeria/${category}/${topic}`;
}

/** Temáticas de una categoría con suficientes productos para tener página. */
export function topicsWithPages(products: Product[], category: CatalogCategoryId) {
  const counts = new Map<string, number>();
  for (const product of products) {
    if (!product.categories.includes(category)) continue;
    for (const topic of new Set(product.topics)) {
      counts.set(topic, (counts.get(topic) ?? 0) + 1);
    }
  }
  return [...counts]
    .filter(([, count]) => count >= MIN_TOPIC_PAGE_PRODUCTS)
    .map(([topic]) => topic)
    .sort((a, b) => a.localeCompare(b, "es"));
}

/**
 * Textos propios de temáticas conocidas. Las demás usan una plantilla; conviene
 * sumar acá un texto real cuando una temática empiece a traer búsquedas.
 */
const topicIntros: Record<string, string> = {
  cumpleanos:
    "Souvenirs, toppers y centros de mesa en madera para cumpleaños, personalizados con el nombre, la edad y la temática de la fiesta. Cada pieza se corta con láser y se termina en nuestro taller.",
  comunion:
    "Recuerdos de comunión en madera cortada con láser: souvenirs, cajitas y detalles personalizados con el nombre y la fecha, hechos a medida en nuestro taller.",
  fiestas:
    "Souvenirs y objetos de madera para fiestas y celebraciones, personalizados y producidos en cantidad en nuestro taller familiar.",
};

export function topicPageContent(category: CatalogCategoryId, topic: string) {
  const name = topicLabel(topic);
  const categoryName = catalogCategories.find((item) => item.id === category)!.label;
  const intro =
    topicIntros[topic] ??
    `Piezas de madera de ${categoryName.toLowerCase()} para ${name.toLowerCase()}, cortadas con láser, terminadas a mano y personalizables en nuestro taller.`;

  return {
    name,
    heading: `${categoryName} para ${name.toLowerCase()}`,
    metaTitle: `${categoryName} para ${name.toLowerCase()} en madera`,
    metaDescription: `${intro} Consultá precios y packs en Taller Yeyu.`,
    intro,
  };
}
