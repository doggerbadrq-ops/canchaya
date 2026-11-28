import * as Sentry from "@sentry/nextjs";
import { NextResponse, type NextRequest } from "next/server";
import { enmascararEmail, logger } from "@/lib/server/logger";
import { TurnoOcupadoError, getReservasRepo } from "@/lib/server/reservas-repo";
import { validarNuevaReserva } from "@/lib/validacion";

// POST /api/reservas → crea una reserva
export async function POST(req: NextRequest) {
  const inicio = Date.now();
  const body = await req.json().catch(() => null);
  const resultado = validarNuevaReserva(body);
  if (!resultado.ok) {
    logger.warn("reserva_invalida", { motivo: resultado.error });
    return NextResponse.json({ error: resultado.error }, { status: 400 });
  }

  try {
    const reserva = await getReservasRepo().crear(resultado.data);
    logger.info("reserva_creada", {
      reservaId: reserva.id,
      canchaId: reserva.canchaId,
      fecha: reserva.fecha,
      hora: reserva.hora,
      email: enmascararEmail(reserva.email),
      ms: Date.now() - inicio,
    });
    return NextResponse.json({ reserva }, { status: 201 });
  } catch (err) {
    if (err instanceof TurnoOcupadoError) {
      logger.warn("turno_ocupado", { canchaId: resultado.data.canchaId, fecha: resultado.data.fecha, hora: resultado.data.hora });
      return NextResponse.json({ error: err.message }, { status: 409 });
    }
    logger.error("reserva_error", { mensaje: err instanceof Error ? err.message : String(err), ms: Date.now() - inicio });
    Sentry.captureException(err, { tags: { endpoint: "POST /api/reservas" } });
    return NextResponse.json({ error: "No pudimos crear la reserva" }, { status: 500 });
  }
}

// GET /api/reservas?email=... → reservas de un usuario
export async function GET(req: NextRequest) {
  const email = req.nextUrl.searchParams.get("email");
  if (!email) return NextResponse.json({ error: "Falta el parámetro email" }, { status: 400 });
  const reservas = await getReservasRepo().listarPorEmail(email);
  return NextResponse.json({ reservas });
}
