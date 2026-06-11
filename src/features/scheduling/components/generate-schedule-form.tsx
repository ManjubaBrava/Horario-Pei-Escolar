"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { generateScheduleAction, ScheduleFormState } from "../actions/schedule.actions";

const initialState: ScheduleFormState = {};

export function GenerateScheduleForm({ schoolId }: { schoolId: string }) {
  const action = generateScheduleAction.bind(null, schoolId);
  const [state, formAction, isPending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-4 max-w-md">
      <div className="space-y-2">
        <Label htmlFor="nome">Nome do Horário</Label>
        <Input id="nome" name="nome" placeholder="ex: Horário 1º Semestre 2026" required />
        {state.fieldErrors?.nome && (
          <p className="text-sm text-destructive">{state.fieldErrors.nome[0]}</p>
        )}
      </div>
      {state.error && <p className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" disabled={isPending}>
        {isPending ? "Gerando..." : "Gerar Horário"}
      </Button>
    </form>
  );
}
