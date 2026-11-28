import "server-only";

type Nivel = "info" | "warn" | "error";

/**
 * Logs estructurados en JSON: en Vercel → Logs puedes filtrar por
 * cualquier campo (ej. `evento:reserva_creada` o `nivel:error`).
 */
function log(nivel: Nivel, evento: string, datos: Record<string, unknown> = {}) {
  const linea = JSON.stringify({
    nivel,
    evento,
    entorno: process.env.VERCEL_ENV ?? "local",
    ts: new Date().toISOString(),
    ...datos,
  });
  if (nivel === "error") console.error(linea);
  else if (nivel === "warn") console.warn(linea);
  else console.log(linea);
}

export const logger = {
  info: (evento: string, datos?: Record<string, unknown>) => log("info", evento, datos),
  warn: (evento: string, datos?: Record<string, unknown>) => log("warn", evento, datos),
  error: (evento: string, datos?: Record<string, unknown>) => log("error", evento, datos),
};

/** Oculta parte del email para no guardar datos personales completos en los logs. */
export function enmascararEmail(email: string): string {
  const [usuario, dominio] = email.split("@");
  return `${usuario.slice(0, 2)}***@${dominio ?? ""}`;
}
