import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

class ErrorDePruebaServidor extends Error {
  constructor() {
    super("Error de prueba desde una Serverless Function de CanchaYa");
    this.name = "ErrorDePruebaServidor";
  }
}

// GET /api/debug-sentry → lanza un error a propósito para verlo en Sentry
export function GET() {
  if (process.env.VERCEL_ENV === "production" && process.env.HABILITAR_DEBUG !== "true") {
    return NextResponse.json({ error: "Deshabilitado en producción" }, { status: 404 });
  }
  throw new ErrorDePruebaServidor();
}
