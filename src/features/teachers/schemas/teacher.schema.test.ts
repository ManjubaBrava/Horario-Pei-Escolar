import { describe, it, expect } from "vitest";
import { teacherSchema, availabilitySchema, teacherSubjectsSchema } from "./teacher.schema";

describe("teacherSchema", () => {
  it("aceita dados válidos sem email", () => {
    const result = teacherSchema.safeParse({
      nome: "João da Silva",
      matricula: "12345",
      email: "",
      telefone: "",
      cargaHorariaMaxima: "40",
      ativo: true,
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.cargaHorariaMaxima).toBe(40);
    }
  });

  it("rejeita email inválido", () => {
    const result = teacherSchema.safeParse({
      nome: "João da Silva",
      matricula: "12345",
      email: "nao-e-email",
      cargaHorariaMaxima: "40",
      ativo: true,
    });

    expect(result.success).toBe(false);
  });

  it("rejeita carga horária acima de 60", () => {
    const result = teacherSchema.safeParse({
      nome: "João da Silva",
      matricula: "12345",
      cargaHorariaMaxima: "61",
      ativo: true,
    });

    expect(result.success).toBe(false);
  });
});

describe("availabilitySchema", () => {
  it("aceita um registro de disponibilidade válido", () => {
    const result = availabilitySchema.safeParse({
      diaSemana: "SEGUNDA",
      periodo: "1",
      available: true,
    });

    expect(result.success).toBe(true);
  });

  it("rejeita dia da semana inválido", () => {
    const result = availabilitySchema.safeParse({
      diaSemana: "DOMINGO",
      periodo: "1",
      available: true,
    });

    expect(result.success).toBe(false);
  });
});

describe("teacherSubjectsSchema", () => {
  it("aceita lista de ids", () => {
    const result = teacherSubjectsSchema.safeParse({ subjectIds: ["subj-1", "subj-2"] });
    expect(result.success).toBe(true);
  });

  it("aceita lista vazia", () => {
    const result = teacherSubjectsSchema.safeParse({ subjectIds: [] });
    expect(result.success).toBe(true);
  });
});
