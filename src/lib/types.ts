export type Deporte = "futbol" | "padel" | "tenis" | "voley" | "basquet";

export interface Cancha {
  id: string;
  nombre: string;
  deporte: Deporte;
  distrito: string;
  direccion: string;
  precioHora: number; // en soles (S/)
  capacidad: string; // ej. "6 vs 6"
  techada: boolean;
  imagen: string;
  descripcion: string;
  apertura: number; // hora 0-23
  cierre: number; // hora 0-23 (último turno empieza en cierre - 1)
  rating: number;
}

export interface Slot {
  hora: number; // hora de inicio, 0-23
  etiqueta: string; // "19:00 - 20:00"
  precio: number;
  disponible: boolean;
}

export interface Reserva {
  id: string;
  canchaId: string;
  fecha: string; // YYYY-MM-DD
  hora: number;
  nombre: string;
  email: string;
  telefono: string;
  precio: number;
  creadaEn: string; // ISO
}

export type NuevaReserva = Omit<Reserva, "id" | "creadaEn" | "precio">;
