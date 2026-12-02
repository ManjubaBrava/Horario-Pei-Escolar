import { prisma } from "@/infrastructure/database/prisma";
import type { GeneratedLesson } from "@/features/scheduling/engine/generator";

export const scheduleRepository = {
  findAllBySchool: (schoolId: string) =>
    prisma.schedule.findMany({
      where: { schoolId },
      orderBy: { createdAt: "desc" },
    }),

  findById: (id: string) =>
    prisma.schedule.findUnique({
      where: { id },
      include: {
        lessons: {
          include: { class: true, subject: true, teacher: true, room: true },
        },
      },
    }),

  create: (data: {
    nome: string;
    schoolId: string;
    score: number;
    lessons: GeneratedLesson[];
  }) =>
    prisma.schedule.create({
      data: {
        nome: data.nome,
        schoolId: data.schoolId,
        score: data.score,
        lessons: { create: data.lessons },
      },
    }),

  delete: (id: string) => prisma.schedule.delete({ where: { id } }),

  findLessonById: (id: string) =>
    prisma.lesson.findUnique({ where: { id } }),

  findLessonBySlot: (
    scheduleId: string,
    classId: string,
    diaSemana: GeneratedLesson["diaSemana"],
    periodo: number,
  ) =>
    prisma.lesson.findFirst({
      where: { scheduleId, classId, diaSemana, periodo },
    }),

  findConflictingLesson: (
    scheduleId: string,
    field: "teacherId" | "roomId",
    value: string | null,
    diaSemana: GeneratedLesson["diaSemana"],
    periodo: number,
    excludeLessonId: string,
  ) =>
    value === null
      ? Promise.resolve(null)
      : prisma.lesson.findFirst({
      where: {
        scheduleId,
        [field]: value,
        diaSemana,
        periodo,
        id: { not: excludeLessonId },
      },
    }),

  swapLessons: (
    lessonA: { id: string; diaSemana: GeneratedLesson["diaSemana"]; periodo: number },
    lessonB: { id: string; diaSemana: GeneratedLesson["diaSemana"]; periodo: number },
  ) =>
    prisma.$transaction([
      prisma.lesson.update({
        where: { id: lessonA.id },
        data: { diaSemana: lessonA.diaSemana, periodo: -1 },
      }),
      prisma.lesson.update({
        where: { id: lessonB.id },
        data: { diaSemana: lessonA.diaSemana, periodo: lessonA.periodo },
      }),
      prisma.lesson.update({
        where: { id: lessonA.id },
        data: { diaSemana: lessonB.diaSemana, periodo: lessonB.periodo },
      }),
    ]),

  moveLesson: (
    lessonId: string,
    diaSemana: GeneratedLesson["diaSemana"],
    periodo: number,
  ) => prisma.lesson.update({ where: { id: lessonId }, data: { diaSemana, periodo } }),

  setActive: (id: string, schoolId: string) =>
    prisma.$transaction([
      prisma.schedule.updateMany({ where: { schoolId }, data: { ativo: false } }),
      prisma.schedule.update({ where: { id }, data: { ativo: true } }),
    ]),
};
