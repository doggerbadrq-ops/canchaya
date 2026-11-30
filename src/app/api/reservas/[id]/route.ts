import { NextResponse, type NextRequest } from "next/server";
import { getReservasRepo } from "@/lib/server/reservas-repo";

// DELETE /api/reservas/:id?email=... → cancela una reserva propia
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const email = req.nextUrl.searchParams.get("email");
  if (!email) return NextResponse.json({ error: "Falta el parámetro email" }, { status: 400 });

  const ok = await getReservasRepo().cancelar(id, email);
  if (!ok) return NextResponse.json({ error: "Reserva no encontrada" }, { status: 404 });
  return new NextResponse(null, { status: 204 });
}
