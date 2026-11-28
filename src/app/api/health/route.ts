import { NextResponse } from "next/server";
import { logger } from "@/lib/server/logger";
import { getReservasRepo } from "@/lib/server/reservas-repo";

export const dynamic = "force-dynamic";

// GET /api/health → lo consulta UptimeRobot / Better Stack cada minuto.
// Responde 503 si la base de datos no responde, para que salte la alerta.
export async function GET() {
  const repo = getReservasRepo();
  const inicio = Date.now();
  let db: "ok" | "error" = "ok";
  try {
    await repo.ping();
  } catch (err) {
    db = "error";
    logger.error("health_db_error", { mensaje: err instanceof Error ? err.message : String(err) });
  }

  return NextResponse.json(
    {
      status: db === "ok" ? "ok" : "degradado",
      entorno: process.env.VERCEL_ENV ?? "local",
      commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "dev",
      rama: process.env.VERCEL_GIT_COMMIT_REF ?? "local",
      region: process.env.VERCEL_REGION ?? "local",
      baseDeDatos: { origen: repo.origen, estado: db, ms: Date.now() - inicio },
      hora: new Date().toISOString(),
    },
    { status: db === "ok" ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
