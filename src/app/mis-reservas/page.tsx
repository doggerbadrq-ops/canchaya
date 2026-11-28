import type { Metadata } from "next";
import { MisReservas } from "@/components/MisReservas";

export const metadata: Metadata = { title: "Mis reservas" };

export default function MisReservasPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">Mis reservas</h1>
      <p className="mt-1 text-slate-600">Tus próximos partidos.</p>
      <div className="mt-6">
        <MisReservas />
      </div>
    </div>
  );
}
