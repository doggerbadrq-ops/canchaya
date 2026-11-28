"use client";

import * as Sentry from "@sentry/nextjs";
import { useState } from "react";

export function BotonesError() {
  const [estado, setEstado] = useState<string | null>(null);
  const [romper, setRomper] = useState(false);

  if (romper) throw new Error("Error de render en React (lo atrapa error.tsx)");

  return (
    <div className="mt-8 grid gap-3">
      <button
        onClick={() => {
          throw new Error("Error de prueba en el navegador (onClick)");
        }}
        className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-left hover:border-brand-500"
      >
        <b>1. Error en el navegador</b>
        <span className="block text-sm text-slate-500">Excepción no controlada en un onClick</span>
      </button>
      <button onClick={() => setRomper(true)} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-left hover:border-brand-500">
        <b>2. Error de render</b>
        <span className="block text-sm text-slate-500">Rompe el componente; se muestra la página de error</span>
      </button>
      <button
        onClick={async () => {
          const res = await fetch("/api/debug-sentry");
          setEstado(`La API respondió ${res.status}`);
        }}
        className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-left hover:border-brand-500"
      >
        <b>3. Error en el servidor</b>
        <span className="block text-sm text-slate-500">Llama a /api/debug-sentry, que lanza una excepción</span>
      </button>
      <button
        onClick={() => {
          Sentry.captureMessage("Pago rechazado por la pasarela (simulado)", "warning");
          setEstado("Mensaje enviado a Sentry");
        }}
        className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-left hover:border-brand-500"
      >
        <b>4. Evento manual</b>
        <span className="block text-sm text-slate-500">Sentry.captureMessage con nivel warning</span>
      </button>
      {estado && <p className="rounded-lg bg-slate-100 px-3 py-2 text-sm">{estado}</p>}
    </div>
  );
}
