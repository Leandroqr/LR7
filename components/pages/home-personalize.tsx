"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { DorsalJersey, JERSEY_PALETTES } from "@/components/graphics/dorsal-jersey";
import { DORSAL_NAME_MAX, personalizeHref, sanitizeDorsalName, sanitizeDorsalNumber } from "@/lib/dorsal";
import { formatCurrency } from "@/lib/products";

/**
 * Paso 4 del recorrido de la home: la personalización, el gancho de LR7. El visitante escribe su nombre
 * y su número, ve la espalda al instante y sigue en /personaliza con lo escrito. El precio sale de
 * CUSTOM_PRICE (lo pasa la página), nunca escrito a mano.
 */
export function HomePersonalize({ customPrice }: Readonly<{ customPrice: number }>) {
  const nameId = useId();
  const numberId = useId();
  const [name, setName] = useState("");
  const [number, setNumber] = useState("");

  return (
    <section className="home-personalize" aria-labelledby="home-personalize-title">
      <div className="home-personalize-inner">
        <div className="home-personalize-copy">
          <h2 id="home-personalize-title" className="home-headline font-display">Hazla tuya</h2>
          <p>
            Tu nombre y tu número en la espalda por ${formatCurrency(customPrice)} más. Escríbelos y mira cómo queda.
          </p>
          <div className="home-personalize-fields">
            <div className="home-personalize-field">
              <label htmlFor={nameId}>Nombre</label>
              <input
                id={nameId}
                value={name}
                onChange={(event) => setName(sanitizeDorsalName(event.target.value))}
                placeholder="TU NOMBRE"
                maxLength={DORSAL_NAME_MAX}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
              />
            </div>
            <div className="home-personalize-field home-personalize-field-number">
              <label htmlFor={numberId}>Número</label>
              <input
                id={numberId}
                value={number}
                onChange={(event) => setNumber(sanitizeDorsalNumber(event.target.value))}
                placeholder="7"
                inputMode="numeric"
                maxLength={2}
                autoComplete="off"
              />
            </div>
          </div>
          <div className="home-personalize-actions">
            <Link href={personalizeHref(name, number)} className="btn-primary">PERSONALIZAR MI CAMISETA</Link>
          </div>
          <p className="home-personalize-note">Las camisetas personalizadas solo se cambian por defecto de fábrica.</p>
        </div>
        <div className="home-personalize-preview">
          <DorsalJersey
            className="home-personalize-jersey"
            name={name.trim() || "TU NOMBRE"}
            number={number || "7"}
            palette={JERSEY_PALETTES.white}
            label={name.trim() || number ? undefined : "Espalda de la camiseta de ejemplo con el nombre TU NOMBRE y el número 7"}
          />
        </div>
      </div>
    </section>
  );
}
