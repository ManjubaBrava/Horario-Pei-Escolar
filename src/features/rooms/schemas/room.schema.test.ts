import { describe, it, expect } from "vitest";
import { roomSchema } from "./room.schema";

describe("roomSchema", () => {
  it("aceita dados válidos", () => {
    const result = roomSchema.safeParse({
      nome: "Laboratório de Informática",
      tipo: "LABORATORIO",
      capacidade: "30",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.capacidade).toBe(30);
    }
  });

  it("rejeita tipo inválido", () => {
    const result = roomSchema.safeParse({
      nome: "Sala 1",
      tipo: "AUDITORIO",
      capacidade: "30",
    });

    expect(result.success).toBe(false);
  });

  it("rejeita capacidade acima de 500", () => {
    const result = roomSchema.safeParse({
      nome: "Sala 1",
      tipo: "REGULAR",
      capacidade: "501",
    });

    expect(result.success).toBe(false);
  });

  it("rejeita nome vazio", () => {
    const result = roomSchema.safeParse({
      nome: "",
      tipo: "REGULAR",
      capacidade: "30",
    });

    expect(result.success).toBe(false);
  });
});
