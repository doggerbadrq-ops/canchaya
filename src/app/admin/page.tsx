import type { Metadata } from "next";
import Link from "next/link";
import { getCancha } from "@/lib/canchas";
import { getReservasRepo } from "@/lib/server/reservas-repo";
import { etiquetaHora, formatearFecha, formatearSoles, proximosDias } from "@/lib/slots";
import { esFechaValida } from "@/lib/validacion";

export const metadata: Metadata = { title: "Panel de administración", robots: { index: false } };
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ fecha?: string }> };

// TODO(sesión 5): este panel está abierto a cualquiera → protegerlo con autenticación
export default async function AdminPage({ searchParams }: Props) {
  const { fecha: fechaParam } = await searchParams;
  const fecha = esFechaValida(fechaParam) ? fechaParam : formatearFecha(new Date());
  const repo = getReservasRepo();
  const reservas = await repo.listarPorFecha(fecha);
  const total = reservas.reduce((s, r) => s + r.precio, 0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-brand-700">Panel de administración</p>
          <h1 className="text-3xl font-bold">Reservas del día</h1>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">Base de datos: {repo.origen}</span>
      </div>

      <div className="mt-6 flex gap-2 overflow-x-auto">
        {proximosDias(7).map((f) => (
          <Link
            key={f}
            href={`?fecha=${f}`}
            className={`rounded-lg border px-3 py-1.5 text-sm ${f === fecha ? "border-brand-600 bg-brand-600 text-white" : "border-slate-200 bg-white hover:border-brand-500"}`}
          >
            {f.slice(5)}
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          ["Reservas", reservas.length.toString()],
          ["Ingresos estimados", formatearSoles(total)],
          ["Canchas con reservas", new Set(reservas.map((r) => r.canchaId)).size.toString()],
        ].map(([k, v]) => (
          <div key={k} className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">{k}</p>
            <p className="mt-1 text-2xl font-bold">{v}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Horario</th>
              <th className="px-4 py-3 font-medium">Cancha</th>
              <th className="px-4 py-3 font-medium">Cliente</th>
              <th className="px-4 py-3 font-medium">Contacto</th>
              <th className="px-4 py-3 text-right font-medium">Monto</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {reservas.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                  Sin reservas para {fecha}.
                </td>
              </tr>
            )}
            {reservas.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3 font-medium">{etiquetaHora(r.hora)}</td>
                <td className="px-4 py-3">{getCancha(r.canchaId)?.nombre ?? r.canchaId}</td>
                <td className="px-4 py-3">{r.nombre}</td>
                <td className="px-4 py-3 text-slate-500">
                  {r.email} · {r.telefono}
                </td>
                <td className="px-4 py-3 text-right font-semibold">{formatearSoles(r.precio)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
