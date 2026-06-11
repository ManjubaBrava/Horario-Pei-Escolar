import { describe, it, expect } from "vitest";
import { scheduleSchema } from "./schedule.schema";

describe("scheduleSchema", () => {
  it("aceita nome válido", () => {
    const result = scheduleSchema.safeParse({ nome: "Horário 2026" });
    expect(result.success).toBe(true);
  });

  it("rejeita nome com menos de 2 caracteres", () => {
    const result = scheduleSchema.safeParse({ nome: "A" });
    expect(result.success).toBe(false);
  });

  it("rejeita nome ausente", () => {
    const result = scheduleSchema.safeParse({});
    expect(result.success).toBe(false);
  });
});
