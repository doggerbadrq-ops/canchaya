import { describe, expect, it } from "vitest";
import { generarSlots, ocupadasDemo, precioTurno, proximosDias } from "./slots";

const cancha = { apertura: 8, cierre: 12, precioHora: 100 };

describe("generarSlots", () => {
  it("genera un turno por hora entre apertura y cierre", () => {
    const slots = generarSlots(cancha, "2099-01-01");
    expect(slots.map((s) => s.hora)).toEqual([8, 9, 10, 11]);
    expect(slots[0].etiqueta).toBe("08:00 - 09:00");
  });

  it("marca como no disponibles las horas ocupadas", () => {
    const slots = generarSlots(cancha, "2099-01-01", [9]);
    expect(slots.find((s) => s.hora === 9)?.disponible).toBe(false);
    expect(slots.find((s) => s.hora === 10)?.disponible).toBe(true);
  });

  it("bloquea los turnos que ya pasaron hoy", () => {
    const ahora = new Date(2030, 0, 1, 9, 30);
    const slots = generarSlots(cancha, "2030-01-01", [], ahora);
    expect(slots.filter((s) => s.disponible).map((s) => s.hora)).toEqual([10, 11]);
  });
});

describe("precioTurno", () => {
  it("aplica 20% de recargo en hora punta", () => {
    expect(precioTurno({ precioHora: 100 }, 17)).toBe(100);
    expect(precioTurno({ precioHora: 100 }, 18)).toBe(120);
  });
});

describe("helpers", () => {
  it("proximosDias devuelve fechas consecutivas", () => {
    expect(proximosDias(3, new Date(2030, 0, 31))).toEqual(["2030-01-31", "2030-02-01", "2030-02-02"]);
  });

  it("ocupadasDemo es determinístico", () => {
    expect(ocupadasDemo("a", "2030-01-01")).toEqual(ocupadasDemo("a", "2030-01-01"));
  });
});
