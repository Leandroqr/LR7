import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types/ecommerce";

const NO_TEAM = new Set(["", "generica", "genérica"]);

type TeamEntry = Readonly<{ name: string; count: number; image?: { src: string; alt: string } }>;

/** Equipos reales del catálogo (campo `team`), con cuántas camisetas tiene cada uno y la foto de una. */
export function getCatalogTeams(products: Product[], limit = 8): TeamEntry[] {
  const teams = new Map<string, { name: string; count: number; image?: { src: string; alt: string } }>();
  for (const product of products) {
    if (product.brand !== "FUTBOL") continue;
    const name = product.team?.trim() ?? "";
    if (NO_TEAM.has(name.toLowerCase())) continue;
    const entry = teams.get(name) ?? { name, count: 0 };
    entry.count += 1;
    if (!entry.image && product.images[0]?.src) entry.image = product.images[0];
    teams.set(name, entry);
  }
  return [...teams.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "es")).slice(0, limit);
}

export type CatalogTeam = TeamEntry;

/**
 * Busca por equipo, dentro de Destacados (paso 3 del recorrido de la home). Sin escudos (son marcas de
 * terceros): cada equipo lleva la foto de una de sus camisetas del catálogo y enlaza a la búsqueda, que
 * filtra por equipo. Sin hooks: sirve en servidor y cliente.
 */
export function HomeTeamChips({ teams }: Readonly<{ teams: readonly CatalogTeam[] }>) {
  if (teams.length === 0) return null;

  return (
    <nav className="home-teams" aria-labelledby="home-teams-title">
      <h3 id="home-teams-title" className="home-teams-title">Busca por equipo</h3>
      <ul className="home-teams-list">
        {teams.map((team) => (
          <li key={team.name}>
            <Link href={`/buscar?q=${encodeURIComponent(team.name)}`} className="home-team-chip">
              <span className="home-team-photo" aria-hidden="true">
                {team.image ? <Image src={team.image.src} alt="" fill sizes="32px" className="object-cover" /> : null}
              </span>
              <span>{team.name}</span>
              <span className="home-team-count">{team.count}<span className="sr-only"> {team.count === 1 ? "camiseta" : "camisetas"}</span></span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
