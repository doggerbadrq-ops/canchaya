import type { Cancha, Slot } from "./types";

/** Desde las 18:00 el turno cuesta 20% más (hora punta). */
export const HORA_PUNTA = 18;
export const RECARGO_HORA_PUNTA = 0.2;

export function pad(n: number): string {
  return n.toString().padStart(2, "0");
}

export function etiquetaHora(hora: number): string {
  return `${pad(hora)}:00 - ${pad(hora + 1)}:00`;
}

export function precioTurno(cancha: Pick<Cancha, "precioHora">, hora: number): number {
  const base = cancha.precioHora;
  return hora >= HORA_PUNTA ? Math.round(base * (1 + RECARGO_HORA_PUNTA)) : base;
}

/**
 * Genera los turnos de una cancha para un día.
 * `ocupadas` son las horas ya reservadas.
 * `ahora` permite bloquear turnos que ya pasaron (si la fecha es hoy).
 */
export function generarSlots(
  cancha: Pick<Cancha, "apertura" | "cierre" | "precioHora">,
  fecha: string,
  ocupadas: number[] = [],
  ahora: Date = new Date(),
): Slot[] {
  const hoy = formatearFecha(ahora);
  const slots: Slot[] = [];
  for (let hora = cancha.apertura; hora < cancha.cierre; hora++) {
    const yaPaso = fecha < hoy || (fecha === hoy && hora <= ahora.getHours());
    slots.push({
      hora,
      etiqueta: etiquetaHora(hora),
      precio: precioTurno(cancha, hora),
      disponible: !yaPaso && !ocupadas.includes(hora),
    });
  }
  return slots;
}

/** YYYY-MM-DD en hora local */
export function formatearFecha(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function proximosDias(cantidad: number, desde: Date = new Date()): string[] {
  const dias: string[] = [];
  for (let i = 0; i < cantidad; i++) {
    const d = new Date(desde);
    d.setDate(desde.getDate() + i);
    dias.push(formatearFecha(d));
  }
  return dias;
}

/**
 * Datos de demo: simula horas ocupadas de forma determinística
 * (misma cancha + misma fecha = mismas horas ocupadas).
 */
export function ocupadasDemo(canchaId: string, fecha: string): number[] {
  let seed = 0;
  for (const ch of canchaId + fecha) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const ocupadas: number[] = [];
  for (let hora = 6; hora < 23; hora++) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    if (seed % 100 < 30) ocupadas.push(hora);
  }
  return ocupadas;
}

export function formatearSoles(monto: number): string {
  return `S/ ${monto.toFixed(2)}`;
}
