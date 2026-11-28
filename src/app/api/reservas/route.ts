import { NextResponse, type NextRequest } from "next/server";
import { TurnoOcupadoError, getReservasRepo } from "@/lib/server/reservas-repo";
import { validarNuevaReserva } from "@/lib/validacion";

// POST /api/reservas → crea una reserva
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const resultado = validarNuevaReserva(body);
  if (!resultado.ok) return NextResponse.json({ error: resultado.error }, { status: 400 });

  try {
    const reserva = await getReservasRepo().crear(resultado.data);
    return NextResponse.json({ reserva }, { status: 201 });
  } catch (err) {
    if (err instanceof TurnoOcupadoError) return NextResponse.json({ error: err.message }, { status: 409 });
    console.error("Error creando reserva", err);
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
