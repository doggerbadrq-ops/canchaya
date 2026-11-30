"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

// Último recurso: se muestra si falla el layout raíz
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="es-PE">
      <body style={{ fontFamily: "system-ui", padding: 40, textAlign: "center" }}>
        <h1>Algo salió mal 😓</h1>
        <p>Ya nos llegó el aviso y lo estamos revisando.</p>
        {error.digest && <p style={{ color: "#667085", fontSize: 12 }}>Código: {error.digest}</p>}
        <button onClick={reset} style={{ marginTop: 16, padding: "8px 16px" }}>
          Reintentar
        </button>
      </body>
    </html>
  );
}
