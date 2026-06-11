"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { Subject } from "@/generated/prisma/client";
import { updateSubjectsAction } from "../actions/teacher.actions";

export function SubjectsGrid({
  teacherId,
  schoolId,
  subjects,
  selectedSubjectIds,
}: {
  teacherId: string;
  schoolId: string;
  subjects: Subject[];
  selectedSubjectIds: string[];
}) {
  const [isPending, startTransition] = useTransition();
  const action = updateSubjectsAction.bind(null, teacherId, schoolId);

  return (
    <form
      action={(formData) => startTransition(() => action(formData))}
      className="space-y-4"
    >
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
        {subjects.map((subject) => (
          <div key={subject.id} className="flex items-center gap-2">
            <input
              type="checkbox"
              id={`subject-${subject.id}`}
              name="subjectIds"
              value={subject.id}
              defaultChecked={selectedSubjectIds.includes(subject.id)}
              className="size-4"
            />
            <Label htmlFor={`subject-${subject.id}`}>{subject.nome}</Label>
          </div>
        ))}
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending ? "Salvando..." : "Salvar disciplinas"}
      </Button>
    </form>
  );
}
