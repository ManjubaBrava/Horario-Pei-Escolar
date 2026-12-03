import { DIAS_SEMANA, DIA_SEMANA_LABEL, getPeriodos } from "@/core/scheduling/constants";
import type { Class, Lesson, Subject, Teacher } from "@/generated/prisma/client";
import type { TipoPEI } from "@/generated/prisma/enums";

type LessonWithRelations = Lesson & {
  subject: Subject;
  teacher: Teacher | null;
};

/**
 * Visão "mural": todas as turmas lado a lado (colunas), com os dias da semana
 * em blocos e as aulas em linhas — igual ao quadro de horários da escola.
 */
export function ScheduleWallGrid({
  lessons,
  classes,
  tipoPEI,
}: {
  lessons: LessonWithRelations[];
  classes: Class[];
  tipoPEI: TipoPEI;
}) {
  const periodos = getPeriodos(tipoPEI);
  const turmas = [...classes].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  const porCelula = new Map<string, LessonWithRelations>();
  for (const l of lessons) porCelula.set(`${l.classId}|${l.diaSemana}|${l.periodo}`, l);

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full border-collapse text-xs">
        <thead className="sticky top-0 z-10">
          <tr className="bg-muted">
            <th className="w-10 border p-1.5 text-center font-semibold">Aula</th>
            {turmas.map((t) => (
              <th key={t.id} className="border p-1.5 text-center font-semibold whitespace-nowrap">
                <div>{t.nome}</div>
                {t.observacoes && (
                  <div className="text-[10px] font-normal text-muted-foreground">
                    {t.observacoes.replace("Itinerário ", "")}
                  </div>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {DIAS_SEMANA.map((dia) => (
            <DiaBloco
              key={dia}
              titulo={DIA_SEMANA_LABEL[dia]}
              colunas={turmas.length + 1}
              linhas={periodos.map((p) => (
                <tr key={`${dia}-${p}`}>
                  <td className="border bg-muted/50 p-1 text-center font-medium">{p}</td>
                  {turmas.map((t) => {
                    const l = porCelula.get(`${t.id}|${dia}|${p}`);
                    return (
                      <td
                        key={t.id}
                        title={l ? l.subject.nome : undefined}
                        className="border p-1 text-center font-semibold whitespace-nowrap"
                        style={l ? { backgroundColor: l.subject.cor, color: "white" } : undefined}
                      >
                        {l ? (
                          <>
                            {l.teacher && (
                              <span className="font-normal">{l.teacher.nome.split(" ")[0]} </span>
                            )}
                            {l.subject.sigla}
                          </>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DiaBloco({
  titulo,
  colunas,
  linhas,
}: {
  titulo: string;
  colunas: number;
  linhas: React.ReactNode[];
}) {
  return (
    <>
      <tr>
        <td
          colSpan={colunas}
          className="border bg-foreground px-3 py-1 text-sm font-bold uppercase tracking-wide text-background"
        >
          {titulo}
        </td>
      </tr>
      {linhas}
    </>
  );
}
