"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-5xl">😓</p>
      <h1 className="mt-4 text-2xl font-bold">Algo salió mal</h1>
      <p className="mt-2 text-slate-600">Ya nos llegó el aviso. Intenta de nuevo en unos segundos.</p>
      {error.digest && <p className="mt-2 text-xs text-slate-400">Código: {error.digest}</p>}
      <button onClick={reset} className="mt-6 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
        Reintentar
      </button>
    </div>
  );
}
