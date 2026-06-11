"use client";

import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Teacher } from "@/generated/prisma/client";

export function TeacherSelector({
  scheduleId,
  teachers,
  selectedTeacherId,
}: {
  scheduleId: string;
  teachers: Teacher[];
  selectedTeacherId: string;
}) {
  const router = useRouter();

  return (
    <Select
      value={selectedTeacherId}
      onValueChange={(value) => router.push(`/schedules/${scheduleId}/teachers/${value}`)}
    >
      <SelectTrigger className="w-64">
        <SelectValue placeholder="Selecione um professor" />
      </SelectTrigger>
      <SelectContent>
        {teachers.map((teacher) => (
          <SelectItem key={teacher.id} value={teacher.id}>
            {teacher.nome}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
