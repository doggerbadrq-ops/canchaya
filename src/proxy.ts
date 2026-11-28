import { NextResponse, type NextRequest } from "next/server";

/**
 * Subdominios → secciones de la app (un solo proyecto en Vercel):
 *   admin.midominio.com/...  →  /admin/...
 *   api.midominio.com/...    →  /api/...
 *
 * Para probar en local:  http://admin.localhost:3000  y  http://api.localhost:3000/health
 */
export function proxy(req: NextRequest) {
  const host = (req.headers.get("host") ?? "").toLowerCase();
  const subdominio = host.split(".")[0];
  const { pathname } = req.nextUrl;

  if (subdominio === "admin" && !pathname.startsWith("/admin")) {
    return NextResponse.rewrite(new URL(`/admin${pathname === "/" ? "" : pathname}`, req.url));
  }
  if (subdominio === "api" && !pathname.startsWith("/api")) {
    return NextResponse.rewrite(new URL(`/api${pathname}`, req.url));
  }
  return NextResponse.next();
}

export const config = {
  // No pasamos por el proxy los archivos estáticos
  matcher: ["/((?!_next/static|_next/image|images/|favicon.ico|icon.svg).*)"],
};
