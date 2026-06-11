import { prisma } from "@/infrastructure/database/prisma";
import type { TipoPEI } from "@/generated/prisma/enums";

export type SchoolInput = {
  nome: string;
  codigo: string;
  municipio: string;
  diretoriaEnsino: string;
  tipoPEI: TipoPEI;
  ativo: boolean;
};

export const schoolRepository = {
  findAll: () => prisma.school.findMany({ orderBy: { nome: "asc" } }),

  findById: (id: string) => prisma.school.findUnique({ where: { id } }),

  findByCodigo: (codigo: string) =>
    prisma.school.findUnique({ where: { codigo } }),

  findByFormToken: (formToken: string) =>
    prisma.school.findUnique({ where: { formToken } }),

  setFormToken: (id: string, formToken: string) =>
    prisma.school.update({ where: { id }, data: { formToken } }),

  create: (data: SchoolInput) => prisma.school.create({ data }),

  update: (id: string, data: SchoolInput) =>
    prisma.school.update({ where: { id }, data }),

  delete: (id: string) => prisma.school.delete({ where: { id } }),
};
