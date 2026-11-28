import { describe, expect, it } from "vitest";
import { validarNuevaReserva } from "./validacion";

const valida = {
  canchaId: "padel-surco",
  fecha: "2030-05-10",
  hora: 19,
  nombre: "Ana Torres",
  email: "ana@correo.pe",
  telefono: "987654321",
};

describe("validarNuevaReserva", () => {
  it("acepta una reserva válida", () => {
    expect(validarNuevaReserva(valida).ok).toBe(true);
  });

  it.each([
    ["cancha inexistente", { canchaId: "nope" }],
    ["fecha mal formada", { fecha: "10/05/2030" }],
    ["hora fuera de horario", { hora: 3 }],
    ["email inválido", { email: "ana" }],
    ["celular inválido", { telefono: "12345" }],
  ])("rechaza %s", (_, cambio) => {
    expect(validarNuevaReserva({ ...valida, ...cambio }).ok).toBe(false);
  });
});

describe("validarNuevaReserva (Zod)", () => {
  it("rechaza campos extra como el precio", () => {
    expect(validarNuevaReserva({ ...valida, precio: 1 }).ok).toBe(false);
  });

  it("normaliza el email a minúsculas", () => {
    const r = validarNuevaReserva({ ...valida, email: "ANA@Correo.PE" });
    expect(r.ok && r.data.email).toBe("ana@correo.pe");
  });
});
