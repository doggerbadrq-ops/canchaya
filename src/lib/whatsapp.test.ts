import { describe, expect, it } from "vitest";
import { enlaceWhatsApp, mensajeReserva } from "./whatsapp";

describe("whatsapp", () => {
  const cancha = { nombre: "Pádel Club Surco", direccion: "Av. Primavera 2050" };
  const reserva = { fecha: "2030-05-10", hora: 19, precio: 108 };

  it("incluye cancha, fecha, horario y precio en el mensaje", () => {
    const msg = mensajeReserva(cancha, reserva);
    expect(msg).toContain("Pádel Club Surco");
    expect(msg).toContain("2030-05-10 · 19:00 - 20:00");
    expect(msg).toContain("S/ 108.00");
  });

  it("codifica el mensaje en la URL de wa.me", () => {
    expect(enlaceWhatsApp("hola mundo")).toBe("https://wa.me/?text=hola%20mundo");
  });
});
