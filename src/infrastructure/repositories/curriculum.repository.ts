import { prisma } from "@/infrastructure/database/prisma";

export type CurriculumEntryInput = {
  subjectId: string;
  aulasPorSemana: number;
  /** 1 = avulsas, 2 = dobradinha */
  aulasSeguidas?: number;
};

export type CurriculumInput = {
  nome: string;
  serie: string;
  schoolId: string;
  entries: CurriculumEntryInput[];
};

export const curriculumRepository = {
  findAllBySchool: (schoolId: string) =>
    prisma.curriculum.findMany({
      where: { schoolId },
      include: { entries: { include: { subject: true } } },
      orderBy: { serie: "asc" },
    }),

  findById: (id: string) =>
    prisma.curriculum.findUnique({
      where: { id },
      include: { entries: { include: { subject: true } } },
    }),

  findByNome: (schoolId: string, nome: string) =>
    prisma.curriculum.findUnique({ where: { schoolId_nome: { schoolId, nome } } }),

  create: (data: CurriculumInput) =>
    prisma.curriculum.create({
      data: {
        nome: data.nome,
        serie: data.serie,
        schoolId: data.schoolId,
        entries: { create: data.entries },
      },
      include: { entries: { include: { subject: true } } },
    }),

  update: (id: string, data: CurriculumInput) =>
    prisma.$transaction([
      prisma.curriculumEntry.deleteMany({ where: { curriculumId: id } }),
      prisma.curriculum.update({
        where: { id },
        data: {
          nome: data.nome,
          serie: data.serie,
          entries: { create: data.entries },
        },
      }),
    ]),

  delete: (id: string) => prisma.curriculum.delete({ where: { id } }),
};
