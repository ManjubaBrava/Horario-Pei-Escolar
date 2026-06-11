"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { Subject } from "@/generated/prisma/client";
import {
  createSubjectAction,
  updateSubjectAction,
  SubjectFormState,
} from "../actions/subject.actions";

const initialState: SubjectFormState = {};

export function SubjectForm({
  schoolId,
  subject,
}: {
  schoolId: string;
  subject?: Subject;
}) {
  const router = useRouter();
  const action = subject
    ? updateSubjectAction.bind(null, subject.id, schoolId)
    : createSubjectAction.bind(null, schoolId);
  const [state, formAction, isPending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-4 max-w-lg">
      <div className="space-y-2">
        <Label htmlFor="nome">Nome</Label>
        <Input id="nome" name="nome" defaultValue={subject?.nome} required />
        {state.fieldErrors?.nome && (
          <p className="text-sm text-destructive">{state.fieldErrors.nome[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="sigla">Sigla</Label>
        <Input id="sigla" name="sigla" defaultValue={subject?.sigla} required />
        {state.fieldErrors?.sigla && (
          <p className="text-sm text-destructive">{state.fieldErrors.sigla[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="cor">Cor</Label>
        <div className="flex items-center gap-2">
          <Input
            id="cor"
            name="cor"
            type="color"
            defaultValue={subject?.cor ?? "#3b82f6"}
            className="h-9 w-16 p-1"
          />
        </div>
        {state.fieldErrors?.cor && (
          <p className="text-sm text-destructive">{state.fieldErrors.cor[0]}</p>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Switch id="ativo" name="ativo" defaultChecked={subject?.ativo ?? true} />
        <Label htmlFor="ativo">Disciplina ativa</Label>
      </div>

      {state.error && <p className="text-sm text-destructive">{state.error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Salvando..." : "Salvar"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.push("/subjects")}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
