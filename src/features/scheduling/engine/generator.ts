import { DIAS_SEMANA, getPeriodos, PAUSAS_SEM_DOBRADINHA } from "@/core/scheduling/constants";
import type { DiaSemana, TipoPEI } from "@/generated/prisma/enums";

export type GeneratorClass = {
  id: string;
  curriculumEntries: {
    subjectId: string;
    aulasPorSemana: number;
    /** 1 = aulas avulsas, 2 = dobradinha (aulas seguidas). Padrão: 1 */
    aulasSeguidas?: number;
  }[];
};

export type GeneratorTeacher = {
  id: string;
  cargaHorariaMaxima: number;
  availability: { diaSemana: DiaSemana; periodo: number; available: boolean }[];
  /** Vazio = pode lecionar qualquer disciplina */
  subjectIds: string[];
};

export type GeneratorRoom = {
  id: string;
};

/** Horário reservado para todas as turmas (Tutoria, Clubes, Eletiva...) */
export type GeneratorFixedSlot = {
  subjectId: string;
  diaSemana: DiaSemana;
  periodo: number;
};

export type GeneratedLesson = {
  classId: string;
  subjectId: string;
  teacherId: string | null;
  roomId: string | null;
  diaSemana: DiaSemana;
  periodo: number;
};

export type UnplacedBlock = { classId: string; subjectId: string; aulas: number };

export type GenerationResult = {
  lessons: GeneratedLesson[];
  /** % das aulas da matriz que foram alocadas (horários fixos não contam) */
  score: number;
  totalSlots: number;
  placedSlots: number;
  unplaced: UnplacedBlock[];
  /** Dobradinhas que não couberam juntas e viraram aulas avulsas */
  quebras: number;
};

type Block = { classId: string; subjectId: string; size: number };

