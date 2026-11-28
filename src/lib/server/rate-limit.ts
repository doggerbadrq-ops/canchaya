/**
 * Rate limiting con ventana deslizante, en memoria.
 *
 * ⚠️ Limitación: en Vercel cada instancia de la función tiene su propia memoria,
 * así que el límite es "por instancia". Para un límite global usa un almacén
 * compartido: Upstash Redis (@upstash/ratelimit) o Vercel Firewall → Rate Limiting.
 * La interfaz es la misma, así que el cambio queda encapsulado aquí.
 */
export interface ResultadoLimite {
  ok: boolean;
  limite: number;
  restantes: number;
  reintentarEnSeg: number;
}

const ventanas = new Map<string, number[]>();

export function limitar(clave: string, limite: number, ventanaMs: number, ahora = Date.now()): ResultadoLimite {
  const desde = ahora - ventanaMs;
  const hits = (ventanas.get(clave) ?? []).filter((t) => t > desde);

  if (hits.length >= limite) {
    ventanas.set(clave, hits);
    return { ok: false, limite, restantes: 0, reintentarEnSeg: Math.ceil((hits[0] + ventanaMs - ahora) / 1000) };
  }
  hits.push(ahora);
  ventanas.set(clave, hits);

  // limpieza simple para no crecer sin fin
  if (ventanas.size > 10_000) {
    for (const [k, v] of ventanas) if (v.every((t) => t <= desde)) ventanas.delete(k);
  }
  return { ok: true, limite, restantes: limite - hits.length, reintentarEnSeg: 0 };
}

/** IP del cliente detrás de la CDN de Vercel. */
export function ipCliente(headers: Headers): string {
  return headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "desconocida";
}

export function cabecerasLimite(r: ResultadoLimite): Record<string, string> {
  const h: Record<string, string> = {
    "RateLimit-Limit": String(r.limite),
    "RateLimit-Remaining": String(r.restantes),
  };
  if (!r.ok) h["Retry-After"] = String(r.reintentarEnSeg);
  return h;
}
