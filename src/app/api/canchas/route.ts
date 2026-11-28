import { NextResponse } from "next/server";
import { getCanchas } from "@/lib/canchas";

// GET /api/canchas → catálogo completo
export function GET() {
  return NextResponse.json({ canchas: getCanchas() });
}
