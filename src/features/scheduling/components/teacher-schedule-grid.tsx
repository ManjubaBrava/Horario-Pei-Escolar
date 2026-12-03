import { DIAS_SEMANA, DIA_SEMANA_LABEL, getPeriodos } from "@/core/scheduling/constants";
import type { TipoPEI } from "@/generated/prisma/enums";
import type { Class, Lesson, Room, Subject, Teacher } from "@/generated/prisma/client";

type LessonWithRelations = Lesson & {
  class: Class;
  subject: Subject;
  teacher: Teacher | null;
  room: Room | null;
};

export function TeacherScheduleGrid({
  lessons,
  teacher,
  tipoPEI,
}: {
  lessons: LessonWithRelations[];
  teacher: Teacher;
  tipoPEI: TipoPEI;
}) {
  const periodos = getPeriodos(tipoPEI);
  const teacherLessons = lessons.filter((l) => l.teacherId === teacher.id);

  return (
    <div className="space-y-2">
      <h2 className="text-lg font-semibold">{teacher.nome}</h2>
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
                <td className="border p-2 text-center font-medium bg-muted/50">{periodo}</td>
                {DIAS_SEMANA.map((dia) => {
                  const lesson = teacherLessons.find(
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
                          <div className="font-semibold">{lesson.class.nome}</div>
                          <div className="text-xs opacity-90">{lesson.subject.sigla}</div>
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
}
