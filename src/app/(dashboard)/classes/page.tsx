import Link from "next/link";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/core/auth/session";
import { resolveActiveSchool } from "@/core/auth/active-school";
import { PODE_GERENCIAR_CADASTROS } from "@/core/auth/permissions";
import { classService } from "@/features/classes/services/class.service";
import { ClassTable } from "@/features/classes/components/class-table";

export default async function ClassesPage({
  searchParams,
}: {
  searchParams: Promise<{ schoolId?: string }>;
}) {
  await requireRole(PODE_GERENCIAR_CADASTROS);
  const { schoolId } = await searchParams;
  const school = await resolveActiveSchool(schoolId);
  const classes = await classService.listBySchool(school.id);

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight">Turmas</h1>
          <p className="text-sm text-muted-foreground">{school.nome}</p>
        </div>
        <Button render={<Link href="/classes/new" />}>Nova Turma</Button>
      </div>
      <ClassTable classes={classes} schoolId={school.id} />
    </div>
  );
}
