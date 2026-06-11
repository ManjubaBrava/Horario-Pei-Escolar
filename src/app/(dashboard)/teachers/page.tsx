import Link from "next/link";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/core/auth/session";
import { resolveActiveSchool } from "@/core/auth/active-school";
import { PODE_GERENCIAR_CADASTROS } from "@/core/auth/permissions";
import { teacherService } from "@/features/teachers/services/teacher.service";
import { TeacherTable } from "@/features/teachers/components/teacher-table";

export default async function TeachersPage({
  searchParams,
}: {
  searchParams: Promise<{ schoolId?: string }>;
}) {
  await requireRole(PODE_GERENCIAR_CADASTROS);
  const { schoolId } = await searchParams;
  const school = await resolveActiveSchool(schoolId);
  const teachers = await teacherService.listBySchool(school.id);

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight">Professores</h1>
          <p className="text-sm text-muted-foreground">{school.nome}</p>
        </div>
        <Button render={<Link href="/teachers/new" />}>Novo Professor</Button>
      </div>
      <TeacherTable teachers={teachers} schoolId={school.id} />
    </div>
  );
}
