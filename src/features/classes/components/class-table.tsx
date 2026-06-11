"use client";

import Link from "next/link";
import { useTransition } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import type { Class, Curriculum } from "@/generated/prisma/client";
import { TURNO_LABEL } from "../schemas/class.schema";
import { deleteClassAction } from "../actions/class.actions";

type ClassWithCurriculum = Class & { curriculum: Curriculum | null };

export function ClassTable({
  classes,
  schoolId,
}: {
  classes: ClassWithCurriculum[];
  schoolId: string;
}) {
  const [isPending, startTransition] = useTransition();

  function handleDelete(id: string, nome: string) {
    if (!confirm(`Excluir a turma "${nome}"? Esta ação não pode ser desfeita.`)) {
      return;
    }
    startTransition(() => deleteClassAction(id, schoolId));
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Turma</TableHead>
          <TableHead>Série</TableHead>
          <TableHead>Etapa</TableHead>
          <TableHead>Turno</TableHead>
          <TableHead>Alunos</TableHead>
          <TableHead>Matriz</TableHead>
          <TableHead className="text-right">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {classes.length === 0 && (
          <TableRow>
            <TableCell colSpan={7} className="text-center text-muted-foreground">
              Nenhuma turma cadastrada
            </TableCell>
          </TableRow>
        )}
        {classes.map((klass) => (
          <TableRow key={klass.id}>
            <TableCell className="font-medium">{klass.nome}</TableCell>
            <TableCell>{klass.serie}</TableCell>
            <TableCell>{klass.etapa}</TableCell>
            <TableCell>{TURNO_LABEL[klass.turno]}</TableCell>
            <TableCell>{klass.quantidadeAlunos}</TableCell>
            <TableCell>{klass.curriculum?.nome ?? "-"}</TableCell>
            <TableCell className="text-right space-x-2">
              <Button
                variant="outline"
                size="sm"
                render={<Link href={`/classes/${klass.id}/edit`} />}
              >
                Editar
              </Button>
              <Button
                variant="destructive"
                size="sm"
                disabled={isPending}
                onClick={() => handleDelete(klass.id, klass.nome)}
              >
                Excluir
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
