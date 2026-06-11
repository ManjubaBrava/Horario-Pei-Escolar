import { describe, it, expect } from "vitest";
import { classSchema } from "./class.schema";

describe("classSchema", () => {
  it("aceita dados válidos", () => {
    const result = classSchema.safeParse({
      nome: "9º Ano A",
      serie: "9º Ano",
      etapa: "Anos Finais",
      turno: "MANHA",
      quantidadeAlunos: "30",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.quantidadeAlunos).toBe(30);
    }
  });

  it("rejeita turno inválido", () => {
    const result = classSchema.safeParse({
      nome: "9º Ano A",
      serie: "9º Ano",
      etapa: "Anos Finais",
      turno: "MADRUGADA",
      quantidadeAlunos: "30",
    });

    expect(result.success).toBe(false);
  });

  it("rejeita quantidade de alunos acima de 100", () => {
    const result = classSchema.safeParse({
      nome: "9º Ano A",
      serie: "9º Ano",
      etapa: "Anos Finais",
      turno: "MANHA",
      quantidadeAlunos: "101",
    });

    expect(result.success).toBe(false);
  });

  it("rejeita nome vazio", () => {
    const result = classSchema.safeParse({
      nome: "",
      serie: "9º Ano",
      etapa: "Anos Finais",
      turno: "MANHA",
      quantidadeAlunos: "30",
    });

    expect(result.success).toBe(false);
  });
});
