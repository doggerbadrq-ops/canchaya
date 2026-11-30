"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getCancha } from "@/lib/canchas";
import { cancelarReserva, emailRecordado, listarReservas, recordarEmail } from "@/lib/reservas-client";
import { etiquetaHora, formatearSoles } from "@/lib/slots";
import type { Reserva } from "@/lib/types";

export function MisReservas() {
  const [email, setEmail] = useState("");
  const [consultado, setConsultado] = useState<string | null>(null);
  const [reservas, setReservas] = useState<Reserva[] | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function buscar(correo: string) {
    setCargando(true);
    setError(null);
    try {
      setReservas(await listarReservas(correo));
      setConsultado(correo);
      recordarEmail(correo);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cargar reservas");
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    const guardado = emailRecordado();
    if (!guardado) return;
    // Si ya reservó antes en este navegador, mostramos sus reservas directamente
    listarReservas(guardado)
      .then((r) => {
        setEmail(guardado);
        setConsultado(guardado);
        setReservas(r);
      })
      .catch(() => setEmail(guardado));
  }, []);

  async function cancelar(id: string) {
    if (!consultado) return;
    await cancelarReserva(id, consultado);
    await buscar(consultado);
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void buscar(email);
        }}
        className="flex gap-2"
      >
        <input
          type="email"
          required
          placeholder="Correo con el que reservaste"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
        />
        <button className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">Buscar</button>
      </form>

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {cargando && <div className="h-32 animate-pulse rounded-2xl bg-slate-100" />}

      {!cargando && reservas && reservas.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-slate-500">No encontramos reservas para {consultado}.</p>
          <Link href="/canchas" className="mt-4 inline-block rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
            Buscar una cancha
          </Link>
        </div>
      )}

      {!cargando && reservas && reservas.length > 0 && (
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
      )}
    </div>
  );
}
