import * as Sentry from "@sentry/nextjs";

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") await import("./sentry.server.config");
  if (process.env.NEXT_RUNTIME === "edge") await import("./sentry.edge.config");
}

// Envía a Sentry los errores no controlados de Server Components, rutas y API
export const onRequestError = Sentry.captureRequestError;
