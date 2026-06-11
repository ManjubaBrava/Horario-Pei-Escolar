import { prisma } from "@/infrastructure/database/prisma";
import type { Turno } from "@/generated/prisma/enums";

export type ClassInput = {
  nome: string;
  serie: string;
  etapa: string;
  turno: Turno;
  quantidadeAlunos: number;
  observacoes: string | null;
  curriculumId: string | null;
  schoolId: string;
};

export const classRepository = {
  findAllBySchool: (schoolId: string) =>
    prisma.class.findMany({
      where: { schoolId },
      include: { curriculum: true },
      orderBy: { nome: "asc" },
    }),

  findById: (id: string) =>
    prisma.class.findUnique({ where: { id }, include: { curriculum: true } }),

  findByNome: (schoolId: string, nome: string) =>
    prisma.class.findUnique({ where: { schoolId_nome: { schoolId, nome } } }),

  create: (data: ClassInput) => prisma.class.create({ data }),

  update: (id: string, data: ClassInput) =>
    prisma.class.update({ where: { id }, data }),

  delete: (id: string) => prisma.class.delete({ where: { id } }),
};
