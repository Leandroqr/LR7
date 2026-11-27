import Link from "next/link";
import type { Product } from "@/types/ecommerce";
import type { Database } from "@/types/database";
import { HERO_PHOTO_ID, HomeHero } from "@/components/pages/home-hero";
import { HomeFeaturedGrid } from "@/components/pages/home-featured-grid";
import { HomePersonalize } from "@/components/pages/home-personalize";
import { getCatalogTeams } from "@/components/pages/home-teams";
import { ProductVisual } from "@/components/product/product-visual";
import { CUSTOM_PRICE } from "@/lib/products";

type HomeSlide = Database["public"]["Tables"]["home_slides"]["Row"];
type HomeSection = Database["public"]["Tables"]["home_sections"]["Row"];

// Líneas de la tienda. La imagen es la foto de un producto real de esa línea (no se inventan fotos).
const LINES: ReadonlyArray<{ label: string; href: string; matches: (product: Product) => boolean }> = [
  { label: "Clubes", href: "/categorias/futbol-clubes", matches: (product) => product.category === "FUTBOL_CLUBES" },
  { label: "Selecciones", href: "/categorias/futbol-selecciones", matches: (product) => product.category === "FUTBOL_SELECCIONES" },
  { label: "Retro", href: "/categorias/futbol-retro", matches: (product) => product.category === "FUTBOL_RETRO" },
  { label: "Training", href: "/training", matches: (product) => product.brand === "TRAINING" },
];

type ShopLine = (typeof LINES)[number] & { product: Product };

// Se prefiere un producto cuya foto no sea la del hero, para no repetirla dos pantallas seguidas.
// Solo líneas con productos a la venta: Training (oculta por alcance) o una categoría vacía no se muestran.
function getShopLines(products: Product[]): ShopLine[] {
  return LINES.flatMap((line) => {
    const candidates = products.filter(line.matches);
    const product = candidates.find((item) => !item.images[0]?.src.includes(HERO_PHOTO_ID)) ?? candidates[0];
    return product ? [{ ...line, product }] : [];
  });
}

function LinesSection({ lines }: Readonly<{ lines: ShopLine[] }>) {
  return (
    <section className="home-lines" aria-labelledby="home-lines-title">
      <div className="home-section-head">
        <h2 id="home-lines-title" className="home-headline font-display">Elige tu línea</h2>
        <Link href="/tienda" className="btn-text">Ver toda la tienda</Link>
      </div>
      <ul className="home-lines-grid" data-count={lines.length}>
        {lines.map((line) => (
          <li key={line.href}>
            <Link href={line.href} className="home-line-card">
              <span className="home-line-media">
                <ProductVisual product={line.product} sizes="(max-width: 900px) 62vw, 33vw" className="home-line-photo" />
              </span>
              <span className="home-line-name font-display">{line.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Datos verificados en PRODUCT.md y en el CMS; no se anuncia nada que la tienda no cumpla hoy.
// La personalización ya tiene su propia sección justo antes, así que aquí no se repite.
function TrustRow() {
  const items = [
    { title: "Envíos a toda Colombia", detail: "Entregas promedio de 2 a 5 días hábiles" },
    { title: "Cambios en 5 días hábiles", detail: "Las personalizadas solo por defecto de fábrica" },
    { title: "Tallas S a XXL", detail: "Con guía de medidas en centímetros" },
  ];
  return (
    <section className="home-trust" aria-label="Por qué comprar en LR7">
      <ul className="home-trust-list">
        {items.map((item) => (
          <li key={item.title}>
            <strong>{item.title}</strong>
            <span>{item.detail}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Lista legible: "clubes, selecciones y retro". */
function joinLabels(labels: string[]) {
  return labels.length > 1 ? `${labels.slice(0, -1).join(", ")} y ${labels.at(-1)}` : (labels[0] ?? "");
}

// Última invitación a comprar antes del pie. Sin cifras ni promociones que la tienda no tenga.
function ClosingSection({ lines }: Readonly<{ lines: ShopLine[] }>) {
  const labels = lines.map((line) => line.label.toLowerCase());
  return (
    <section className="home-closing" aria-labelledby="home-closing-title">
      <div className="home-closing-inner">
        <div className="home-closing-copy">
          <h2 id="home-closing-title" className="home-headline font-display">¿Ya elegiste la tuya?</h2>
          {labels.length ? <p>Camisetas de {joinLabels(labels)}, todas en un solo lugar.</p> : null}
        </div>
        <Link href="/tienda" className="btn-primary">VER LA TIENDA</Link>
      </div>
    </section>
  );
}

/**
 * Orden obligatorio de la home (regla del dueño, 2026-11-27; DESIGN.md → Home):
 * 1. descubrir LR7 (hero), 2. categorías, 3. productos y precios, 4. personalización, 5. confianza,
 * 6. última invitación a comprar, 7. pie (lo pone el layout).
 * No se reordena ni se añade una sección sin proponerlo antes.
 */
export function HomePage({ products, homeSlides }: Readonly<{ products: Product[]; homeSlides?: HomeSlide[]; homeSections?: HomeSection[] }>) {
  const lines = getShopLines(products);

  return (
    <>
      {/* 1. Hero en carrusel: todas las diapositivas activas del CMS o, si no hay, generadas con productos reales. */}
      <HomeHero products={products} slides={homeSlides} customPrice={CUSTOM_PRICE} />
      {/* 2. Categorías. */}
      {lines.length ? <LinesSection lines={lines} /> : null}
      {/* 3. Productos y precios, con la fila de equipos encima de la parrilla. */}
      <HomeFeaturedGrid products={products} teams={getCatalogTeams(products)} />
      {/* 4. Personalización. */}
      <HomePersonalize customPrice={CUSTOM_PRICE} />
      {/* 5. Confianza. */}
      <TrustRow />
      {/* 6. Última invitación a comprar. */}
      <ClosingSection lines={lines} />
    </>
  );
}
