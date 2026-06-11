import { redirect } from "next/navigation";
import { prisma } from "@/infrastructure/database/prisma";
import { requireSession } from "./session";

/**
 * Resolve a escola "ativa" para a sessão atual.
 * Usuários vinculados a uma escola sempre usam a sua.
 * ADMINISTRADOR (sem schoolId) pode escolher via ?schoolId=, caindo
 * para a primeira escola cadastrada caso nenhuma seja informada.
 */
export async function resolveActiveSchool(schoolIdParam?: string) {
  const session = await requireSession();

  if (session.user.schoolId) {
    const school = await prisma.school.findUnique({
      where: { id: session.user.schoolId },
    });
    if (!school) redirect("/login");
    return school;
  }

  if (schoolIdParam) {
    const school = await prisma.school.findUnique({ where: { id: schoolIdParam } });
    if (school) return school;
  }

  const firstSchool = await prisma.school.findFirst({ orderBy: { nome: "asc" } });
  if (!firstSchool) redirect("/schools");
  return firstSchool;
}
