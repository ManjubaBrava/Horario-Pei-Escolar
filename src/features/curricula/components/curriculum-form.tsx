"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Curriculum, CurriculumEntry, Subject } from "@/generated/prisma/client";
import {
  createCurriculumAction,
  updateCurriculumAction,
  CurriculumFormState,
} from "../actions/curriculum.actions";

const initialState: CurriculumFormState = {};

type CurriculumWithEntries = Curriculum & { entries: CurriculumEntry[] };

export function CurriculumForm({
  schoolId,
  subjects,
  curriculum,
}: {
  schoolId: string;
  subjects: Subject[];
  curriculum?: CurriculumWithEntries;
}) {
  const router = useRouter();
  const action = curriculum
    ? updateCurriculumAction.bind(null, curriculum.id, schoolId)
    : createCurriculumAction.bind(null, schoolId);
  const [state, formAction, isPending] = useActionState(action, initialState);

  const aulasFor = (subjectId: string) =>
    curriculum?.entries.find((e) => e.subjectId === subjectId)?.aulasPorSemana ?? 0;

  const dobraFor = (subjectId: string) =>
    (curriculum?.entries.find((e) => e.subjectId === subjectId)?.aulasSeguidas ?? 1) > 1;

  const totalAulas = subjects.reduce((sum, s) => sum + aulasFor(s.id), 0);

  return (
    <form action={formAction} className="space-y-6 max-w-2xl">
      <div className="space-y-2 max-w-lg">
        <Label htmlFor="nome">Nome da Matriz</Label>
        <Input
          id="nome"
          name="nome"
          placeholder="ex: Matriz 6º Ano"
          defaultValue={curriculum?.nome}
          required
        />
        {state.fieldErrors?.nome && (
          <p className="text-sm text-destructive">{state.fieldErrors.nome[0]}</p>
        )}
      </div>

      <div className="space-y-2 max-w-lg">
        <Label htmlFor="serie">Série</Label>
        <Input
          id="serie"
          name="serie"
          placeholder="ex: 6º Ano"
          defaultValue={curriculum?.serie}
          required
        />
        {state.fieldErrors?.serie && (
          <p className="text-sm text-destructive">{state.fieldErrors.serie[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Aulas por semana, por disciplina</Label>
        {subjects.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nenhuma disciplina cadastrada nesta escola.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Disciplina</TableHead>
                <TableHead className="w-32">Aulas/semana</TableHead>
                <TableHead className="w-32" title="Aulas em pares seguidos (2 aulas)">
                  Dobradinha
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subjects.map((subject) => (
                <TableRow key={subject.id}>
                  <TableCell className="font-medium">
                    {subject.nome} ({subject.sigla})
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      min={0}
                      max={20}
                      name={`aulas-${subject.id}`}
                      defaultValue={aulasFor(subject.id)}
                      className="w-24"
                    />
                  </TableCell>
                  <TableCell>
                    <input
                      type="checkbox"
                      name={`dobra-${subject.id}`}
                      defaultChecked={dobraFor(subject.id)}
                      aria-label={`Dobradinha em ${subject.nome}`}
                      className="h-4 w-4 accent-primary"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <p className="text-sm text-muted-foreground">
        Total de aulas semanais: {totalAulas}
      </p>

      {state.error && <p className="text-sm text-destructive">{state.error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Salvando..." : "Salvar"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.push("/curricula")}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
