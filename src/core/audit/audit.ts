import { prisma } from "@/infrastructure/database/prisma";

export async function registrarAuditoria(params: {
  userId: string;
  schoolId: string;
  acao: "CREATE" | "UPDATE" | "DELETE";
  entidade: string;
  entidadeId: string;
  valorAnterior?: unknown;
  valorNovo?: unknown;
}) {
  await prisma.auditLog.create({
    data: {
      userId: params.userId,
      schoolId: params.schoolId,
      acao: params.acao,
      entidade: params.entidade,
      entidadeId: params.entidadeId,
      valorAnterior: params.valorAnterior as object | undefined,
      valorNovo: params.valorNovo as object | undefined,
    },
  });
}
