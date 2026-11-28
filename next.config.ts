import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

const esDev = process.env.NODE_ENV !== "production";

/**
 * Content-Security-Policy: lista blanca de dónde puede cargar cosas la página.
 * Si un atacante logra inyectar un <script src="https://malo.com/x.js">, el navegador lo bloquea.
 */
const csp = [
  "default-src 'self'",
  // Next.js inyecta scripts inline para hidratar; en dev además usa eval (HMR).
  // Para quitar 'unsafe-inline' se usan nonces generados en proxy.ts (más avanzado).
  `script-src 'self' 'unsafe-inline'${esDev ? " 'unsafe-eval'" : ""} https://va.vercel-scripts.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  // Sentry pasa por el túnel /monitoring y Analytics por /_vercel → todo es 'self'
  `connect-src 'self'${esDev ? " ws:" : ""} https://vitals.vercel-insights.com`,
  "worker-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(esDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const headersSeguridad = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "DENY" }, // nadie puede meter CanchaYa en un <iframe> (clickjacking)
  { key: "X-Content-Type-Options", value: "nosniff" }, // no "adivinar" el tipo de archivo
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false, // no anunciar "X-Powered-By: Next.js"
  images: {
    formats: ["image/avif", "image/webp"], // formatos modernos: mucho más livianos que JPG
    minimumCacheTTL: 60 * 60 * 24 * 30, // las imágenes optimizadas se cachean 30 días
  },
  async headers() {
    return [{ source: "/:path*", headers: headersSeguridad }];
  },
};

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  // Sube los source maps para ver el código original en el stack trace.
  // Sin SENTRY_AUTH_TOKEN el build funciona igual, solo no los sube.
  authToken: process.env.SENTRY_AUTH_TOKEN,
  widenClientFileUpload: true,
  // Los eventos del navegador pasan por /monitoring (evita bloqueadores de anuncios
  // y permite una CSP con connect-src 'self')
  tunnelRoute: "/monitoring",
  silent: !process.env.CI,
});
