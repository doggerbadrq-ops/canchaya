import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

const nextConfig: NextConfig = {
  reactStrictMode: true,
};

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  // Sube los source maps para ver el código original en el stack trace.
  // Sin SENTRY_AUTH_TOKEN el build funciona igual, solo no los sube.
  authToken: process.env.SENTRY_AUTH_TOKEN,
  widenClientFileUpload: true,
  // Los eventos del navegador pasan por /monitoring (evita bloqueadores de anuncios
  // y nos permite una CSP con connect-src 'self' en la sesión 5)
  tunnelRoute: "/monitoring",
  silent: !process.env.CI,
});
