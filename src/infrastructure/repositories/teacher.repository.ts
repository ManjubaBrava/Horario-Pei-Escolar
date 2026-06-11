import { prisma } from "@/infrastructure/database/prisma";
import type { DiaSemana } from "@/generated/prisma/enums";

export type TeacherInput = {
  nome: string;
  matricula: string;
  email?: string | null;
  telefone?: string | null;
  cargaHorariaMaxima: number;
  ativo: boolean;
  schoolId: string;
};

export type AvailabilityInput = {
  diaSemana: DiaSemana;
  periodo: number;
  available: boolean;
};

export const teacherRepository = {
  findAllBySchool: (schoolId: string) =>
    prisma.teacher.findMany({
      where: { schoolId },
      orderBy: { nome: "asc" },
    }),

  findById: (id: string) =>
    prisma.teacher.findUnique({
      where: { id },
      include: { availability: true, subjects: true },
    }),

  findByMatricula: (schoolId: string, matricula: string) =>
    prisma.teacher.findUnique({
      where: { schoolId_matricula: { schoolId, matricula } },
    }),

  create: (data: TeacherInput) => prisma.teacher.create({ data }),

  update: (id: string, data: TeacherInput) =>
    prisma.teacher.update({ where: { id }, data }),

  delete: (id: string) => prisma.teacher.delete({ where: { id } }),

  replaceAvailability: (teacherId: string, availability: AvailabilityInput[]) =>
    prisma.$transaction([
      prisma.teacherAvailability.deleteMany({ where: { teacherId } }),
      prisma.teacherAvailability.createMany({
        data: availability.map((a) => ({ ...a, teacherId })),
      }),
    ]),

  replaceSubjects: (teacherId: string, subjectIds: string[]) =>
    prisma.$transaction([
      prisma.teacherSubject.deleteMany({ where: { teacherId } }),
      prisma.teacherSubject.createMany({
        data: subjectIds.map((subjectId) => ({ teacherId, subjectId })),
      }),
    ]),
};
