import { describe, expect, it } from "vitest";
import { limitar } from "./rate-limit";

describe("limitar", () => {
  it("permite hasta el límite y luego bloquea", () => {
    const clave = "test-" + Math.random();
    const t = 1_000_000;
    expect(limitar(clave, 2, 60_000, t).ok).toBe(true);
    expect(limitar(clave, 2, 60_000, t + 1).ok).toBe(true);
    const bloqueado = limitar(clave, 2, 60_000, t + 2);
    expect(bloqueado.ok).toBe(false);
    expect(bloqueado.reintentarEnSeg).toBe(60);
  });

  it("vuelve a permitir cuando pasa la ventana", () => {
    const clave = "test-" + Math.random();
    limitar(clave, 1, 1_000, 0);
    expect(limitar(clave, 1, 1_000, 500).ok).toBe(false);
    expect(limitar(clave, 1, 1_000, 1_001).ok).toBe(true);
  });
});