function shuffle<T>(arr: T[], rand: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Gerador pseudoaleatório com semente (resultados reproduzíveis nos testes) */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Quebra a carga semanal em blocos: 5 aulas em dobradinha = 2 + 2 + 1 */
export function splitIntoBlocks(aulasPorSemana: number, aulasSeguidas = 1): number[] {
  const size = Math.max(1, aulasSeguidas);
  const blocks: number[] = [];
  let rest = aulasPorSemana;
  while (rest >= size) {
    blocks.push(size);
    rest -= size;
  }
  for (let i = 0; i < rest; i++) blocks.push(1);
  return blocks;
}

function attempt(
  input: GenerateInput,
  rand: () => number,
): { lessons: GeneratedLesson[]; placed: number; unplaced: UnplacedBlock[]; quebras: number } {
  const periodos = getPeriodos(input.tipoPEI);
  const pausas = new Set(PAUSAS_SEM_DOBRADINHA[input.tipoPEI]);
  const key = (dia: DiaSemana, p: number) => `${dia}-${p}`;

  const lessons: GeneratedLesson[] = [];
  const classBusy = new Map<string, Set<string>>();
  const teacherBusy = new Map<string, Set<string>>();
  const roomBusy = new Map<string, Set<string>>();
  const teacherLoad = new Map<string, number>();
  const subjectDays = new Map<string, Set<DiaSemana>>(); // turma+disciplina → dias usados
  const assigned = new Map<string, string>(); // turma+disciplina → professor fixo

  const availability = new Map<string, Set<string> | null>();
  for (const t of input.teachers) {
    const set = new Set(t.availability.filter((a) => a.available).map((a) => key(a.diaSemana, a.periodo)));
    availability.set(t.id, t.availability.length === 0 ? null : set);
    teacherBusy.set(t.id, new Set());
    teacherLoad.set(t.id, 0);
  }
  for (const r of input.rooms) roomBusy.set(r.id, new Set());
  for (const c of input.classes) classBusy.set(c.id, new Set());

  // 1) Horários fixos: valem para todas as turmas
  for (const f of input.fixedSlots ?? []) {
    if (!periodos.includes(f.periodo)) continue;
    for (const c of input.classes) {
      const busy = classBusy.get(c.id)!;
      const k = key(f.diaSemana, f.periodo);
      if (busy.has(k)) continue;
      busy.add(k);
      lessons.push({
        classId: c.id,
        subjectId: f.subjectId,
        teacherId: null,
        roomId: null,
        diaSemana: f.diaSemana,
        periodo: f.periodo,
      });
    }
  }

  // 2) Blocos da matriz
  const blocks: Block[] = [];
  for (const c of input.classes) {
    for (const e of c.curriculumEntries) {
      for (const size of splitIntoBlocks(e.aulasPorSemana, e.aulasSeguidas)) {
        blocks.push({ classId: c.id, subjectId: e.subjectId, size });
      }
    }
  }
  const capable = (t: GeneratorTeacher, subjectId: string) =>
    t.subjectIds.length === 0 || t.subjectIds.includes(subjectId);
  const needsTeacher = new Map<string, boolean>();
  for (const b of blocks) {
    if (!needsTeacher.has(b.subjectId)) {
      needsTeacher.set(b.subjectId, input.teachers.some((t) => capable(t, b.subjectId)));
    }
  }

  // Dobradinhas primeiro; entre iguais, ordem aleatória
  const ordered = shuffle(blocks, rand).sort((a, b) => b.size - a.size);

  const startsFor = (size: number) =>
    periodos.filter((p) => {
      for (let i = 0; i < size; i++) {
        if (!periodos.includes(p + i)) return false;
        if (i > 0 && pausas.has(p + i - 1)) return false; // não atravessa almoço
      }
      return true;
    });

  const teacherFree = (tid: string, dia: DiaSemana, ps: number[]) => {
    const busy = teacherBusy.get(tid)!;
    const av = availability.get(tid);
    return ps.every((p) => !busy.has(key(dia, p)) && (av === null || av!.has(key(dia, p))));
  };

  let placed = 0;
  let quebras = 0; // dobradinhas que precisaram virar aulas avulsas
  const unplaced: UnplacedBlock[] = [];

  const tryPlace = (b: Block, allowSameDay: boolean): boolean => {
    const ck = `${b.classId}|${b.subjectId}`;
    const days = subjectDays.get(ck) ?? new Set<DiaSemana>();
    const busy = classBusy.get(b.classId)!;
    const options: { dia: DiaSemana; ps: number[] }[] = [];
    for (const dia of DIAS_SEMANA) {
      if (!allowSameDay && days.has(dia)) continue;
      for (const s of startsFor(b.size)) {
        const ps = Array.from({ length: b.size }, (_, i) => s + i);
        if (ps.some((p) => busy.has(key(dia, p)))) continue;
        options.push({ dia, ps });
      }
    }

    for (const opt of shuffle(options, rand)) {
      let teacherId: string | null = null;
      if (needsTeacher.get(b.subjectId)) {
        const fixed = assigned.get(ck);
        const candidates = fixed
          ? input.teachers.filter((t) => t.id === fixed)
          : input.teachers.filter((t) => capable(t, b.subjectId));
        const ok = candidates
          .filter((t) => (teacherLoad.get(t.id) ?? 0) + b.size <= t.cargaHorariaMaxima)
          .filter((t) => teacherFree(t.id, opt.dia, opt.ps))
          .sort((x, y) => (teacherLoad.get(x.id) ?? 0) - (teacherLoad.get(y.id) ?? 0));
        if (ok.length === 0) continue;
        teacherId = ok[0].id;
      }

      for (const p of opt.ps) {
        const k = key(opt.dia, p);
        const room = input.rooms.find((r) => !roomBusy.get(r.id)!.has(k));
        if (room) roomBusy.get(room.id)!.add(k);
        busy.add(k);
        if (teacherId) teacherBusy.get(teacherId)!.add(k);
        lessons.push({
          classId: b.classId,
          subjectId: b.subjectId,
          teacherId,
          roomId: room?.id ?? null,
          diaSemana: opt.dia,
          periodo: p,
        });
      }
      if (teacherId) {
        teacherLoad.set(teacherId, (teacherLoad.get(teacherId) ?? 0) + b.size);
        assigned.set(ck, teacherId);
      }
      days.add(opt.dia);
      subjectDays.set(ck, days);
      return true;
    }
    return false;
  };

  for (const b of ordered) {
    if (tryPlace(b, false) || tryPlace(b, true)) {
      placed += b.size;
    } else if (b.size > 1) {
      // Não coube a dobradinha: tenta como aulas avulsas
      quebras++;
      for (let i = 0; i < b.size; i++) {
        const single = { ...b, size: 1 };
        if (tryPlace(single, false) || tryPlace(single, true)) placed++;
        else unplaced.push({ classId: b.classId, subjectId: b.subjectId, aulas: 1 });
      }
    } else {
      unplaced.push({ classId: b.classId, subjectId: b.subjectId, aulas: 1 });
    }
  }

  return { lessons, placed, unplaced, quebras };
}

export type GenerateInput = {
  tipoPEI: TipoPEI;
  classes: GeneratorClass[];
  teachers: GeneratorTeacher[];
  rooms: GeneratorRoom[];
  fixedSlots?: GeneratorFixedSlot[];
  /** Número de tentativas; fica com a melhor. Padrão: 300 */
  tentativas?: number;
  seed?: number;
};

export function generateSchedule(input: GenerateInput): GenerationResult {
  const totalSlots = input.classes.reduce(
    (sum, c) => sum + c.curriculumEntries.reduce((s, e) => s + e.aulasPorSemana, 0),
    0,
  );
  const rand = mulberry32(input.seed ?? Date.now());
  const tentativas = Math.max(1, input.tentativas ?? 300);

  let best: ReturnType<typeof attempt> | null = null;
  let bestQuality = -Infinity;
  for (let i = 0; i < tentativas; i++) {
    const r = attempt(input, rand);
    // Prioriza alocar tudo; depois, preservar dobradinhas (menos quebras)
    const quality = r.placed * 1000 - r.quebras;
    if (quality > bestQuality) {
      best = r;
      bestQuality = quality;
    }
    if (r.placed === totalSlots && r.quebras === 0) break;
  }

  const placedSlots = best?.placed ?? 0;
  const score = totalSlots === 0 ? 0 : Math.round((placedSlots / totalSlots) * 100);
  return {
    lessons: best?.lessons ?? [],
    score,
    totalSlots,
    placedSlots,
    unplaced: best?.unplaced ?? [],
    quebras: best?.quebras ?? 0,
  };
}
