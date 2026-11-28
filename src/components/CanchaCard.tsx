import Link from "next/link";
import { DEPORTES } from "@/lib/canchas";
import { formatearSoles } from "@/lib/slots";
import type { Cancha } from "@/lib/types";

export function CanchaCard({ cancha }: { cancha: Cancha }) {
  return (
    <Link
      href={`/canchas/${cancha.id}`}
      className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-[3/2] overflow-hidden bg-slate-100">
        {/* TODO(sesión 5): migrar a next/image — hoy cargamos la imagen original de 1.4 MB */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cancha.imagen} alt={cancha.nombre} className="h-full w-full object-cover transition group-hover:scale-105" />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-700 shadow">
          {DEPORTES[cancha.deporte]}
        </span>
        {cancha.techada && (
          <span className="absolute right-3 top-3 rounded-full bg-slate-900/80 px-3 py-1 text-xs font-medium text-white">
            Techada
          </span>
        )}
      </div>
      <div className="space-y-1 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold leading-tight group-hover:text-brand-700">{cancha.nombre}</h3>
          <span className="shrink-0 text-sm font-medium text-amber-600">★ {cancha.rating.toFixed(1)}</span>
        </div>
        <p className="text-sm text-slate-500">
          {cancha.distrito} · {cancha.capacidad}
        </p>
        <p className="pt-2 text-sm">
          desde <span className="text-base font-bold text-ink">{formatearSoles(cancha.precioHora)}</span>
          <span className="text-slate-500"> / hora</span>
        </p>
      </div>
    </Link>
  );
}
