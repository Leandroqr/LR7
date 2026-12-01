import type { Metadata } from "next";
import { PersonalizationStudio } from "@/components/pages/personalization-studio";
import { getPublicProducts } from "@/lib/catalog";
import { getStockedPersonalizationSkus } from "@/lib/catalog/personalization-stock";
import { sanitizeDorsalName, sanitizeDorsalNumber } from "@/lib/dorsal";
import { PRODUCTS } from "@/lib/products";
import { filterActiveProducts } from "@/lib/store-scope";
import { SITE_CONFIG, SITE_OG_IMAGE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Personaliza tu camiseta de fútbol",
  description:
    "Diseña tu camiseta de fútbol personalizada LR7: elige talla, añade nombre y número, revisa el resultado y conoce el precio antes de comprar.",
  alternates: { canonical: "/personaliza" },
  openGraph: {
    title: `Personaliza tu camiseta de fútbol | ${SITE_CONFIG.name}`,
    description: "Elige tu camiseta, talla, nombre y número en el Custom Studio de LR7.",
    url: "/personaliza",
    type: "website",
    images: [SITE_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: `Personaliza tu camiseta de fútbol | ${SITE_CONFIG.name}`,
    description: "Diseña y revisa tu camiseta personalizada antes de añadirla al carrito.",
    images: [SITE_OG_IMAGE],
  },
};

type PersonalizaPageProps = {
  searchParams: Promise<{ producto?: string; nombre?: string; numero?: string }>;
};

export default async function PersonalizaPage({ searchParams }: Readonly<PersonalizaPageProps>) {
  const [{ producto, nombre, numero }, catalog] = await Promise.all([searchParams, getPublicProducts()]);
  const catalogProducts = catalog.filter((product) => product.personalizable);
  const products = catalogProducts.length
    ? catalogProducts
    : filterActiveProducts(PRODUCTS).filter((product) => product.personalizable);
  const stockedVariantSkus = await getStockedPersonalizationSkus(products.map((product) => product.slug));

  return (
    <PersonalizationStudio
      products={products}
      initialProductSlug={producto}
      initialName={sanitizeDorsalName(typeof nombre === "string" ? nombre : "").trim()}
      initialNumber={sanitizeDorsalNumber(typeof numero === "string" ? numero : "")}
      stockedVariantSkus={stockedVariantSkus}
    />
  );
}