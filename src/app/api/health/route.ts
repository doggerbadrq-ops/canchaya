import { NextResponse } from "next/server";
import { getReservasRepo } from "@/lib/server/reservas-repo";

export const dynamic = "force-dynamic";

// GET /api/health → estado del despliegue (útil para verificar previews)
export function GET() {
  return NextResponse.json({
    status: "ok",
    entorno: process.env.VERCEL_ENV ?? "local",
    commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "dev",
    rama: process.env.VERCEL_GIT_COMMIT_REF ?? "local",
    region: process.env.VERCEL_REGION ?? "local",
    baseDeDatos: getReservasRepo().origen,
    hora: new Date().toISOString(),
  });
}
