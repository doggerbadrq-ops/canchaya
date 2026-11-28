import { getCancha } from "./canchas";
import type { NuevaReserva } from "./types";

const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CELULAR = /^9\d{8}$/;

export function esFechaValida(fecha: unknown): fecha is string {
  return typeof fecha === "string" && FECHA.test(fecha) && !Number.isNaN(Date.parse(fecha));
}

/** Validación manual (en la sesión 5 la reemplazamos por Zod). */
export function validarNuevaReserva(body: unknown): { ok: true; data: NuevaReserva } | { ok: false; error: string } {
  if (typeof body !== "object" || body === null) return { ok: false, error: "Body inválido" };
  const b = body as Record<string, unknown>;
  const cancha = typeof b.canchaId === "string" ? getCancha(b.canchaId) : undefined;
  if (!cancha) return { ok: false, error: "La cancha no existe" };
  if (!esFechaValida(b.fecha)) return { ok: false, error: "Fecha inválida (YYYY-MM-DD)" };
  if (typeof b.hora !== "number" || !Number.isInteger(b.hora) || b.hora < cancha.apertura || b.hora >= cancha.cierre)
    return { ok: false, error: "Hora fuera del horario de la cancha" };
  if (typeof b.nombre !== "string" || b.nombre.trim().length < 2) return { ok: false, error: "Nombre requerido" };
  if (typeof b.email !== "string" || !EMAIL.test(b.email)) return { ok: false, error: "Email inválido" };
  if (typeof b.telefono !== "string" || !CELULAR.test(b.telefono)) return { ok: false, error: "Celular inválido (9 dígitos)" };
  return {
    ok: true,
    data: { canchaId: cancha.id, fecha: b.fecha, hora: b.hora, nombre: b.nombre.trim(), email: b.email.trim(), telefono: b.telefono },
  };
}
