import Link from "next/link";

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-white">⚽</span>
          <span className="text-lg">
            Cancha<span className="text-brand-600">Ya</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1 text-sm font-medium sm:gap-4">
          <Link href="/canchas" className="rounded-md px-3 py-2 text-slate-600 hover:bg-slate-100 hover:text-ink">
            Canchas
          </Link>
          <Link href="/mis-reservas" className="rounded-md px-3 py-2 text-slate-600 hover:bg-slate-100 hover:text-ink">
            Mis reservas
          </Link>
          <Link
            href="/canchas"
            className="hidden rounded-lg bg-brand-600 px-4 py-2 text-white shadow-sm hover:bg-brand-700 sm:inline-block"
          >
            Reservar ahora
          </Link>
        </nav>
      </div>
    </header>
  );
}
