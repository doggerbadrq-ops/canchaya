import type { Metadata } from "next";
import { CanchasExplorer } from "@/components/CanchasExplorer";
import { getCanchas } from "@/lib/canchas";

export const metadata: Metadata = { title: "Canchas" };

export default function CanchasPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Canchas disponibles</h1>
      <p className="mt-1 text-slate-600">Encuentra la cancha ideal para tu próximo partido.</p>
      <div className="mt-6">
        <CanchasExplorer canchas={getCanchas()} />
      </div>
    </div>
  );
}
