import { requireRole } from "@/core/auth/session";
import { resolveActiveSchool } from "@/core/auth/active-school";
import { PODE_GERENCIAR_CADASTROS } from "@/core/auth/permissions";
import { prisma } from "@/infrastructure/database/prisma";
import { ClassForm } from "@/features/classes/components/class-form";

export default async function NewClassPage({
  searchParams,
}: {
  searchParams: Promise<{ schoolId?: string }>;
}) {
  await requireRole(PODE_GERENCIAR_CADASTROS);
  const { schoolId } = await searchParams;
  const school = await resolveActiveSchool(schoolId);
  const curricula = await prisma.curriculum.findMany({
    where: { schoolId: school.id },
    orderBy: { nome: "asc" },
  });

  return (
    <div className="p-8 space-y-6">
      <h1 className="font-serif text-2xl font-semibold tracking-tight">Nova Turma</h1>
      <ClassForm schoolId={school.id} curricula={curricula} />
    </div>
  );
}
