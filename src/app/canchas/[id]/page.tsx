import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Reservador } from "@/components/Reservador";
import { DEPORTES, getCancha, getCanchas } from "@/lib/canchas";
import { HORA_PUNTA, formatearSoles, precioTurno } from "@/lib/slots";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return getCanchas().map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const cancha = getCancha(id);
  return { title: cancha?.nombre ?? "Cancha no encontrada", description: cancha?.descripcion };
}

export default async function CanchaPage({ params }: Props) {
  const { id } = await params;
  const cancha = getCancha(id);
  if (!cancha) notFound();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link href="/canchas" className="text-sm text-slate-500 hover:text-ink">
        ← Volver a canchas
      </Link>
      <div className="mt-4 grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="relative aspect-[3/2] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            {/* Es la imagen LCP de la página → preload para que se descargue primero */}
            <Image
              src={cancha.imagen}
              alt={cancha.nombre}
              fill
              preload
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="mt-6">
            <p className="text-sm font-medium text-brand-700">
              {DEPORTES[cancha.deporte]} · {cancha.distrito}
            </p>
            <h1 className="mt-1 text-3xl font-bold">{cancha.nombre}</h1>
            <p className="mt-1 text-slate-500">{cancha.direccion}</p>
            <p className="mt-4 text-slate-700">{cancha.descripcion}</p>
            <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ["Capacidad", cancha.capacidad],
                ["Tipo", cancha.techada ? "Techada" : "Al aire libre"],
                ["Horario", `${cancha.apertura}:00 – ${cancha.cierre}:00`],
                ["Valoración", `★ ${cancha.rating.toFixed(1)}`],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl border border-slate-200 bg-white p-3">
                  <dt className="text-xs text-slate-500">{k}</dt>
                  <dd className="font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <aside className="lg:col-span-2">
          <div className="sticky top-20 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-baseline justify-between border-b border-slate-100 pb-4">
              <p>
                <span className="text-2xl font-bold">{formatearSoles(cancha.precioHora)}</span>
                <span className="text-slate-500"> / hora</span>
              </p>
              <p className="text-xs text-slate-500">
                {formatearSoles(precioTurno(cancha, HORA_PUNTA))} desde las {HORA_PUNTA}:00
              </p>
            </div>
            <Reservador cancha={cancha} />
          </div>
        </aside>
      </div>
    </div>
  );
}
