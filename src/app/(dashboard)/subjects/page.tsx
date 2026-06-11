import Link from "next/link";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/core/auth/session";
import { resolveActiveSchool } from "@/core/auth/active-school";
import { PODE_GERENCIAR_CADASTROS } from "@/core/auth/permissions";
import { subjectService } from "@/features/subjects/services/subject.service";
import { SubjectTable } from "@/features/subjects/components/subject-table";

export default async function SubjectsPage({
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight">Disciplinas</h1>
          <p className="text-sm text-muted-foreground">{school.nome}</p>
        </div>
        <Button render={<Link href="/subjects/new" />}>Nova Disciplina</Button>
      </div>
      <SubjectTable subjects={subjects} schoolId={school.id} />
    </div>
  );
}
