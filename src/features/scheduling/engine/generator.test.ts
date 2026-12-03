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

  it("reserva os horários fixos para todas as turmas", () => {
    const result = generateSchedule({
      tipoPEI: "PEI_9H",
      classes: [
        { id: "c1", curriculumEntries: [{ subjectId: "mat", aulasPorSemana: 4, aulasSeguidas: 2 }] },
        { id: "c2", curriculumEntries: [{ subjectId: "mat", aulasPorSemana: 4, aulasSeguidas: 2 }] },
      ],
      teachers: [],
      rooms: [],
      fixedSlots: [
        { subjectId: "tut", diaSemana: "SEGUNDA", periodo: 6 },
        { subjectId: "ele", diaSemana: "SEXTA", periodo: 8 },
      ],
      seed: 1,
    });
    for (const c of ["c1", "c2"]) {
      expect(result.lessons).toContainEqual(
        expect.objectContaining({ classId: c, subjectId: "tut", diaSemana: "SEGUNDA", periodo: 6 }),
      );
      expect(result.lessons).toContainEqual(
        expect.objectContaining({ classId: c, subjectId: "ele", diaSemana: "SEXTA", periodo: 8 }),
      );
    }
    expect(result.score).toBe(100);
  });

  it("aloca sem professor quando nenhum professor leciona a disciplina", () => {
    const result = generateSchedule({
      tipoPEI: "PEI_9H",
      classes: [{ id: "c1", curriculumEntries: [{ subjectId: "geo", aulasPorSemana: 2 }] }],
      teachers: [],
      rooms: [],
      seed: 1,
    });
    expect(result.placedSlots).toBe(2);
    expect(result.lessons.every((l) => l.teacherId === null)).toBe(true);
  });

  it("monta dobradinhas em aulas seguidas, sem atravessar o almoço", () => {
    const result = generateSchedule({
      tipoPEI: "PEI_9H",
      classes: [{ id: "c1", curriculumEntries: [{ subjectId: "mat", aulasPorSemana: 4, aulasSeguidas: 2 }] }],
      teachers: [],
      rooms: [],
      seed: 7,
    });
    const porDia = new Map<string, number[]>();
    for (const l of result.lessons) {
      porDia.set(l.diaSemana, [...(porDia.get(l.diaSemana) ?? []), l.periodo]);
    }
    expect(porDia.size).toBe(2); // duas dobradinhas em dias diferentes
    for (const ps of porDia.values()) {
      ps.sort((a, b) => a - b);
      expect(ps).toHaveLength(2);
      expect(ps[1] - ps[0]).toBe(1);
      expect(ps[0]).not.toBe(5); // 5ª→6ª atravessaria o almoço
    }
  });

  it("mantém o mesmo professor para a mesma disciplina na turma", () => {
    const result = generateSchedule({
      tipoPEI: "PEI_9H",
      classes: [{ id: "c1", curriculumEntries: [{ subjectId: "mat", aulasPorSemana: 4, aulasSeguidas: 2 }] }],
      teachers: [
        { id: "t1", cargaHorariaMaxima: 40, availability: [], subjectIds: ["mat"] },
        { id: "t2", cargaHorariaMaxima: 40, availability: [], subjectIds: ["mat"] },
      ],
      rooms: [],
      seed: 3,
    });
    expect(new Set(result.lessons.map((l) => l.teacherId)).size).toBe(1);
  });

  it("fecha 100% a grade real da EE Irene Caporali (9 turmas, sem professores)", () => {
    const m1: Record<string, [number, number]> = {
      PORT: [4, 2], MAT: [4, 2], RED: [2, 2], ING: [2, 2], HIST: [2, 2], GEO: [2, 2],
      BIO: [2, 2], QUI: [2, 2], FIS: [2, 2], FILO: [2, 2], ARTE: [2, 2], EDFIS: [2, 2],
      EMA: [2, 2], ROB: [2, 2], EDFIN: [2, 2], PEX: [1, 1], OE: [2, 1], PV: [1, 1],
    };
    const m3e: Record<string, [number, number]> = {
      PORT: [4, 2], MAT: [4, 2], RED: [2, 2], ING: [2, 2], HIST: [2, 2], FIS: [2, 2],
      EDFIS: [1, 1], EMA: [2, 2], ROB: [2, 2], PEX: [2, 2], OE: [6, 2], PV: [1, 1],
      APRBIO: [2, 2], APQUI: [2, 2], PROG: [2, 2], EMPREEND: [2, 2],
    };
    const entries = (m: Record<string, [number, number]>) =>
      Object.entries(m).map(([subjectId, [aulasPorSemana, aulasSeguidas]]) => ({
        subjectId, aulasPorSemana, aulasSeguidas,
      }));
    const fixed = [
      ...(["SEGUNDA", "QUARTA", "QUINTA"] as const).map((d) => ({ subjectId: "TUT", diaSemana: d, periodo: 6 })),
      { subjectId: "CLU", diaSemana: "TERCA" as const, periodo: 4 },
      { subjectId: "CLU", diaSemana: "TERCA" as const, periodo: 5 },
      { subjectId: "ELE", diaSemana: "SEXTA" as const, periodo: 8 },
      { subjectId: "ELE", diaSemana: "SEXTA" as const, periodo: 9 },
    ];
    const classes = [
      ...["1A", "1B", "1C", "2A", "2B", "2C"].map((id) => ({ id, curriculumEntries: entries(m1) })),
      ...["3A", "3B", "3C"].map((id) => ({ id, curriculumEntries: entries(m3e) })),
    ];
    const result = generateSchedule({
      tipoPEI: "PEI_9H", classes, teachers: [], rooms: [], fixedSlots: fixed, seed: 42,
    });
    expect(result.totalSlots).toBe(9 * 38);
    expect(result.score).toBe(100);
    expect(result.lessons).toHaveLength(9 * 45);
    // Com os fixos, cabem no máximo 15 dobradinhas por turma/semana:
    // 1ª/2ª pedem 17 (mín. 2 quebras cada) e a 3ª pede 18 (mín. 3) → 6×2 + 3×3 = 21
    expect(result.quebras).toBe(21);
  });

  it("coloca as disciplinas com preferência de manhã na grade real", () => {
    const m1: Record<string, [number, number]> = {
      PORT: [4, 2], MAT: [4, 2], RED: [2, 2], ING: [2, 2], HIST: [2, 2], GEO: [2, 2],
      BIO: [2, 2], QUI: [2, 2], FIS: [2, 2], FILO: [2, 2], ARTE: [2, 2], EDFIS: [2, 2],
      EMA: [2, 2], ROB: [2, 2], EDFIN: [2, 2], PEX: [1, 1], OE: [2, 1], PV: [1, 1],
    };
    const curriculumEntries = Object.entries(m1).map(([subjectId, [aulasPorSemana, aulasSeguidas]]) => ({
      subjectId, aulasPorSemana, aulasSeguidas,
    }));
    const fixed = [
      ...(["SEGUNDA", "QUARTA", "QUINTA"] as const).map((d) => ({ subjectId: "TUT", diaSemana: d, periodo: 6 })),
      { subjectId: "CLU", diaSemana: "TERCA" as const, periodo: 4 },
      { subjectId: "CLU", diaSemana: "TERCA" as const, periodo: 5 },
      { subjectId: "ELE", diaSemana: "SEXTA" as const, periodo: 8 },
      { subjectId: "ELE", diaSemana: "SEXTA" as const, periodo: 9 },
    ];
    const result = generateSchedule({
      tipoPEI: "PEI_9H",
      classes: ["1A", "1B", "1C"].map((id) => ({ id, curriculumEntries })),
      teachers: [],
      rooms: [],
      fixedSlots: fixed,
      subjectPreferences: { MAT: "MANHA", FIS: "MANHA", QUI: "MANHA" },
      seed: 5,
      tentativas: 50,
    });
    expect(result.score).toBe(100);
    expect(result.foraPreferencia).toBe(0);
    const exatas = result.lessons.filter((l) => ["MAT", "FIS", "QUI"].includes(l.subjectId));
    expect(exatas).toHaveLength(3 * 8);
    expect(exatas.every((l) => l.periodo <= 5)).toBe(true);
  });

  it("coloca a OE no mesmo horário em todas as turmas da mesma série", () => {
    const m12: Record<string, [number, number]> = {
      PORT: [4, 2], MAT: [4, 2], RED: [2, 2], ING: [2, 2], HIST: [2, 2], GEO: [2, 2],
      BIO: [2, 2], QUI: [2, 2], FIS: [2, 2], FILO: [2, 2], ARTE: [2, 2], EDFIS: [2, 2],
      EMA: [2, 2], ROB: [2, 2], EDFIN: [2, 2], PEX: [1, 1], OELP: [1, 1], OEMAT: [1, 1], PV: [1, 1],
    };
    const m3: Record<string, [number, number]> = {
      PORT: [4, 2], MAT: [4, 2], RED: [2, 2], ING: [2, 2], HIST: [2, 2], FIS: [2, 2],
      EDFIS: [1, 1], EMA: [2, 2], ROB: [2, 2], PEX: [2, 2], OELP: [3, 2], OEMAT: [3, 2], PV: [1, 1],
      APRBIO: [2, 2], APQUI: [2, 2], PROG: [2, 2], EMPREEND: [2, 2],
    };
    const entries = (m: Record<string, [number, number]>) =>
      Object.entries(m).map(([subjectId, [aulasPorSemana, aulasSeguidas]]) => ({
        subjectId, aulasPorSemana, aulasSeguidas,
      }));
    const fixed = [
      ...(["SEGUNDA", "QUARTA", "QUINTA"] as const).map((d) => ({ subjectId: "TUT", diaSemana: d, periodo: 6 })),
      { subjectId: "CLU", diaSemana: "TERCA" as const, periodo: 4 },
      { subjectId: "CLU", diaSemana: "TERCA" as const, periodo: 5 },
      { subjectId: "ELE", diaSemana: "SEXTA" as const, periodo: 8 },
      { subjectId: "ELE", diaSemana: "SEXTA" as const, periodo: 9 },
    ];
    const classes = [
      ...["1A", "1B", "1C"].map((id) => ({ id, serie: "1", curriculumEntries: entries(m12) })),
      ...["2A", "2B", "2C"].map((id) => ({ id, serie: "2", curriculumEntries: entries(m12) })),
      ...["3A", "3B", "3C"].map((id) => ({ id, serie: "3", curriculumEntries: entries(m3) })),
    ];
    const result = generateSchedule({
      tipoPEI: "PEI_9H",
      classes,
      teachers: [],
      rooms: [],
      fixedSlots: fixed,
      sincronizadas: ["OELP", "OEMAT"],
      subjectPreferences: { MAT: "MANHA", FIS: "MANHA", QUI: "MANHA" },
      seed: 11,
      tentativas: 60,
    });
    expect(result.score).toBe(100);
    expect(result.dessincronizadas).toBe(0);
    expect(result.foraPreferencia).toBe(0);
    for (const serie of ["1", "2", "3"]) {
      const ids = classes.filter((c) => c.serie === serie).map((c) => c.id);
      for (const oe of ["OELP", "OEMAT"]) {
        const horarios = ids.map((id) =>
          result.lessons
            .filter((l) => l.classId === id && l.subjectId === oe)
            .map((l) => `${l.diaSemana}-${l.periodo}`)
            .sort()
            .join(","),
        );
        expect(new Set(horarios).size).toBe(1); // mesmos horários nas 3 turmas
      }
    }
  });
});
