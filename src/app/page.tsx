import Link from "next/link";
import { CanchaCard } from "@/components/CanchaCard";
import { DEPORTES, getCanchas } from "@/lib/canchas";

const PASOS = [
  { titulo: "Busca", texto: "Filtra por deporte, distrito o si quieres cancha techada." },
  { titulo: "Elige tu horario", texto: "Ve la disponibilidad real de los próximos 7 días." },
  { titulo: "Juega", texto: "Confirmación inmediata. Solo llega y disfruta el partido." },
];

export default function HomePage() {
  const destacadas = [...getCanchas()].sort((a, b) => b.rating - a.rating).slice(0, 3);

  return (
    <>
      <section className="border-b border-slate-200 bg-gradient-to-b from-brand-50 to-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2 md:items-center md:py-24">
          <div>
            <span className="inline-block rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">
              +{getCanchas().length} canchas en Lima
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
              Reserva tu cancha en <span className="text-brand-600">minutos</span>, no en llamadas.
            </h1>
            <p className="mt-4 max-w-md text-lg text-slate-600">
              Fútbol, pádel, tenis, vóley y básquet. Mira los horarios libres y reserva al toque.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/canchas" className="rounded-xl bg-brand-600 px-6 py-3 font-semibold text-white shadow-sm hover:bg-brand-700">
                Ver canchas disponibles
              </Link>
              <Link href="/mis-reservas" className="rounded-xl border border-slate-300 bg-white px-6 py-3 font-semibold hover:bg-slate-50">
                Mis reservas
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {Object.entries(DEPORTES).map(([id, nombre]) => (
              <div key={id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">Deporte</p>
                <p className="text-lg font-semibold">{nombre}</p>
              </div>
            ))}
            <div className="rounded-2xl bg-brand-600 p-5 text-white shadow-sm">
              <p className="text-sm text-brand-100">Hora punta</p>
              <p className="text-lg font-semibold">desde las 18:00</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-2xl font-bold">¿Cómo funciona?</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {PASOS.map((p, i) => (
            <div key={p.titulo} className="rounded-2xl border border-slate-200 bg-white p-6">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 font-bold text-brand-700">{i + 1}</span>
              <h3 className="mt-4 font-semibold">{p.titulo}</h3>
              <p className="mt-1 text-sm text-slate-600">{p.texto}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-bold">Las mejor valoradas</h2>
          <Link href="/canchas" className="text-sm font-medium text-brand-700 hover:underline">
            Ver todas →
          </Link>
        </div>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {destacadas.map((c) => (
            <CanchaCard key={c.id} cancha={c} />
          ))}
        </div>
      </section>
    </>
  );
}
