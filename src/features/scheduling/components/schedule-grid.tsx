import { DIAS_SEMANA, DIA_SEMANA_LABEL, getPeriodos } from "@/core/scheduling/constants";
import type { TipoPEI } from "@/generated/prisma/enums";
import type { Class, Lesson, Room, Subject, Teacher } from "@/generated/prisma/client";

type LessonWithRelations = Lesson & {
  class: Class;
  subject: Subject;
  teacher: Teacher | null;
  room: Room | null;
};

export function ScheduleGrid({
  lessons,
  classes,
  tipoPEI,
}: {
  lessons: LessonWithRelations[];
  classes: Class[];
  tipoPEI: TipoPEI;
}) {
  const periodos = getPeriodos(tipoPEI);

  return (
    <div className="space-y-10">
      {classes.map((klass) => {
        const classLessons = lessons.filter((l) => l.classId === klass.id);

        return (
          <div key={klass.id} className="space-y-2">
            <h2 className="text-lg font-semibold">{klass.nome}</h2>
            <div className="overflow-x-auto">
              <table className="border-collapse w-full text-sm">
                <thead>
                  <tr>
                    <th className="border p-2 bg-muted">Período</th>
                    {DIAS_SEMANA.map((dia) => (
                      <th key={dia} className="border p-2 bg-muted">
                        {DIA_SEMANA_LABEL[dia]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {periodos.map((periodo) => (
                    <tr key={periodo}>
                      <td className="border p-2 text-center font-medium bg-muted/50">
                        {periodo}
                      </td>
                      {DIAS_SEMANA.map((dia) => {
                        const lesson = classLessons.find(
                          (l) => l.diaSemana === dia && l.periodo === periodo,
                        );
                        return (
                          <td
                            key={dia}
                            className="border p-2 text-center"
                            style={lesson ? { backgroundColor: lesson.subject.cor, color: "white" } : undefined}
                          >
                            {lesson ? (
                              <div>
                                <div className="font-medium">{lesson.subject.sigla}</div>
                                <div className="text-xs opacity-90">
                                  {lesson.teacher?.nome ?? ""}
                                </div>
                              </div>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}
