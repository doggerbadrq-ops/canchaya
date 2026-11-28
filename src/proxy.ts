import { NextResponse, type NextRequest } from "next/server";
import { cabecerasCors } from "@/lib/server/cors";

/**
 * 1. Subdominios → secciones de la app (sesión 3)
 *      admin.midominio.com/...  →  /admin/...
 *      api.midominio.com/...    →  /api/...
 * 2. Protección del panel /admin con Basic Auth (sesión 5)
 * 3. CORS para /api/* (sesión 5)
 *
 * Para probar en local:  http://admin.localhost:3000  y  http://api.localhost:3000/health
 */
export function proxy(req: NextRequest) {
  const host = (req.headers.get("host") ?? "").toLowerCase();
  const subdominio = host.split(".")[0];
  const { pathname } = req.nextUrl;

  const destino =
    subdominio === "admin" && !pathname.startsWith("/admin")
      ? `/admin${pathname === "/" ? "" : pathname}`
      : subdominio === "api" && !pathname.startsWith("/api")
        ? `/api${pathname}`
        : pathname;

  // ── /admin: Basic Auth ─────────────────────────────────────
  if (destino.startsWith("/admin") && !autorizadoAdmin(req)) {
    return new NextResponse("Autenticación requerida", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="CanchaYa Admin", charset="UTF-8"' },
    });
  }

  // ── /api: CORS ─────────────────────────────────────────────
  if (destino.startsWith("/api")) {
    const cors = cabecerasCors(req.headers.get("origin"));
    if (req.method === "OPTIONS") return new NextResponse(null, { status: 204, headers: cors });
    const res = destino === pathname ? NextResponse.next() : NextResponse.rewrite(new URL(destino, req.url));
    for (const [k, v] of Object.entries(cors)) res.headers.set(k, v);
    return res;
  }

  return destino === pathname ? NextResponse.next() : NextResponse.rewrite(new URL(destino, req.url));
}

function autorizadoAdmin(req: NextRequest): boolean {
  const usuario = process.env.ADMIN_USER;
  const clave = process.env.ADMIN_PASSWORD;
  // Sin credenciales configuradas: abierto solo en desarrollo local
  if (!usuario || !clave) return process.env.NODE_ENV === "development";

  const auth = req.headers.get("authorization");
  if (!auth?.startsWith("Basic ")) return false;
  const [u, ...resto] = atob(auth.slice(6)).split(":");
  return iguales(u, usuario) && iguales(resto.join(":"), clave);
}

/** Comparación en tiempo constante para no filtrar información por timing. */
function iguales(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export const config = {
  // No pasamos por el proxy los archivos estáticos
  matcher: ["/((?!_next/static|_next/image|images/|favicon.ico|icon.svg).*)"],
};
