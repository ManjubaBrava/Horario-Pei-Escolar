import { requireRole } from "@/core/auth/session";
import { PODE_GERENCIAR_HORARIOS } from "@/core/auth/permissions";
import { prisma } from "@/infrastructure/database/prisma";
import { scheduleService } from "@/features/scheduling/services/schedule.service";
import { classRepository } from "@/infrastructure/repositories/class.repository";
import { teacherService } from "@/features/teachers/services/teacher.service";
import { ScheduleEditor } from "@/features/scheduling/components/schedule-editor";
import { ScheduleWallGrid } from "@/features/scheduling/components/schedule-wall-grid";
import { ExportButtons } from "@/features/scheduling/components/export-buttons";
import { Button } from "@/components/ui/button";
import { PAUSAS_SEM_DOBRADINHA } from "@/core/scheduling/constants";

export default async function ScheduleDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ vista?: string }>;
}) {
  await requireRole(PODE_GERENCIAR_HORARIOS);
  const { id } = await params;
  const { vista } = await searchParams;
  const mural = vista !== "turma"; // padrão: todas as turmas juntas
  const schedule = await scheduleService.getById(id);
  const school = await prisma.school.findUniqueOrThrow({ where: { id: schedule.schoolId } });
  const classes = await classRepository.findAllBySchool(schedule.schoolId);
  const teachers = await teacherService.listBySchool(schedule.schoolId);

  // Aulas que ficaram fora do turno preferido da disciplina (manhã = até a aula do almoço)
  const ultimaAulaManha = PAUSAS_SEM_DOBRADINHA[school.tipoPEI][0] ?? 99;
  const fora = schedule.lessons.filter(
    (l) =>
      (l.subject.preferencia === "MANHA" && l.periodo > ultimaAulaManha) ||
      (l.subject.preferencia === "TARDE" && l.periodo <= ultimaAulaManha),
  );
  const comPreferencia = schedule.lessons.filter((l) => l.subject.preferencia !== "QUALQUER");

  // Disciplinas "série junta": os horários devem ser iguais em todas as turmas da série
  const horariosPor = new Map<string, Map<string, string[]>>(); // série|disciplina → turma → horários
  for (const l of schedule.lessons) {
    if (!l.subject.sincronizarSerie) continue;
    const g = `${l.class.serie}|${l.subject.sigla}`;
    const porTurma = horariosPor.get(g) ?? new Map<string, string[]>();
    porTurma.set(l.class.nome, [...(porTurma.get(l.class.nome) ?? []), `${l.diaSemana}-${l.periodo}`]);
    horariosPor.set(g, porTurma);
  }
  const serieJunta = [...horariosPor.entries()].map(([g, porTurma]) => ({
    g,
    ok: new Set([...porTurma.values()].map((h) => h.sort().join(","))).size === 1,
  }));
  const desencontradas = serieJunta.filter((x) => !x.ok).map((x) => x.g.replace("|", " "));

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight">{schedule.nome}</h1>
          <p className="text-sm text-muted-foreground">
            {school.nome} — Pontuação: {schedule.score}/100
            {schedule.ativo ? " — Ativo" : ""}
          </p>
          {serieJunta.length > 0 && (
            <p className="mt-1 text-sm">
              {desencontradas.length === 0
                ? "Aulas de série junta no mesmo horário em todas as turmas ✓"
                : `Fora do horário da série: ${desencontradas.join(", ")}`}
            </p>
          )}
          {comPreferencia.length > 0 && (
            <p className="mt-1 text-sm">
              {fora.length === 0
                ? `Turno preferido respeitado em todas as ${comPreferencia.length} aulas com preferência ✓`
                : `${fora.length} de ${comPreferencia.length} aulas com preferência ficaram fora do turno preferido: ` +
                  [...new Set(fora.map((l) => `${l.class.nome} ${l.subject.sigla}`))].join(", ")}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 no-print">
          <Button
            variant="outline"
            size="sm"
            render={<a href={`/schedules/${schedule.id}/professores`} />}
          >
            Imprimir por professor
          </Button>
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
      <div className="no-print inline-flex rounded-lg border p-1 text-sm">
        <a
          href={`/schedules/${schedule.id}`}
          className={`rounded-md px-3 py-1.5 ${mural ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
        >
          Todas as turmas
        </a>
        <a
          href={`/schedules/${schedule.id}?vista=turma`}
          className={`rounded-md px-3 py-1.5 ${!mural ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
        >
          Por turma (arrastar e soltar)
        </a>
      </div>
      <div id="schedule-print-area">
        {mural ? (
          <ScheduleWallGrid lessons={schedule.lessons} classes={classes} tipoPEI={school.tipoPEI} />
        ) : (
          <ScheduleEditor
            scheduleId={schedule.id}
            schoolId={schedule.schoolId}
            lessons={schedule.lessons}
            classes={classes}
            tipoPEI={school.tipoPEI}
          />
        )}
      </div>
    </div>
  );
}
