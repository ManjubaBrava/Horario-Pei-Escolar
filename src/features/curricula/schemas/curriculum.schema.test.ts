import { describe, it, expect } from "vitest";
import { curriculumSchema, curriculumEntrySchema } from "./curriculum.schema";

describe("curriculumSchema", () => {
  it("aceita dados válidos com entradas", () => {
    const result = curriculumSchema.safeParse({
      nome: "Matriz 9º Ano",
      serie: "9º Ano",
      entries: [
        { subjectId: "subj-1", aulasPorSemana: "5" },
        { subjectId: "subj-2", aulasPorSemana: "3" },
      ],
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.entries[0].aulasPorSemana).toBe(5);
    }
  });

  it("aceita lista de entradas vazia", () => {
    const result = curriculumSchema.safeParse({
      nome: "Matriz 9º Ano",
      serie: "9º Ano",
      entries: [],
    });

    expect(result.success).toBe(true);
  });

  it("rejeita nome com menos de 2 caracteres", () => {
    const result = curriculumSchema.safeParse({
      nome: "A",
      serie: "9º Ano",
      entries: [],
    });

    expect(result.success).toBe(false);
  });
});

describe("curriculumEntrySchema", () => {
  it("rejeita aulasPorSemana acima de 20", () => {
    const result = curriculumEntrySchema.safeParse({
      subjectId: "subj-1",
      aulasPorSemana: "21",
    });

    expect(result.success).toBe(false);
  });

  it("rejeita subjectId vazio", () => {
    const result = curriculumEntrySchema.safeParse({
      subjectId: "",
      aulasPorSemana: "5",
    });

    expect(result.success).toBe(false);
  });
});
