"use client";

import { useState, useTransition } from "react";
import {
  DndContext,
  type DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import { DIAS_SEMANA, DIA_SEMANA_LABEL, getPeriodos } from "@/core/scheduling/constants";
import type { TipoPEI } from "@/generated/prisma/enums";
import type { Class, Lesson, Room, Subject, Teacher } from "@/generated/prisma/client";
import { moveLessonAction } from "../actions/schedule.actions";

type LessonWithRelations = Lesson & {
  class: Class;
  subject: Subject;
  teacher: Teacher | null;
  room: Room | null;
};

function LessonChip({ lesson }: { lesson: LessonWithRelations }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: lesson.id,
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={{
        transform: transform
          ? `translate(${transform.x}px, ${transform.y}px)`
          : undefined,
        opacity: isDragging ? 0.4 : 1,
        backgroundColor: lesson.subject.cor,
        color: "white",
      }}
      title={lesson.subject.nome}
      className="cursor-grab active:cursor-grabbing rounded p-1 text-center select-none"
    >
      <div className="font-semibold">{lesson.subject.sigla}</div>
      {lesson.teacher && <div className="text-xs opacity-90 truncate">{lesson.teacher.nome}</div>}
    </div>
  );
}

function DroppableCell({
  cellId,
  children,
}: {
  cellId: string;
  children: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: cellId });

  return (
    <td
      ref={setNodeRef}
      className={`border p-1 text-center align-top h-16 w-28 ${
        isOver ? "bg-accent" : ""
      }`}
    >
      {children}
    </td>
  );
}

export function ScheduleEditor({
  scheduleId,
  schoolId,
  lessons,
  classes,
  tipoPEI,
}: {
  scheduleId: string;
  schoolId: string;
  lessons: LessonWithRelations[];
  classes: Class[];
  tipoPEI: TipoPEI;
}) {
  const periodos = getPeriodos(tipoPEI);
  const [items, setItems] = useState(lessons);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;

    const lessonId = String(active.id);
    const [, classId, dia, periodoStr] = String(over.id).split("__");
    const periodo = Number(periodoStr);
    const diaSemana = dia as LessonWithRelations["diaSemana"];

    const lesson = items.find((l) => l.id === lessonId);
    if (!lesson || lesson.classId !== classId) return;
    if (lesson.diaSemana === diaSemana && lesson.periodo === periodo) return;

    const target = items.find(
      (l) => l.classId === classId && l.diaSemana === diaSemana && l.periodo === periodo,
    );

    const previous = items;
    setItems((current) =>
      current.map((l) => {
        if (l.id === lesson.id) return { ...l, diaSemana, periodo };
        if (target && l.id === target.id) {
          return { ...l, diaSemana: lesson.diaSemana, periodo: lesson.periodo };
        }
        return l;
      }),
    );
    setError(null);

    startTransition(async () => {
      const result = await moveLessonAction(
        scheduleId,
        schoolId,
        lessonId,
        classId,
        diaSemana,
        periodo,
      );
      if (result.error) {
        setError(result.error);
        setItems(previous);
      }
    });
  }

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div className="space-y-10">
        {error && (
          <p className="text-sm text-destructive border border-destructive rounded p-2">
            {error}
          </p>
        )}
        {classes.map((klass) => {
          const classLessons = items.filter((l) => l.classId === klass.id);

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
                            <DroppableCell
                              key={dia}
                              cellId={`cell__${klass.id}__${dia}__${periodo}`}
                            >
                              {lesson ? (
                                <LessonChip lesson={lesson} />
                              ) : (
                                <span className="text-muted-foreground">—</span>
                              )}
                            </DroppableCell>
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
    </DndContext>
  );
}
