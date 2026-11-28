/**
 * CORS: el navegador bloquea que otra web (otro "origen") llame a nuestra API
 * salvo que nosotros lo permitamos explícitamente con estos headers.
 * Solo afecta a navegadores: curl o un servidor pueden llamar igual
 * (por eso CORS NO reemplaza a la autenticación ni al rate limiting).
 */
export function origenesPermitidos(): string[] {
  return (process.env.ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
}

export function cabecerasCors(origen: string | null): Record<string, string> {
  if (!origen || !origenesPermitidos().includes(origen)) return {};
  return {
    "Access-Control-Allow-Origin": origen, // nunca "*" si hay datos de usuarios
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}
