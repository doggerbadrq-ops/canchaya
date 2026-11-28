import { z } from "zod";
import { getCancha } from "./canchas";
import type { NuevaReserva } from "./types";

// Sesión 5: validación declarativa con Zod.
// Regla de oro: NUNCA confiar en lo que llega del cliente, aunque el formulario ya valide.

export const fechaSchema = z.iso.date({ error: "Fecha inválida (YYYY-MM-DD)" });

export const nuevaReservaSchema = z
  .object({
    canchaId: z.string().max(60),
    fecha: fechaSchema,
    hora: z.number().int(),
    nombre: z.string().trim().min(2, "Nombre requerido").max(80, "Nombre demasiado largo"),
    email: z.email("Email inválido").max(120).transform((e) => e.toLowerCase()),
    telefono: z.string().regex(/^9\d{8}$/, "Celular inválido (9 dígitos)"),
  })
  .strict() // rechaza campos extra (ej. alguien enviando "precio": 1)
  .superRefine((r, ctx) => {
    const cancha = getCancha(r.canchaId);
    if (!cancha) {
      ctx.addIssue({ code: "custom", path: ["canchaId"], message: "La cancha no existe" });
      return;
    }
    if (r.hora < cancha.apertura || r.hora >= cancha.cierre) {
      ctx.addIssue({ code: "custom", path: ["hora"], message: "Hora fuera del horario de la cancha" });
    }
  });

export function esFechaValida(fecha: unknown): fecha is string {
  return fechaSchema.safeParse(fecha).success;
}

export function validarNuevaReserva(body: unknown): { ok: true; data: NuevaReserva } | { ok: false; error: string } {
  const r = nuevaReservaSchema.safeParse(body);
  if (!r.success) return { ok: false, error: r.error.issues[0]?.message ?? "Datos inválidos" };
  return { ok: true, data: r.data };
}
