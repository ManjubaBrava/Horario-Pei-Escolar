"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { Teacher } from "@/generated/prisma/client";
import {
  createTeacherAction,
  updateTeacherAction,
  TeacherFormState,
} from "../actions/teacher.actions";

const initialState: TeacherFormState = {};

export function TeacherForm({
  schoolId,
  teacher,
}: {
  schoolId: string;
  teacher?: Teacher;
}) {
  const router = useRouter();
  const action = teacher
    ? updateTeacherAction.bind(null, teacher.id, schoolId)
    : createTeacherAction.bind(null, schoolId);
  const [state, formAction, isPending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-4 max-w-lg">
      <div className="space-y-2">
        <Label htmlFor="nome">Nome</Label>
        <Input id="nome" name="nome" defaultValue={teacher?.nome} required />
        {state.fieldErrors?.nome && (
          <p className="text-sm text-destructive">{state.fieldErrors.nome[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="matricula">Matrícula</Label>
        <Input
          id="matricula"
          name="matricula"
          defaultValue={teacher?.matricula}
          required
        />
        {state.fieldErrors?.matricula && (
          <p className="text-sm text-destructive">{state.fieldErrors.matricula[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" defaultValue={teacher?.email ?? ""} />
        {state.fieldErrors?.email && (
          <p className="text-sm text-destructive">{state.fieldErrors.email[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="telefone">Telefone</Label>
        <Input id="telefone" name="telefone" defaultValue={teacher?.telefone ?? ""} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="cargaHorariaMaxima">Carga Horária Máxima (aulas/semana)</Label>
        <Input
          id="cargaHorariaMaxima"
          name="cargaHorariaMaxima"
          type="number"
          min={1}
          max={60}
          defaultValue={teacher?.cargaHorariaMaxima ?? 40}
          required
        />
        {state.fieldErrors?.cargaHorariaMaxima && (
          <p className="text-sm text-destructive">
            {state.fieldErrors.cargaHorariaMaxima[0]}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Switch id="ativo" name="ativo" defaultChecked={teacher?.ativo ?? true} />
        <Label htmlFor="ativo">Professor ativo</Label>
      </div>

      {state.error && <p className="text-sm text-destructive">{state.error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Salvando..." : "Salvar"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.push("/teachers")}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
