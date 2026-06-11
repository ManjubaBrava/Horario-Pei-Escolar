import { requireRole } from "@/core/auth/session";
import { resolveActiveSchool } from "@/core/auth/active-school";
import { PODE_GERENCIAR_CADASTROS } from "@/core/auth/permissions";
import { subjectService } from "@/features/subjects/services/subject.service";
import { CurriculumForm } from "@/features/curricula/components/curriculum-form";

export default async function NewCurriculumPage({
  searchParams,
}: {
  searchParams: Promise<{ schoolId?: string }>;
}) {
  await requireRole(PODE_GERENCIAR_CADASTROS);
  const { schoolId } = await searchParams;
  const school = await resolveActiveSchool(schoolId);
  const subjects = await subjectService.listBySchool(school.id);

  return (
    <div className="p-8 space-y-6">
      <h1 className="font-serif text-2xl font-semibold tracking-tight">Nova Matriz Curricular</h1>
      <CurriculumForm schoolId={school.id} subjects={subjects} />
    </div>
  );
}
