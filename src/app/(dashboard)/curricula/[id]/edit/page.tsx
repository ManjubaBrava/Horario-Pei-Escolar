import { requireRole } from "@/core/auth/session";
import { PODE_GERENCIAR_CADASTROS } from "@/core/auth/permissions";
import { curriculumService } from "@/features/curricula/services/curriculum.service";
import { subjectService } from "@/features/subjects/services/subject.service";
import { CurriculumForm } from "@/features/curricula/components/curriculum-form";

export default async function EditCurriculumPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole(PODE_GERENCIAR_CADASTROS);
  const { id } = await params;
  const curriculum = await curriculumService.getById(id);
  const subjects = await subjectService.listBySchool(curriculum.schoolId);

  return (
    <div className="p-8 space-y-6">
      <h1 className="font-serif text-2xl font-semibold tracking-tight">Editar Matriz Curricular</h1>
      <CurriculumForm schoolId={curriculum.schoolId} subjects={subjects} curriculum={curriculum} />
    </div>
  );
}
