"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DIAS_SEMANA, DIA_SEMANA_LABEL, getPeriodos } from "@/core/scheduling/constants";
import type { TeacherAvailability } from "@/generated/prisma/client";
import type { TipoPEI } from "@/generated/prisma/enums";
import { updateAvailabilityAction } from "../actions/teacher.actions";

export function AvailabilityGrid({
  teacherId,
  schoolId,
  tipoPEI,
  availability,
}: {
  teacherId: string;
  schoolId: string;
  tipoPEI: TipoPEI;
  availability: TeacherAvailability[];
}) {
  const [isPending, startTransition] = useTransition();
  const periodos = getPeriodos(tipoPEI);

  const isAvailable = (dia: string, periodo: number) => {
    const entry = availability.find(
      (a) => a.diaSemana === dia && a.periodo === periodo,
    );
    return entry ? entry.available : true;
  };

  const action = updateAvailabilityAction.bind(null, teacherId, schoolId, tipoPEI);

  return (
    <form
      action={(formData) => startTransition(() => action(formData))}
      className="space-y-4"
    >
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Aula</TableHead>
              {DIAS_SEMANA.map((dia) => (
                <TableHead key={dia} className="text-center">
                  {DIA_SEMANA_LABEL[dia]}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {periodos.map((periodo) => (
              <TableRow key={periodo}>
                <TableCell className="font-medium">{periodo}ª</TableCell>
                {DIAS_SEMANA.map((dia) => (
                  <TableCell key={dia} className="text-center">
                    <input
                      type="checkbox"
                      name={`${dia}-${periodo}`}
                      defaultChecked={isAvailable(dia, periodo)}
                      className="size-4"
                    />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <Button type="submit" disabled={isPending}>
        {isPending ? "Salvando..." : "Salvar disponibilidade"}
      </Button>
    </form>
  );
}
