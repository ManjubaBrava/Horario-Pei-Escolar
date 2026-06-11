import { DIAS_SEMANA, getPeriodos } from "@/core/scheduling/constants";
import type { DiaSemana, TipoPEI } from "@/generated/prisma/enums";

export type GeneratorClass = {
  id: string;
  curriculumEntries: { subjectId: string; aulasPorSemana: number }[];
};

export type GeneratorTeacher = {
  id: string;
  cargaHorariaMaxima: number;
  availability: { diaSemana: DiaSemana; periodo: number; available: boolean }[];
  subjectIds: string[];
};

export type GeneratorRoom = {
  id: string;
};

export type GeneratedLesson = {
  classId: string;
  subjectId: string;
  teacherId: string;
  roomId: string | null;
  diaSemana: DiaSemana;
  periodo: number;
};

export type GenerationResult = {
  lessons: GeneratedLesson[];
  score: number;
  totalSlots: number;
  placedSlots: number;
};

type Slot = { dia: DiaSemana; periodo: number };

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateSchedule(input: {
  tipoPEI: TipoPEI;
  classes: GeneratorClass[];
  teachers: GeneratorTeacher[];
  rooms: GeneratorRoom[];
}): GenerationResult {
  const periodos = getPeriodos(input.tipoPEI);
  const allSlots: Slot[] = [];
  for (const dia of DIAS_SEMANA) {
    for (const periodo of periodos) {
      allSlots.push({ dia, periodo });
    }
  }

  const teacherAvailabilityMap = new Map<string, Set<string>>();
  for (const teacher of input.teachers) {
    const set = new Set<string>();
    for (const a of teacher.availability) {
      if (a.available) set.add(`${a.diaSemana}-${a.periodo}`);
    }
    teacherAvailabilityMap.set(teacher.id, set);
  }

  const teacherLoad = new Map<string, number>();
  const teacherOccupied = new Map<string, Set<string>>();
  const roomOccupied = new Map<string, Set<string>>();
  const classOccupied = new Map<string, Set<string>>();
  const classSubjectByDay = new Map<string, Set<string>>();

  for (const teacher of input.teachers) {
    teacherLoad.set(teacher.id, 0);
    teacherOccupied.set(teacher.id, new Set());
  }
  for (const room of input.rooms) {
    roomOccupied.set(room.id, new Set());
  }
  for (const klass of input.classes) {
    classOccupied.set(klass.id, new Set());
  }

  type Unit = { classId: string; subjectId: string };
  const units: Unit[] = [];
  for (const klass of input.classes) {
    for (const entry of klass.curriculumEntries) {
      for (let i = 0; i < entry.aulasPorSemana; i++) {
        units.push({ classId: klass.id, subjectId: entry.subjectId });
      }
    }
  }
  // Mais restritivas (turmas com mais aulas pendentes) primeiro
  units.sort((a, b) => {
    const countA = units.filter((u) => u.classId === a.classId).length;
    const countB = units.filter((u) => u.classId === b.classId).length;
    return countB - countA;
  });

  const lessons: GeneratedLesson[] = [];

  function teacherAvailableAt(teacherId: string, dia: DiaSemana, periodo: number): boolean {
    const availability = teacherAvailabilityMap.get(teacherId)!;
    if (availability.size === 0) return true;
    return availability.has(`${dia}-${periodo}`);
  }

  function tryPlace(unit: Unit, allowSameDayRepeat: boolean): boolean {
    const slots = shuffle(allSlots);
    const classBusy = classOccupied.get(unit.classId)!;
    const subjectDayKey = `${unit.classId}-${unit.subjectId}`;
    const usedDays = classSubjectByDay.get(subjectDayKey) ?? new Set<string>();

    for (const slot of slots) {
      const slotKey = `${slot.dia}-${slot.periodo}`;
      if (classBusy.has(slotKey)) continue;
      if (!allowSameDayRepeat && usedDays.has(slot.dia)) continue;

      const eligibleTeachers = shuffle(
        input.teachers.filter((t) => {
          if (t.subjectIds.length > 0 && !t.subjectIds.includes(unit.subjectId)) return false;
          if ((teacherLoad.get(t.id) ?? 0) >= t.cargaHorariaMaxima) return false;
          if (teacherOccupied.get(t.id)!.has(slotKey)) return false;
          return teacherAvailableAt(t.id, slot.dia, slot.periodo);
        }),
      );
      if (eligibleTeachers.length === 0) continue;

      eligibleTeachers.sort(
        (a, b) => (teacherLoad.get(a.id) ?? 0) - (teacherLoad.get(b.id) ?? 0),
      );
      const teacher = eligibleTeachers[0];

      let roomId: string | null = null;
      const freeRoom = input.rooms.find((r) => !roomOccupied.get(r.id)!.has(slotKey));
      if (freeRoom) roomId = freeRoom.id;

      lessons.push({
        classId: unit.classId,
        subjectId: unit.subjectId,
        teacherId: teacher.id,
        roomId,
        diaSemana: slot.dia,
        periodo: slot.periodo,
      });

      classBusy.add(slotKey);
      teacherOccupied.get(teacher.id)!.add(slotKey);
      teacherLoad.set(teacher.id, (teacherLoad.get(teacher.id) ?? 0) + 1);
      if (roomId) roomOccupied.get(roomId)!.add(slotKey);
      usedDays.add(slot.dia);
      classSubjectByDay.set(subjectDayKey, usedDays);

      return true;
    }
    return false;
  }

  let placedSlots = 0;
  for (const unit of units) {
    if (tryPlace(unit, false) || tryPlace(unit, true)) {
      placedSlots++;
    }
  }

  const totalSlots = units.length;
  const score = totalSlots === 0 ? 0 : Math.round((placedSlots / totalSlots) * 100);

  return { lessons, score, totalSlots, placedSlots };
}
