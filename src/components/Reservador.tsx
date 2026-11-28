"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { track } from "@vercel/analytics";
import { crearReserva, obtenerOcupadas } from "@/lib/reservas-client";
import { formatearSoles, generarSlots, proximosDias } from "@/lib/slots";
import { enlaceWhatsApp, mensajeReserva } from "@/lib/whatsapp";
import type { Cancha, Reserva, Slot } from "@/lib/types";

// El QR solo se necesita al confirmar: se carga bajo demanda
const QrReserva = dynamic(() => import("./QrReserva").then((m) => m.QrReserva), {
  ssr: false,
  loading: () => <div className="mx-auto h-40 w-40 animate-pulse rounded-lg bg-slate-200" />,
});

const DIAS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];

function etiquetaDia(fecha: string) {
  const [y, m, d] = fecha.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return { dia: DIAS[date.getDay()], numero: d };
}

export function Reservador({ cancha }: { cancha: Cancha }) {
  const [dias] = useState(() => proximosDias(7));
  const [fecha, setFecha] = useState(dias[0]);
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [hora, setHora] = useState<number | null>(null);
  const [form, setForm] = useState({ nombre: "", email: "", telefono: "" });
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmada, setConfirmada] = useState<Reserva | null>(null);

  useEffect(() => {
    let cancelado = false;
    obtenerOcupadas(cancha.id, fecha)
      .then((ocupadas) => {
        if (!cancelado) setSlots(generarSlots(cancha, fecha, ocupadas));
      })
      .catch(() => {
        if (!cancelado) setError("No pudimos cargar los horarios. Intenta de nuevo.");
      });
    return () => {
      cancelado = true;
    };
  }, [cancha, fecha]);

  function elegirFecha(f: string) {
    setFecha(f);
    setSlots(null);
    setHora(null);
    setError(null);
  }

  const seleccionado = slots?.find((s) => s.hora === hora);

  async function confirmar(e: React.FormEvent) {
    e.preventDefault();
    if (hora === null) return;
    setEnviando(true);
    setError(null);
    try {
      const reserva = await crearReserva({ canchaId: cancha.id, fecha, hora, ...form });
      setConfirmada(reserva);
      // Evento personalizado en Vercel Analytics (funnel de conversión)
      track("reserva_creada", { deporte: cancha.deporte, distrito: cancha.distrito, precio: reserva.precio });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrió un error inesperado");
    } finally {
      setEnviando(false);
    }
  }

  if (confirmada) {
    return (
      <div className="rounded-2xl border border-brand-100 bg-brand-50 p-6 text-center">
        <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-brand-600 text-2xl text-white">✓</div>
        <h3 className="text-lg font-semibold">¡Reserva confirmada!</h3>
        <p className="mt-1 text-sm text-slate-600">
          {cancha.nombre} · {confirmada.fecha} · {String(confirmada.hora).padStart(2, "0")}:00
        </p>
        <p className="mt-1 text-sm text-slate-600">Código: {confirmada.id.slice(0, 8).toUpperCase()}</p>
        <div className="mt-4">
          <QrReserva texto={`CANCHAYA:${confirmada.id}`} />
          <p className="mt-1 text-xs text-slate-500">Muestra este QR al llegar</p>
        </div>
        <p className="mt-3 text-xl font-bold">{formatearSoles(confirmada.precio)}</p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <a
            href={enlaceWhatsApp(mensajeReserva(cancha, confirmada))}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-[#25D366] px-4 py-2 text-sm font-medium text-white hover:brightness-95"
          >
            Invitar a mis amigos por WhatsApp
          </a>
          <Link href="/mis-reservas" className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium hover:bg-slate-50">
            Ver mis reservas
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">1. Elige el día</h3>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {dias.map((f) => {
            const { dia, numero } = etiquetaDia(f);
            const activo = f === fecha;
            return (
              <button
                key={f}
                type="button"
                onClick={() => elegirFecha(f)}
                className={`flex w-14 shrink-0 flex-col items-center rounded-xl border py-2 text-sm transition ${
                  activo ? "border-brand-600 bg-brand-600 text-white" : "border-slate-200 bg-white hover:border-brand-500"
                }`}
              >
                <span className={activo ? "text-brand-100" : "text-slate-500"}>{dia}</span>
                <span className="text-lg font-semibold">{numero}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">2. Elige el horario</h3>
        {!slots ? (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-100" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {slots.map((s) => {
              const activo = s.hora === hora;
              return (
                <button
                  key={s.hora}
                  type="button"
                  disabled={!s.disponible}
                  onClick={() => setHora(s.hora)}
                  className={`rounded-xl border px-3 py-2 text-left text-sm transition disabled:cursor-not-allowed disabled:border-slate-100 disabled:bg-slate-50 disabled:text-slate-300 ${
                    activo ? "border-brand-600 bg-brand-50 ring-2 ring-brand-500" : "border-slate-200 bg-white hover:border-brand-500"
                  }`}
                >
                  <span className="block font-medium">{s.etiqueta}</span>
                  <span className="text-xs text-slate-500">{s.disponible ? formatearSoles(s.precio) : "No disponible"}</span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {seleccionado && (
        <form onSubmit={confirmar} className="space-y-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">3. Tus datos</h3>
          <input
            required
            placeholder="Nombre completo"
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              type="email"
              placeholder="Correo electrónico"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
            <input
              required
              type="tel"
              placeholder="Celular (9 dígitos)"
              pattern="9[0-9]{8}"
              value={form.telefono}
              onChange={(e) => setForm({ ...form, telefono: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
            />
          </div>
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <button
            type="submit"
            disabled={enviando}
            className="flex w-full items-center justify-between rounded-xl bg-brand-600 px-4 py-3 font-medium text-white shadow-sm hover:bg-brand-700 disabled:opacity-60"
          >
            <span>{enviando ? "Reservando…" : `Reservar ${seleccionado.etiqueta}`}</span>
            <span>{formatearSoles(seleccionado.precio)}</span>
          </button>
        </form>
      )}
      {!seleccionado && error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
    </div>
  );
}
