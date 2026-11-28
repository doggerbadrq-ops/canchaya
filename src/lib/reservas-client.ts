"use client";

import { getCancha } from "./canchas";
import { ocupadasDemo, precioTurno } from "./slots";
import type { NuevaReserva, Reserva } from "./types";

// ─────────────────────────────────────────────────────────────
// Versión inicial (main): las reservas viven en el navegador
// (localStorage) y la disponibilidad es simulada.
// En la sesión 2 este archivo pasa a llamar a la API serverless
// (/api/...) que guarda en Supabase.
// ─────────────────────────────────────────────────────────────
const KEY = "canchaya:reservas";

function leer(): Reserva[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Reserva[];
  } catch {
    return [];
  }
}

function escribir(reservas: Reserva[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(reservas));
  } catch {
    // modo privado o almacenamiento lleno: ignoramos
  }
}

export async function obtenerOcupadas(canchaId: string, fecha: string): Promise<number[]> {
  const propias = leer()
    .filter((r) => r.canchaId === canchaId && r.fecha === fecha)
    .map((r) => r.hora);
  return [...ocupadasDemo(canchaId, fecha), ...propias];
}

export async function crearReserva(nueva: NuevaReserva): Promise<Reserva> {
  const cancha = getCancha(nueva.canchaId);
  if (!cancha) throw new Error("La cancha no existe");
  const ocupadas = await obtenerOcupadas(nueva.canchaId, nueva.fecha);
  if (ocupadas.includes(nueva.hora)) throw new Error("Ese horario acaba de ser reservado. Elige otro.");

  const reserva: Reserva = {
    ...nueva,
    id: crypto.randomUUID(),
    precio: precioTurno(cancha, nueva.hora),
    creadaEn: new Date().toISOString(),
  };
  escribir([...leer(), reserva]);
  return reserva;
}

export async function listarReservas(email?: string): Promise<Reserva[]> {
  const todas = leer();
  const filtradas = email ? todas.filter((r) => r.email.toLowerCase() === email.toLowerCase()) : todas;
  return filtradas.sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
}

export async function cancelarReserva(id: string): Promise<void> {
  escribir(leer().filter((r) => r.id !== id));
}
