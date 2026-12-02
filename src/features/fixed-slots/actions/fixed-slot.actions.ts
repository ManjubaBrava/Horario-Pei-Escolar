"use server";

import { revalidatePath } from "next/cache";
import { requireRole, requireSchoolAccess } from "@/core/auth/session";
import { PODE_GERENCIAR_CADASTROS } from "@/core/auth/permissions";
import { registrarAuditoria } from "@/core/audit/audit";
import { DIAS_SEMANA, getPeriodos } from "@/core/scheduling/constants";
import { prisma } from "@/infrastructure/database/prisma";
import type { TipoPEI } from "@/generated/prisma/enums";

/** Salva a grade de horários fixos: cada célula "DIA-aula" traz o id da disciplina (ou vazio) */
export async function saveFixedSlotsAction(
  schoolId: string,
  tipoPEI: TipoPEI,
  formData: FormData,
): Promise<void> {
  const session = await requireRole(PODE_GERENCIAR_CADASTROS);
  await requireSchoolAccess(schoolId);

  const validSubjects = new Set(
    (await prisma.subject.findMany({ where: { schoolId }, select: { id: true } })).map((s) => s.id),
  );

  const slots = DIAS_SEMANA.flatMap((diaSemana) =>
    getPeriodos(tipoPEI).map((periodo) => ({
      diaSemana,
      periodo,
      subjectId: String(formData.get(`${diaSemana}-${periodo}`) ?? ""),
    })),
  ).filter((s) => validSubjects.has(s.subjectId));

  await prisma.$transaction([
    prisma.fixedSlot.deleteMany({ where: { schoolId } }),
    prisma.fixedSlot.createMany({ data: slots.map((s) => ({ ...s, schoolId })) }),
  ]);

  await registrarAuditoria({
    userId: session.user.id,
    schoolId,
    acao: "UPDATE",
    entidade: "FixedSlot",
    entidadeId: schoolId,
    valorNovo: slots,
  });

  revalidatePath("/fixed-slots");
}
