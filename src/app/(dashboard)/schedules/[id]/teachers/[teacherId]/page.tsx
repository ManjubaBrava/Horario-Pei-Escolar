import { notFound } from "next/navigation";
import { requireRole } from "@/core/auth/session";
import { PODE_GERENCIAR_HORARIOS } from "@/core/auth/permissions";
import { prisma } from "@/infrastructure/database/prisma";
import { scheduleService } from "@/features/scheduling/services/schedule.service";
import { teacherService } from "@/features/teachers/services/teacher.service";
import { TeacherScheduleGrid } from "@/features/scheduling/components/teacher-schedule-grid";
import { TeacherSelector } from "@/features/scheduling/components/teacher-selector";
import { Button } from "@/components/ui/button";

export default async function TeacherSchedulePage({
  params,
}: {
  params: Promise<{ id: string; teacherId: string }>;
}) {
  await requireRole(PODE_GERENCIAR_HORARIOS);
  const { id, teacherId } = await params;
  const schedule = await scheduleService.getById(id);
  const school = await prisma.school.findUniqueOrThrow({ where: { id: schedule.schoolId } });
  const teachers = await teacherService.listBySchool(schedule.schoolId);
  const teacher = teachers.find((t) => t.id === teacherId);
  if (!teacher) notFound();

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight">
            Horário Individual — {teacher.nome}
          </h1>
          <p className="text-sm text-muted-foreground">
            {school.nome} — {schedule.nome}
          </p>
        </div>
        <Button variant="outline" size="sm" render={<a href={`/schedules/${id}`} />}>
          Voltar ao horário da escola
        </Button>
      </div>

      <TeacherSelector scheduleId={id} teachers={teachers} selectedTeacherId={teacher.id} />

      <div id="teacher-print-area">
        <TeacherScheduleGrid lessons={schedule.lessons} teacher={teacher} tipoPEI={school.tipoPEI} />
      </div>
    </div>
  );
}
