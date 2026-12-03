import { prisma } from "@/infrastructure/database/prisma";

export type SubjectInput = {
  nome: string;
  sigla: string;
  cor: string;
  preferencia?: "QUALQUER" | "MANHA" | "TARDE";
  sincronizarSerie?: boolean;
  ativo: boolean;
  schoolId: string;
};

export const subjectRepository = {
  findAllBySchool: (schoolId: string) =>
    prisma.subject.findMany({ where: { schoolId }, orderBy: { nome: "asc" } }),

  findById: (id: string) => prisma.subject.findUnique({ where: { id } }),

  findBySigla: (schoolId: string, sigla: string) =>
    prisma.subject.findUnique({ where: { schoolId_sigla: { schoolId, sigla } } }),

  create: (data: SubjectInput) => prisma.subject.create({ data }),

  update: (id: string, data: SubjectInput) =>
    prisma.subject.update({ where: { id }, data }),

  delete: (id: string) => prisma.subject.delete({ where: { id } }),
};
