import { requireRole } from "@/core/auth/session";
import { PODE_GERENCIAR_HORARIOS } from "@/core/auth/permissions";
import { prisma } from "@/infrastructure/database/prisma";
import { scheduleService } from "@/features/scheduling/services/schedule.service";
import { teacherService } from "@/features/teachers/services/teacher.service";
import { TeacherScheduleGrid } from "@/features/scheduling/components/teacher-schedule-grid";
import { PrintButton } from "@/features/scheduling/components/print-button";
import { Button } from "@/components/ui/button";

/** Horário de cada professor, um por página, pronto para imprimir (atribuição de aulas) */
export default async function TeachersPrintPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole(PODE_GERENCIAR_HORARIOS);
  const { id } = await params;
  const schedule = await scheduleService.getById(id);
  const school = await prisma.school.findUniqueOrThrow({ where: { id: schedule.schoolId } });
  const teachers = (await teacherService.listBySchool(schedule.schoolId))
    .map((t) => ({ teacher: t, aulas: schedule.lessons.filter((l) => l.teacherId === t.id).length }))
    .filter((x) => x.aulas > 0)
    .sort((a, b) => a.teacher.nome.localeCompare(b.teacher.nome, "pt-BR"));

  return (
    <div className="p-8 space-y-6">
      <div className="no-print flex items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight">
            Horário por professor
          </h1>
          <p className="text-sm text-muted-foreground">
            {school.nome} — {schedule.nome} · {teachers.length}{" "}
            {teachers.length === 1 ? "professor" : "professores"} · uma página por professor
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" render={<a href={`/schedules/${id}`} />}>
            Voltar
          </Button>
          {teachers.length > 0 && <PrintButton label="Imprimir todos" />}
        </div>
      </div>

      {teachers.length === 0 ? (
        <div className="rounded-lg border p-6 text-sm text-muted-foreground">
          Esta grade ainda não tem professores. Cadastre a atribuição de aulas em{" "}
          <a className="underline" href={`/teachers?schoolId=${school.id}`}>
            Professores
          </a>{" "}
          e gere o horário de novo: cada professor aparecerá aqui em uma página própria.
        </div>
      ) : (
        teachers.map(({ teacher, aulas }) => (
          <section key={teacher.id} className="quebra-pagina space-y-2">
            <p className="text-xs text-muted-foreground">
              {school.nome} — {schedule.nome} · {aulas} aulas por semana
            </p>
            <TeacherScheduleGrid
              lessons={schedule.lessons}
              teacher={teacher}
              tipoPEI={school.tipoPEI}
            />
          </section>
        ))
      )}
    </div>
  );
}
