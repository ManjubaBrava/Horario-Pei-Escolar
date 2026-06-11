import { describe, it, expect } from "vitest";
import { subjectSchema } from "./subject.schema";

describe("subjectSchema", () => {
  it("aceita dados válidos e converte sigla para maiúsculas", () => {
    const result = subjectSchema.safeParse({
      nome: "Matemática",
      sigla: "mat",
      cor: "#3b82f6",
      ativo: true,
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.sigla).toBe("MAT");
    }
  });

  it("rejeita cor fora do formato hexadecimal", () => {
    const result = subjectSchema.safeParse({
      nome: "Matemática",
      sigla: "MAT",
      cor: "azul",
      ativo: true,
    });

    expect(result.success).toBe(false);
  });

  it("rejeita sigla com mais de 10 caracteres", () => {
    const result = subjectSchema.safeParse({
      nome: "Matemática",
      sigla: "MATEMATICAA",
      cor: "#3b82f6",
      ativo: true,
    });

    expect(result.success).toBe(false);
  });
});
