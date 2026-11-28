import { NextResponse, type NextRequest } from "next/server";
import { getCancha } from "@/lib/canchas";
import { getReservasRepo } from "@/lib/server/reservas-repo";
import { generarSlots } from "@/lib/slots";
import { esFechaValida } from "@/lib/validacion";

// GET /api/canchas/:id/disponibilidad?fecha=YYYY-MM-DD
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const fecha = req.nextUrl.searchParams.get("fecha");

  const cancha = getCancha(id);
  if (!cancha) return NextResponse.json({ error: "La cancha no existe" }, { status: 404 });
  if (!esFechaValida(fecha)) return NextResponse.json({ error: "Fecha inválida (YYYY-MM-DD)" }, { status: 400 });

  const ocupadas = await getReservasRepo().ocupadas(id, fecha);
  return NextResponse.json({ canchaId: id, fecha, ocupadas, slots: generarSlots(cancha, fecha, ocupadas) });
}
