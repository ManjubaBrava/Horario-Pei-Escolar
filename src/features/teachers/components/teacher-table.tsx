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
import type { Teacher } from "@/generated/prisma/client";
import { deleteTeacherAction } from "../actions/teacher.actions";

export function TeacherTable({
  teachers,
  schoolId,
}: {
  teachers: Teacher[];
  schoolId: string;
}) {
  const [isPending, startTransition] = useTransition();

  function handleDelete(id: string, nome: string) {
    if (!confirm(`Excluir o professor "${nome}"? Esta ação não pode ser desfeita.`)) {
      return;
    }
    startTransition(() => deleteTeacherAction(id, schoolId));
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nome</TableHead>
          <TableHead>Matrícula</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Carga Máx.</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {teachers.length === 0 && (
          <TableRow>
            <TableCell colSpan={6} className="text-center text-muted-foreground">
              Nenhum professor cadastrado
            </TableCell>
          </TableRow>
        )}
        {teachers.map((teacher) => (
          <TableRow key={teacher.id}>
            <TableCell className="font-medium">{teacher.nome}</TableCell>
            <TableCell>{teacher.matricula}</TableCell>
            <TableCell>{teacher.email ?? "-"}</TableCell>
            <TableCell>{teacher.cargaHorariaMaxima}</TableCell>
            <TableCell>{teacher.ativo ? "Ativo" : "Inativo"}</TableCell>
            <TableCell className="text-right space-x-2">
              <Button
                variant="outline"
                size="sm"
                render={<Link href={`/teachers/${teacher.id}/edit`} />}
              >
                Editar
              </Button>
              <Button
                variant="destructive"
                size="sm"
                disabled={isPending}
                onClick={() => handleDelete(teacher.id, teacher.nome)}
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
