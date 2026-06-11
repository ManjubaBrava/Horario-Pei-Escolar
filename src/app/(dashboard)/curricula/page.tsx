import Link from "next/link";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/core/auth/session";
import { resolveActiveSchool } from "@/core/auth/active-school";
import { PODE_GERENCIAR_CADASTROS } from "@/core/auth/permissions";
import { curriculumService } from "@/features/curricula/services/curriculum.service";
import { CurriculumTable } from "@/features/curricula/components/curriculum-table";

export default async function CurriculaPage({
  searchParams,
}: {
  searchParams: Promise<{ schoolId?: string }>;
}) {
  await requireRole(PODE_GERENCIAR_CADASTROS);
  const { schoolId } = await searchParams;
  const school = await resolveActiveSchool(schoolId);
  const curricula = await curriculumService.listBySchool(school.id);

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight">Matriz Curricular</h1>
          <p className="text-sm text-muted-foreground">{school.nome}</p>
        </div>
        <Button render={<Link href="/curricula/new" />}>Nova Matriz</Button>
      </div>
      <CurriculumTable curricula={curricula} schoolId={school.id} />
    </div>
  );
}
