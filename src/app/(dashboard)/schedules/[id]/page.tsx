import { requireRole } from "@/core/auth/session";
import { PODE_GERENCIAR_HORARIOS } from "@/core/auth/permissions";
import { prisma } from "@/infrastructure/database/prisma";
import { scheduleService } from "@/features/scheduling/services/schedule.service";
import { classRepository } from "@/infrastructure/repositories/class.repository";
import { teacherService } from "@/features/teachers/services/teacher.service";
import { ScheduleEditor } from "@/features/scheduling/components/schedule-editor";
import { ExportButtons } from "@/features/scheduling/components/export-buttons";
import { Button } from "@/components/ui/button";

export default async function ScheduleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole(PODE_GERENCIAR_HORARIOS);
  const { id } = await params;
  const schedule = await scheduleService.getById(id);
  const school = await prisma.school.findUniqueOrThrow({ where: { id: schedule.schoolId } });
  const classes = await classRepository.findAllBySchool(schedule.schoolId);
  const teachers = await teacherService.listBySchool(schedule.schoolId);

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight">{schedule.nome}</h1>
          <p className="text-sm text-muted-foreground">
            {school.nome} — Pontuação: {schedule.score}/100
            {schedule.ativo ? " — Ativo" : ""}
          </p>
        </div>
        <div className="flex items-center gap-2 no-print">
          {teachers.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              render={<a href={`/schedules/${schedule.id}/teachers/${teachers[0].id}`} />}
            >
              Horário por Professor
            </Button>
          )}
          <ExportButtons
            scheduleId={schedule.id}
            scheduleNome={schedule.nome}
            lessons={schedule.lessons}
            classes={classes}
            tipoPEI={school.tipoPEI}
            printAreaId="schedule-print-area"
          />
        </div>
      </div>
      <div id="schedule-print-area">
        <ScheduleEditor
          scheduleId={schedule.id}
          schoolId={schedule.schoolId}
          lessons={schedule.lessons}
          classes={classes}
          tipoPEI={school.tipoPEI}
        />
      </div>
    </div>
  );
}
