"use client";

import type { NuevaReserva, Reserva } from "./types";

// ─────────────────────────────────────────────────────────────
// Sesión 2: el frontend ya no guarda nada en el navegador.
// Todo pasa por la API serverless (/api/...) que guarda en Supabase.
// ─────────────────────────────────────────────────────────────

async function pedir<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
  if (res.status === 204) return undefined as T;
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? `Error ${res.status}`);
  return json as T;
}

export async function obtenerOcupadas(canchaId: string, fecha: string): Promise<number[]> {
  const { ocupadas } = await pedir<{ ocupadas: number[] }>(
    `/api/canchas/${encodeURIComponent(canchaId)}/disponibilidad?fecha=${fecha}`,
    { cache: "no-store" },
  );
  return ocupadas;
}

export async function crearReserva(nueva: NuevaReserva): Promise<Reserva> {
  const { reserva } = await pedir<{ reserva: Reserva }>("/api/reservas", { method: "POST", body: JSON.stringify(nueva) });
  recordarEmail(nueva.email);
  return reserva;
}

export async function listarReservas(email: string): Promise<Reserva[]> {
  const { reservas } = await pedir<{ reservas: Reserva[] }>(`/api/reservas?email=${encodeURIComponent(email)}`);
  return reservas;
}

export async function cancelarReserva(id: string, email: string): Promise<void> {
  await pedir<void>(`/api/reservas/${id}?email=${encodeURIComponent(email)}`, { method: "DELETE" });
}

// Recordamos el último email usado para no pedirlo de nuevo en "Mis reservas"
const KEY_EMAIL = "canchaya:email";
export function recordarEmail(email: string) {
  try {
    localStorage.setItem(KEY_EMAIL, email);
  } catch {}
}
export function emailRecordado(): string {
  try {
    return localStorage.getItem(KEY_EMAIL) ?? "";
  } catch {
    return "";
  }
}
