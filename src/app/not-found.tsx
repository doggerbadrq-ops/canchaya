import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-6xl font-extrabold text-brand-600">404</p>
      <h1 className="mt-4 text-2xl font-bold">Esta cancha no existe… o ya la demolieron</h1>
      <p className="mt-2 text-slate-600">Revisa la dirección o vuelve al listado.</p>
      <Link href="/canchas" className="mt-6 inline-block rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700">
        Ver canchas
      </Link>
    </div>
  );
}
