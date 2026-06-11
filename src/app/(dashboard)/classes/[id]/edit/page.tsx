import { requireRole } from "@/core/auth/session";
import { PODE_GERENCIAR_CADASTROS } from "@/core/auth/permissions";
import { prisma } from "@/infrastructure/database/prisma";
import { classService } from "@/features/classes/services/class.service";
import { ClassForm } from "@/features/classes/components/class-form";

export default async function EditClassPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole(PODE_GERENCIAR_CADASTROS);
  const { id } = await params;
  const klass = await classService.getById(id);
  const curricula = await prisma.curriculum.findMany({
    where: { schoolId: klass.schoolId },
    orderBy: { nome: "asc" },
  });

  return (
    <div className="p-8 space-y-6">
      <h1 className="font-serif text-2xl font-semibold tracking-tight">Editar Turma</h1>
      <ClassForm schoolId={klass.schoolId} klass={klass} curricula={curricula} />
    </div>
  );
}
