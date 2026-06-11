import { requireRole } from "@/core/auth/session";
import { resolveActiveSchool } from "@/core/auth/active-school";
import { PODE_GERENCIAR_HORARIOS } from "@/core/auth/permissions";
import { classService } from "@/features/classes/services/class.service";
import { GenerateScheduleForm } from "@/features/scheduling/components/generate-schedule-form";

export default async function NewSchedulePage({
  searchParams,
}: {
  searchParams: Promise<{ schoolId?: string }>;
}) {
  await requireRole(PODE_GERENCIAR_HORARIOS);
  const { schoolId } = await searchParams;
  const school = await resolveActiveSchool(schoolId);
  const classes = await classService.listBySchool(school.id);
  const classesComObs = classes.filter((c) => c.observacoes?.trim());

  return (
    <div className="p-8 space-y-6">
      <h1 className="font-serif text-2xl font-semibold tracking-tight">Gerar Horário</h1>
      <p className="text-sm text-muted-foreground">{school.nome}</p>

      {classesComObs.length > 0 && (
        <div className="max-w-md rounded-2xl border border-accent/40 bg-accent/10 p-4 space-y-3">
          <p className="text-sm font-medium">
            Observações cadastradas — o gerador não aplica isto automaticamente,
            ajuste manualmente no editor após gerar:
          </p>
          {classesComObs.map((c) => (
            <div key={c.id} className="text-sm">
              <p className="font-semibold">{c.nome}</p>
              <p className="text-muted-foreground whitespace-pre-line">{c.observacoes}</p>
            </div>
          ))}
        </div>
      )}

      <GenerateScheduleForm schoolId={school.id} />
    </div>
  );
}
