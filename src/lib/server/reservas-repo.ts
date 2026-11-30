import "server-only";
import { getCancha } from "@/lib/canchas";
import { ocupadasDemo, precioTurno } from "@/lib/slots";
import type { NuevaReserva, Reserva } from "@/lib/types";
import { getSupabase } from "./supabase";

export class TurnoOcupadoError extends Error {
  constructor() {
    super("Ese horario acaba de ser reservado. Elige otro.");
  }
}

export interface ReservasRepo {
  readonly origen: "supabase" | "memoria";
  ocupadas(canchaId: string, fecha: string): Promise<number[]>;
  crear(nueva: NuevaReserva): Promise<Reserva>;
  listarPorEmail(email: string): Promise<Reserva[]>;
  listarPorFecha(fecha: string): Promise<Reserva[]>;
  cancelar(id: string, email: string): Promise<boolean>;
  ping(): Promise<void>;
}

// ── Supabase ─────────────────────────────────────────────────
type Fila = {
  id: string;
  cancha_id: string;
  fecha: string;
  hora: number;
  nombre: string;
  email: string;
  telefono: string;
  precio: number | string;
  creada_en: string;
};

const aReserva = (f: Fila): Reserva => ({
  id: f.id,
  canchaId: f.cancha_id,
  fecha: f.fecha,
  hora: f.hora,
  nombre: f.nombre,
  email: f.email,
  telefono: f.telefono,
  precio: Number(f.precio),
  creadaEn: f.creada_en,
});

function repoSupabase(): ReservasRepo {
  const db = getSupabase()!;
  return {
    origen: "supabase",
    async ocupadas(canchaId, fecha) {
      const { data, error } = await db.from("reservas").select("hora").eq("cancha_id", canchaId).eq("fecha", fecha);
      if (error) throw error;
      return data.map((r) => r.hora as number);
    },
    async crear(nueva) {
      const cancha = getCancha(nueva.canchaId)!;
      const { data, error } = await db
        .from("reservas")
        .insert({
          cancha_id: nueva.canchaId,
          fecha: nueva.fecha,
          hora: nueva.hora,
          nombre: nueva.nombre,
          email: nueva.email.toLowerCase(),
          telefono: nueva.telefono,
          precio: precioTurno(cancha, nueva.hora),
        })
        .select()
        .single();
      if (error?.code === "23505") throw new TurnoOcupadoError(); // unique_violation
      if (error) throw error;
      return aReserva(data as Fila);
    },
    async listarPorEmail(email) {
      const { data, error } = await db
        .from("reservas")
        .select("*")
        .eq("email", email.toLowerCase())
        .order("fecha")
        .order("hora");
      if (error) throw error;
      return (data as Fila[]).map(aReserva);
    },
    async listarPorFecha(fecha) {
      const { data, error } = await db.from("reservas").select("*").eq("fecha", fecha).order("hora");
      if (error) throw error;
      return (data as Fila[]).map(aReserva);
    },
    async cancelar(id, email) {
      const { data, error } = await db.from("reservas").delete().eq("id", id).eq("email", email.toLowerCase()).select("id");
      if (error) throw error;
      return data.length > 0;
    },
    async ping() {
      const { error } = await db.from("reservas").select("id", { head: true, count: "exact" }).limit(1);
      if (error) throw error;
    },
  };
}

// ── Memoria (fallback para desarrollo sin Supabase) ──────────
// ⚠️ En Vercel cada función serverless tiene su propia memoria:
// los datos se pierden. Sirve solo para probar en local.
const g = globalThis as unknown as { __reservas?: Reserva[] };
const memoria = (g.__reservas ??= []);

const repoMemoria: ReservasRepo = {
  origen: "memoria",
  async ocupadas(canchaId, fecha) {
    const propias = memoria.filter((r) => r.canchaId === canchaId && r.fecha === fecha).map((r) => r.hora);
    return [...ocupadasDemo(canchaId, fecha), ...propias];
  },
  async crear(nueva) {
    if ((await this.ocupadas(nueva.canchaId, nueva.fecha)).includes(nueva.hora)) throw new TurnoOcupadoError();
    const reserva: Reserva = {
      ...nueva,
      email: nueva.email.toLowerCase(),
      id: crypto.randomUUID(),
      precio: precioTurno(getCancha(nueva.canchaId)!, nueva.hora),
      creadaEn: new Date().toISOString(),
    };
    memoria.push(reserva);
    return reserva;
  },
  async listarPorEmail(email) {
    return memoria
      .filter((r) => r.email === email.toLowerCase())
      .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
  },
  async listarPorFecha(fecha) {
    return memoria.filter((r) => r.fecha === fecha).sort((a, b) => a.hora - b.hora);
  },
  async cancelar(id, email) {
    const i = memoria.findIndex((r) => r.id === id && r.email === email.toLowerCase());
    if (i === -1) return false;
    memoria.splice(i, 1);
    return true;
  },
  async ping() {},
};

export function getReservasRepo(): ReservasRepo {
  return getSupabase() ? repoSupabase() : repoMemoria;
}
