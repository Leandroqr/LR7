import type { NextConfig } from "next";
import { resolveSiteUrl } from "./lib/site-url";

const remotePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [
  {
    protocol: "https",
    hostname: "images.unsplash.com",
  },
];

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
if (supabaseUrl) {
  const { protocol, hostname } = new URL(supabaseUrl);
  remotePatterns.push({
    protocol: protocol === "http:" ? "http" : "https",
    hostname,
    pathname: "/storage/v1/object/public/**",
  });
}

/**
 * Cabeceras de seguridad para todas las rutas. Vercel ya añade HSTS. No se fija una CSP completa porque
 * el widget de Wompi y Google Analytics cargan scripts e iframes externos; solo se limita quién puede
 * meter la tienda en un iframe (frame-ancestors), que no afecta a lo que la tienda carga.
 */
const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
] as const;

const nextConfig: NextConfig = {
  env: {
    LR7_SITE_URL: resolveSiteUrl(process.env),
  },
  async headers() {
    return [{ source: "/:path*", headers: [...SECURITY_HEADERS] }];
  },
  images: {
    remotePatterns,
  },
  async redirects() {
    return [
      { source: "/catalogo", destination: "/tienda", permanent: true },
      { source: "/producto/:slug", destination: "/productos/:slug", permanent: true },
    ];
  },
};

export default nextConfig;
