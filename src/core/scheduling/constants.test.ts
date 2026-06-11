import { describe, it, expect } from "vitest";
import { getPeriodos, DIAS_SEMANA } from "./constants";

describe("getPeriodos", () => {
  it("retorna 7 períodos para PEI_7H", () => {
    expect(getPeriodos("PEI_7H")).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("retorna 9 períodos para PEI_9H", () => {
    expect(getPeriodos("PEI_9H")).toHaveLength(9);
    expect(getPeriodos("PEI_9H")[8]).toBe(9);
  });
});

describe("DIAS_SEMANA", () => {
  it("contém os 5 dias úteis na ordem correta", () => {
    expect(DIAS_SEMANA).toEqual(["SEGUNDA", "TERCA", "QUARTA", "QUINTA", "SEXTA"]);
  });
});
