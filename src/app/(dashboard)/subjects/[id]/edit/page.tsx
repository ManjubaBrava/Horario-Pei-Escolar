import { requireRole } from "@/core/auth/session";
import { PODE_GERENCIAR_CADASTROS } from "@/core/auth/permissions";
import { subjectService } from "@/features/subjects/services/subject.service";
import { SubjectForm } from "@/features/subjects/components/subject-form";

export default async function EditSubjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole(PODE_GERENCIAR_CADASTROS);
  const { id } = await params;
  const subject = await subjectService.getById(id);

  return (
    <div className="p-8 space-y-6">
      <h1 className="font-serif text-2xl font-semibold tracking-tight">Editar Disciplina</h1>
      <SubjectForm schoolId={subject.schoolId} subject={subject} />
    </div>
  );
}
