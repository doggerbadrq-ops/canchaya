import { memo } from "react";
import Image from "next/image";
import Link from "next/link";
import { DEPORTES } from "@/lib/canchas";
import { formatearSoles } from "@/lib/slots";
import type { Cancha } from "@/lib/types";

type Props = {
  cancha: Cancha;
  /** true en las primeras tarjetas visibles: se precargan (mejora el LCP) */
  prioritaria?: boolean;
  esFavorita?: boolean;
  onToggleFavorito?: (id: string) => void;
};

function CanchaCardBase({ cancha, prioritaria = false, esFavorita = false, onToggleFavorito }: Props) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <Link href={`/canchas/${cancha.id}`} className="block">
        <div className="relative aspect-[3/2] overflow-hidden bg-slate-100">
          {/* next/image: genera AVIF/WebP, redimensiona según `sizes` y hace lazy loading por defecto */}
          <Image
            src={cancha.imagen}
            alt={cancha.nombre}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            preload={prioritaria}
            className="object-cover transition group-hover:scale-105"
          />
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-700 shadow">
            {DEPORTES[cancha.deporte]}
          </span>
          {cancha.techada && (
            <span className="absolute bottom-3 left-3 rounded-full bg-slate-900/80 px-3 py-1 text-xs font-medium text-white">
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
      {onToggleFavorito && (
        <button
          type="button"
          onClick={() => onToggleFavorito(cancha.id)}
          aria-pressed={esFavorita}
          aria-label={esFavorita ? "Quitar de favoritas" : "Agregar a favoritas"}
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/95 text-lg shadow hover:scale-110"
        >
          {esFavorita ? "❤️" : "🤍"}
        </button>
      )}
    </div>
  );
}

// memo: si las props no cambian, React no vuelve a renderizar la tarjeta.
// Funciona porque el padre pasa `onToggleFavorito` estable (useCallback).
export const CanchaCard = memo(CanchaCardBase);
