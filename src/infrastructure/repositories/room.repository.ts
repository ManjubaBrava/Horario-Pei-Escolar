import { prisma } from "@/infrastructure/database/prisma";
import type { TipoSala } from "@/generated/prisma/enums";

export type RoomInput = {
  nome: string;
  tipo: TipoSala;
  capacidade: number;
  schoolId: string;
};

export const roomRepository = {
  findAllBySchool: (schoolId: string) =>
    prisma.room.findMany({ where: { schoolId }, orderBy: { nome: "asc" } }),

  findById: (id: string) => prisma.room.findUnique({ where: { id } }),

  findByNome: (schoolId: string, nome: string) =>
    prisma.room.findUnique({ where: { schoolId_nome: { schoolId, nome } } }),

  create: (data: RoomInput) => prisma.room.create({ data }),

  update: (id: string, data: RoomInput) => prisma.room.update({ where: { id }, data }),

  delete: (id: string) => prisma.room.delete({ where: { id } }),
};
