"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getCancha } from "@/lib/canchas";
import { cancelarReserva, listarReservas } from "@/lib/reservas-client";
import { etiquetaHora, formatearSoles } from "@/lib/slots";
import type { Reserva } from "@/lib/types";

export function MisReservas() {
  const [reservas, setReservas] = useState<Reserva[] | null>(null);

  useEffect(() => {
    listarReservas().then(setReservas);
  }, []);

  async function cancelar(id: string) {
    await cancelarReserva(id);
    setReservas(await listarReservas());
  }

  if (!reservas) return <div className="h-32 animate-pulse rounded-2xl bg-slate-100" />;

  if (reservas.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <p className="text-slate-500">Todavía no tienes reservas.</p>
        <Link href="/canchas" className="mt-4 inline-block rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
          Buscar una cancha
        </Link>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {reservas.map((r) => {
        const cancha = getCancha(r.canchaId);
        return (
          <li key={r.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium">{cancha?.nombre ?? r.canchaId}</p>
              <p className="text-sm text-slate-500">
                {r.fecha} · {etiquetaHora(r.hora)} · a nombre de {r.nombre}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-semibold">{formatearSoles(r.precio)}</span>
              <button onClick={() => cancelar(r.id)} className="text-sm text-red-600 hover:underline">
                Cancelar
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
