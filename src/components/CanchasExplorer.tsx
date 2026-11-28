"use client";

import { useState } from "react";
// TODO(sesión 5): importamos TODO lodash solo para 2 funciones → revisar con bundle analyzer
import _ from "lodash";
import { CanchaCard } from "./CanchaCard";
import { DEPORTES } from "@/lib/canchas";
import type { Cancha, Deporte } from "@/lib/types";

type Orden = "rating" | "precio-asc" | "precio-desc";

export function CanchasExplorer({ canchas }: { canchas: Cancha[] }) {
  const [deporte, setDeporte] = useState<Deporte | "todos">("todos");
  const [distrito, setDistrito] = useState("todos");
  const [soloTechadas, setSoloTechadas] = useState(false);
  const [orden, setOrden] = useState<Orden>("rating");
  const [busqueda, setBusqueda] = useState("");

  const distritos = _.uniq(canchas.map((c) => c.distrito)).sort();

  // TODO(sesión 5): este cálculo se repite en cada render → useMemo
  const filtradas = canchas.filter(
    (c) =>
      (deporte === "todos" || c.deporte === deporte) &&
      (distrito === "todos" || c.distrito === distrito) &&
      (!soloTechadas || c.techada) &&
      c.nombre.toLowerCase().includes(busqueda.toLowerCase()),
  );
  const ordenadas =
    orden === "rating"
      ? _.orderBy(filtradas, ["rating"], ["desc"])
      : _.orderBy(filtradas, ["precioHora"], [orden === "precio-asc" ? "asc" : "desc"]);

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
        <label className="flex items-center gap-2 text-sm text-slate-600 sm:col-span-2 lg:col-span-5">
          <input
            type="checkbox"
            checked={soloTechadas}
            onChange={(e) => setSoloTechadas(e.target.checked)}
            className="h-4 w-4 accent-brand-600"
          />
          Solo canchas techadas
        </label>
      </div>

      <p className="text-sm text-slate-500">
        {ordenadas.length} {ordenadas.length === 1 ? "cancha encontrada" : "canchas encontradas"}
      </p>

      {ordenadas.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          No encontramos canchas con esos filtros. Prueba con otro deporte o distrito.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {ordenadas.map((c) => (
            <CanchaCard key={c.id} cancha={c} />
          ))}
        </div>
      )}
    </div>
  );
}
