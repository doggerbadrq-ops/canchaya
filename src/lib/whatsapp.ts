import { etiquetaHora, formatearSoles } from "./slots";
import type { Cancha, Reserva } from "./types";

/** Arma el mensaje para invitar a los amigos al partido. */
export function mensajeReserva(cancha: Pick<Cancha, "nombre" | "direccion">, reserva: Pick<Reserva, "fecha" | "hora" | "precio">): string {
  return [
    `⚽ ¡Reservé cancha!`,
    `📍 ${cancha.nombre} — ${cancha.direccion}`,
    `📅 ${reserva.fecha} · ${etiquetaHora(reserva.hora)}`,
    `💰 ${formatearSoles(reserva.precio)} (a dividir 😉)`,
  ].join("\n");
}

export function enlaceWhatsApp(mensaje: string): string {
  return `https://wa.me/?text=${encodeURIComponent(mensaje)}`;
}
