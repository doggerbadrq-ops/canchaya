import type { Metadata } from "next";
import { BotonesError } from "./BotonesError";

export const metadata: Metadata = { title: "Debug de monitoreo", robots: { index: false } };

export default function DebugPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <h1 className="text-2xl font-bold">🧪 Laboratorio de errores</h1>
      <p className="mt-2 text-slate-600">
        Genera errores a propósito y míralos llegar a Sentry con su stack trace, navegador, URL y release.
      </p>
      <BotonesError />
    </div>
  );
}
