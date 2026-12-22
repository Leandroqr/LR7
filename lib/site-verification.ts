// Código de verificación de Google Search Console (método "Etiqueta HTML"). Sin dependencias para node --test.

const CODE = /^[A-Za-z0-9_-]{10,100}$/;

/**
 * Acepta el código tal cual o la etiqueta completa que copia Google
 * (<meta name="google-site-verification" content="…" />) y devuelve solo el código, o undefined si no es válido.
 */
export function parseGoogleSiteVerification(value: string | undefined | null) {
  const raw = (value ?? "").trim();
  const code = /content\s*=\s*["']([^"']+)["']/i.exec(raw)?.[1]?.trim() ?? raw;
  return CODE.test(code) ? code : undefined;
}
