import { afterEach, describe, expect, it } from "vitest";
import { cabecerasCors } from "./cors";

describe("cabecerasCors", () => {
  afterEach(() => {
    delete process.env.ALLOWED_ORIGINS;
  });

  it("permite solo los orígenes configurados", () => {
    process.env.ALLOWED_ORIGINS = "https://app.canchaya.pe, https://partner.pe";
    expect(cabecerasCors("https://partner.pe")["Access-Control-Allow-Origin"]).toBe("https://partner.pe");
    expect(cabecerasCors("https://malicioso.com")).toEqual({});
  });

  it("no agrega headers sin Origin", () => {
    expect(cabecerasCors(null)).toEqual({});
  });
});
