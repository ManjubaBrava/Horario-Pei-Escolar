"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Class, Curriculum } from "@/generated/prisma/client";
import { TURNOS, TURNO_LABEL } from "../schemas/class.schema";
import {
  createClassAction,
  updateClassAction,
  ClassFormState,
} from "../actions/class.actions";

const initialState: ClassFormState = {};

export function ClassForm({
  schoolId,
  klass,
  curricula,
}: {
  schoolId: string;
  klass?: Class;
  curricula: Curriculum[];
}) {
  const router = useRouter();
  const action = klass
    ? updateClassAction.bind(null, klass.id, schoolId)
    : createClassAction.bind(null, schoolId);
  const [state, formAction, isPending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-4 max-w-lg">
      <div className="space-y-2">
        <Label htmlFor="nome">Nome da Turma</Label>
        <Input id="nome" name="nome" placeholder="ex: 6A" defaultValue={klass?.nome} required />
        {state.fieldErrors?.nome && (
          <p className="text-sm text-destructive">{state.fieldErrors.nome[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="serie">Série</Label>
        <Input id="serie" name="serie" placeholder="ex: 6º Ano" defaultValue={klass?.serie} required />
        {state.fieldErrors?.serie && (
          <p className="text-sm text-destructive">{state.fieldErrors.serie[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="etapa">Etapa</Label>
        <Input
          id="etapa"
          name="etapa"
          placeholder="ex: Ensino Fundamental II"
          defaultValue={klass?.etapa}
          required
        />
        {state.fieldErrors?.etapa && (
          <p className="text-sm text-destructive">{state.fieldErrors.etapa[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="turno">Turno</Label>
        <Select name="turno" defaultValue={klass?.turno ?? "MANHA"}>
          <SelectTrigger id="turno" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TURNOS.map((turno) => (
              <SelectItem key={turno} value={turno}>
                {TURNO_LABEL[turno]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="quantidadeAlunos">Quantidade de Alunos</Label>
        <Input
          id="quantidadeAlunos"
          name="quantidadeAlunos"
          type="number"
          min={1}
          max={100}
          defaultValue={klass?.quantidadeAlunos ?? 30}
          required
        />
        {state.fieldErrors?.quantidadeAlunos && (
          <p className="text-sm text-destructive">
            {state.fieldErrors.quantidadeAlunos[0]}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="curriculumId">Matriz Curricular</Label>
        <Select name="curriculumId" defaultValue={klass?.curriculumId ?? "none"}>
          <SelectTrigger id="curriculumId" className="w-full">
            <SelectValue placeholder="Nenhuma" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">Nenhuma</SelectItem>
            {curricula.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.nome} ({c.serie})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="observacoes">Observações / Restrições para o Horário</Label>
        <Textarea
          id="observacoes"
          name="observacoes"
          placeholder="Ex: Educação Física sempre no 1º horário. Não agendar Matemática às sextas-feiras. Professor X não pode dar aula na 1ª e 2ª aula."
          defaultValue={klass?.observacoes ?? ""}
          rows={4}
        />
        <p className="text-xs text-muted-foreground">
          Use este campo para anotar regras que o gerador automático ainda não aplica
          sozinho (ex: aulas em horário fixo, dobradinhas, restrições específicas).
          O texto fica visível para quem gerar e revisar o horário desta turma.
        </p>
        {state.fieldErrors?.observacoes && (
          <p className="text-sm text-destructive">{state.fieldErrors.observacoes[0]}</p>
        )}
      </div>

      {state.error && <p className="text-sm text-destructive">{state.error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Salvando..." : "Salvar"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.push("/classes")}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
