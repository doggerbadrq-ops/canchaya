"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { CanchaCard } from "./CanchaCard";
import { DEPORTES } from "@/lib/canchas";
import type { Cancha, Deporte } from "@/lib/types";

type Orden = "rating" | "precio-asc" | "precio-desc";
const KEY_FAVORITAS = "canchaya:favoritas";

// Antes usábamos lodash completo (~70 KB) solo para uniq y orderBy.
// Con JavaScript nativo hacemos lo mismo sin agregar peso al bundle.
const ordenar: Record<Orden, (a: Cancha, b: Cancha) => number> = {
  rating: (a, b) => b.rating - a.rating,
  "precio-asc": (a, b) => a.precioHora - b.precioHora,
  "precio-desc": (a, b) => b.precioHora - a.precioHora,
};

export function CanchasExplorer({ canchas }: { canchas: Cancha[] }) {
  const [deporte, setDeporte] = useState<Deporte | "todos">("todos");
  const [distrito, setDistrito] = useState("todos");
  const [soloTechadas, setSoloTechadas] = useState(false);
  const [soloFavoritas, setSoloFavoritas] = useState(false);
  const [orden, setOrden] = useState<Orden>("rating");
  const [busqueda, setBusqueda] = useState("");
  const [favoritas, setFavoritas] = useState<string[]>([]);

  // El input responde al instante; el filtrado pesado usa el valor "diferido"
  const busquedaDiferida = useDeferredValue(busqueda);

  useEffect(() => {
    try {
      const guardadas = JSON.parse(localStorage.getItem(KEY_FAVORITAS) ?? "[]") as string[];
      // se aplica después del render inicial para no romper la hidratación
      if (guardadas.length) queueMicrotask(() => setFavoritas(guardadas));
    } catch {}
  }, []);

  // useMemo: solo se recalcula cuando cambian las canchas
  const distritos = useMemo(() => [...new Set(canchas.map((c) => c.distrito))].sort(), [canchas]);

  // useMemo: filtrar y ordenar solo cuando cambia algún filtro (no en cada render)
  const visibles = useMemo(() => {
    const texto = busquedaDiferida.toLowerCase();
    return canchas
      .filter(
        (c) =>
          (deporte === "todos" || c.deporte === deporte) &&
          (distrito === "todos" || c.distrito === distrito) &&
          (!soloTechadas || c.techada) &&
          (!soloFavoritas || favoritas.includes(c.id)) &&
          c.nombre.toLowerCase().includes(texto),
      )
      .sort(ordenar[orden]);
  }, [canchas, deporte, distrito, soloTechadas, soloFavoritas, favoritas, busquedaDiferida, orden]);

  // useCallback: la misma función entre renders → CanchaCard (memo) no se re-renderiza
  const toggleFavorito = useCallback((id: string) => {
    setFavoritas((prev) => {
      const next = prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id];
      try {
        localStorage.setItem(KEY_FAVORITAS, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5">
        <input
          type="search"
          placeholder="Buscar por nombre…"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100 lg:col-span-2"
        />
        <select
          value={deporte}
          onChange={(e) => setDeporte(e.target.value as Deporte | "todos")}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          aria-label="Deporte"
        >
          <option value="todos">Todos los deportes</option>
          {Object.entries(DEPORTES).map(([id, nombre]) => (
            <option key={id} value={id}>
              {nombre}
            </option>
          ))}
        </select>
        <select
          value={distrito}
          onChange={(e) => setDistrito(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          aria-label="Distrito"
        >
          <option value="todos">Todos los distritos</option>
          {distritos.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
        <select
          value={orden}
          onChange={(e) => setOrden(e.target.value as Orden)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          aria-label="Ordenar"
        >
          <option value="rating">Mejor valoradas</option>
          <option value="precio-asc">Precio: menor a mayor</option>
          <option value="precio-desc">Precio: mayor a menor</option>
        </select>
        <div className="flex flex-wrap gap-5 text-sm text-slate-600 sm:col-span-2 lg:col-span-5">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={soloTechadas}
              onChange={(e) => setSoloTechadas(e.target.checked)}
              className="h-4 w-4 accent-brand-600"
            />
            Solo canchas techadas
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={soloFavoritas}
              onChange={(e) => setSoloFavoritas(e.target.checked)}
              className="h-4 w-4 accent-brand-600"
            />
            Solo mis favoritas ({favoritas.length})
          </label>
        </div>
      </div>

      <p className="text-sm text-slate-500">
        {visibles.length} {visibles.length === 1 ? "cancha encontrada" : "canchas encontradas"}
      </p>

      {visibles.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          No encontramos canchas con esos filtros. Prueba con otro deporte o distrito.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visibles.map((c, i) => (
            <CanchaCard
              key={c.id}
              cancha={c}
              prioritaria={i < 3}
              esFavorita={favoritas.includes(c.id)}
              onToggleFavorito={toggleFavorito}
            />
          ))}
        </div>
      )}
    </div>
  );
}
