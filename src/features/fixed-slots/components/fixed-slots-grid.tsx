"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { DIAS_SEMANA, DIA_SEMANA_LABEL, getPeriodos } from "@/core/scheduling/constants";
import type { FixedSlot, Subject } from "@/generated/prisma/client";
import type { TipoPEI } from "@/generated/prisma/enums";
import { saveFixedSlotsAction } from "../actions/fixed-slot.actions";

export function FixedSlotsGrid({
  schoolId,
  tipoPEI,
  subjects,
  fixedSlots,
}: {
  schoolId: string;
  tipoPEI: TipoPEI;
  subjects: Subject[];
  fixedSlots: FixedSlot[];
}) {
  const [isPending, startTransition] = useTransition();
  const [salvo, setSalvo] = useState(false);
  const periodos = getPeriodos(tipoPEI);
  const action = saveFixedSlotsAction.bind(null, schoolId, tipoPEI);
  const subjectById = new Map(subjects.map((s) => [s.id, s]));

  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fixedSlots.map((f) => [`${f.diaSemana}-${f.periodo}`, f.subjectId])),
  );

  const total = Object.values(values).filter(Boolean).length;

  return (
    <form
      action={(formData) =>
        startTransition(async () => {
          await action(formData);
          setSalvo(true);
        })
      }
      className="space-y-4"
    >
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-muted/50">
              <th className="w-16 p-2 text-left text-xs font-semibold uppercase text-muted-foreground">
                Aula
              </th>
              {DIAS_SEMANA.map((dia) => (
                <th key={dia} className="p-2 text-center text-xs font-semibold uppercase text-muted-foreground">
                  {DIA_SEMANA_LABEL[dia]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {periodos.map((periodo) => (
              <tr key={periodo} className="border-t">
                <td className="p-2 font-medium">{periodo}ª</td>
                {DIAS_SEMANA.map((dia) => {
                  const k = `${dia}-${periodo}`;
                  const subject = subjectById.get(values[k] ?? "");
                  return (
                    <td key={k} className="p-1">
                      <select
                        name={k}
                        aria-label={`${DIA_SEMANA_LABEL[dia]}, ${periodo}ª aula`}
                        value={values[k] ?? ""}
                        onChange={(e) => {
                          setSalvo(false);
                          setValues((v) => ({ ...v, [k]: e.target.value }));
                        }}
                        className="w-full rounded-md border px-2 py-1.5 text-sm"
                        style={
                          subject
                            ? { backgroundColor: subject.cor, color: "white", fontWeight: 600 }
                            : undefined
                        }
                      >
                        <option value="">— livre —</option>
                        {subjects.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.nome}
                          </option>
                        ))}
                      </select>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Salvando..." : "Salvar horários fixos"}
        </Button>
        <span className="text-sm text-muted-foreground">
          {total} {total === 1 ? "horário reservado" : "horários reservados"} por turma
          {salvo && !isPending ? " · salvo ✓" : ""}
        </span>
      </div>
    </form>
  );
}
