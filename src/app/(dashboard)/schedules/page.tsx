import Link from "next/link";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/core/auth/session";
import { resolveActiveSchool } from "@/core/auth/active-school";
import { PODE_GERENCIAR_HORARIOS } from "@/core/auth/permissions";
import { scheduleService } from "@/features/scheduling/services/schedule.service";
import { ScheduleTable } from "@/features/scheduling/components/schedule-table";

export default async function SchedulesPage({
  searchParams,
}: {
  searchParams: Promise<{ schoolId?: string }>;
}) {
  await requireRole(PODE_GERENCIAR_HORARIOS);
  const { schoolId } = await searchParams;
  const school = await resolveActiveSchool(schoolId);
  const schedules = await scheduleService.listBySchool(school.id);

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight">Horários</h1>
          <p className="text-sm text-muted-foreground">{school.nome}</p>
        </div>
        <Button render={<Link href="/schedules/new" />}>Gerar Horário</Button>
      </div>
      <ScheduleTable schedules={schedules} schoolId={school.id} />
    </div>
  );
}
