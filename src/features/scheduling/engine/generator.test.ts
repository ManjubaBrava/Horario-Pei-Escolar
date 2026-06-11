import { describe, it, expect } from "vitest";
import { generateSchedule } from "./generator";
import { DIAS_SEMANA } from "@/core/scheduling/constants";

describe("generateSchedule", () => {
  it("aloca todas as aulas quando há professores e disponibilidade suficientes", () => {
    const fullAvailability = DIAS_SEMANA.flatMap((dia) =>
      Array.from({ length: 7 }, (_, i) => ({
        diaSemana: dia,
        periodo: i + 1,
        available: true,
      })),
    );

    const result = generateSchedule({
      tipoPEI: "PEI_7H",
      classes: [
        {
          id: "class-1",
          curriculumEntries: [
            { subjectId: "subj-math", aulasPorSemana: 5 },
            { subjectId: "subj-port", aulasPorSemana: 5 },
          ],
        },
      ],
      teachers: [
        { id: "teacher-1", cargaHorariaMaxima: 40, availability: fullAvailability, subjectIds: [] },
        { id: "teacher-2", cargaHorariaMaxima: 40, availability: fullAvailability, subjectIds: [] },
      ],
      rooms: [{ id: "room-1" }],
    });

    expect(result.totalSlots).toBe(10);
    expect(result.placedSlots).toBe(10);
    expect(result.score).toBe(100);
    expect(result.lessons).toHaveLength(10);
  });

  it("não aloca duas aulas da mesma turma no mesmo horário", () => {
    const fullAvailability = DIAS_SEMANA.flatMap((dia) =>
      Array.from({ length: 7 }, (_, i) => ({
        diaSemana: dia,
        periodo: i + 1,
        available: true,
      })),
    );

    const result = generateSchedule({
      tipoPEI: "PEI_7H",
      classes: [
        {
          id: "class-1",
          curriculumEntries: [{ subjectId: "subj-math", aulasPorSemana: 5 }],
        },
      ],
      teachers: [{ id: "teacher-1", cargaHorariaMaxima: 40, availability: fullAvailability, subjectIds: [] }],
      rooms: [],
    });

    const slotKeys = result.lessons.map((l) => `${l.diaSemana}-${l.periodo}`);
    expect(new Set(slotKeys).size).toBe(slotKeys.length);
  });

  it("respeita a carga horária máxima do professor", () => {
    const fullAvailability = DIAS_SEMANA.flatMap((dia) =>
      Array.from({ length: 7 }, (_, i) => ({
        diaSemana: dia,
        periodo: i + 1,
        available: true,
      })),
    );

    const result = generateSchedule({
      tipoPEI: "PEI_7H",
      classes: [
        {
          id: "class-1",
          curriculumEntries: [{ subjectId: "subj-math", aulasPorSemana: 5 }],
        },
      ],
      teachers: [{ id: "teacher-1", cargaHorariaMaxima: 2, availability: fullAvailability, subjectIds: [] }],
      rooms: [],
    });

    expect(result.placedSlots).toBeLessThanOrEqual(2);
    expect(result.score).toBeLessThan(100);
  });

  it("não aloca professor fora de sua disponibilidade", () => {
    const result = generateSchedule({
      tipoPEI: "PEI_7H",
      classes: [
        {
          id: "class-1",
          curriculumEntries: [{ subjectId: "subj-math", aulasPorSemana: 1 }],
        },
      ],
      teachers: [
        {
          id: "teacher-1",
          cargaHorariaMaxima: 40,
          availability: [{ diaSemana: "SEGUNDA", periodo: 1, available: true }],
          subjectIds: [],
        },
      ],
      rooms: [],
    });

    expect(result.placedSlots).toBe(1);
    expect(result.lessons[0]).toMatchObject({ diaSemana: "SEGUNDA", periodo: 1 });
  });

  it("retorna score 0 e nenhuma aula quando não há unidades a alocar", () => {
    const result = generateSchedule({
      tipoPEI: "PEI_9H",
      classes: [{ id: "class-1", curriculumEntries: [] }],
      teachers: [],
      rooms: [],
    });

    expect(result.totalSlots).toBe(0);
    expect(result.placedSlots).toBe(0);
    expect(result.score).toBe(0);
    expect(result.lessons).toHaveLength(0);
  });

  it("respeita a vinculação de professor a disciplinas (subjectIds)", () => {
    const fullAvailability = DIAS_SEMANA.flatMap((dia) =>
      Array.from({ length: 7 }, (_, i) => ({
        diaSemana: dia,
        periodo: i + 1,
        available: true,
      })),
    );

    const result = generateSchedule({
      tipoPEI: "PEI_7H",
      classes: [
        {
          id: "class-1",
          curriculumEntries: [{ subjectId: "subj-math", aulasPorSemana: 1 }],
        },
      ],
      teachers: [
        {
          id: "teacher-port",
          cargaHorariaMaxima: 40,
          availability: fullAvailability,
          subjectIds: ["subj-port"],
        },
        {
          id: "teacher-math",
          cargaHorariaMaxima: 40,
          availability: fullAvailability,
          subjectIds: ["subj-math"],
        },
      ],
      rooms: [],
    });

    expect(result.placedSlots).toBe(1);
    expect(result.lessons[0].teacherId).toBe("teacher-math");
  });
});
