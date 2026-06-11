import { describe, it, expect } from "vitest";
import { schoolSchema } from "./school.schema";

describe("schoolSchema", () => {
  it("aceita dados válidos e converte código para maiúsculas", () => {
    const result = schoolSchema.safeParse({
      nome: "Escola Modelo",
      codigo: "esc001",
      municipio: "São Paulo",
      diretoriaEnsino: "Centro",
      tipoPEI: "PEI_9H",
      ativo: true,
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.codigo).toBe("ESC001");
    }
  });

  it("rejeita nome muito curto", () => {
    const result = schoolSchema.safeParse({
      nome: "AB",
      codigo: "ESC001",
      municipio: "São Paulo",
      diretoriaEnsino: "Centro",
      tipoPEI: "PEI_9H",
      ativo: true,
    });

    expect(result.success).toBe(false);
  });

  it("rejeita tipoPEI inválido", () => {
    const result = schoolSchema.safeParse({
      nome: "Escola Modelo",
      codigo: "ESC001",
      municipio: "São Paulo",
      diretoriaEnsino: "Centro",
      tipoPEI: "PEI_5H",
      ativo: true,
    });

    expect(result.success).toBe(false);
  });
});
