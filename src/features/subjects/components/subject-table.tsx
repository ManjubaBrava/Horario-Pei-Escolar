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
import type { Subject } from "@/generated/prisma/client";
import { deleteSubjectAction } from "../actions/subject.actions";

export function SubjectTable({
  subjects,
  schoolId,
}: {
  subjects: Subject[];
  schoolId: string;
}) {
  const [isPending, startTransition] = useTransition();

  function handleDelete(id: string, nome: string) {
    if (!confirm(`Excluir a disciplina "${nome}"? Esta ação não pode ser desfeita.`)) {
      return;
    }
    startTransition(() => deleteSubjectAction(id, schoolId));
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Cor</TableHead>
          <TableHead>Nome</TableHead>
          <TableHead>Sigla</TableHead>
          <TableHead>Horário preferido</TableHead>
          <TableHead>Série junta</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {subjects.length === 0 && (
          <TableRow>
            <TableCell colSpan={7} className="text-center text-muted-foreground">
              Nenhuma disciplina cadastrada
            </TableCell>
          </TableRow>
        )}
        {subjects.map((subject) => (
          <TableRow key={subject.id}>
            <TableCell>
              <span
                className="inline-block size-4 rounded-full border"
                style={{ backgroundColor: subject.cor }}
              />
            </TableCell>
            <TableCell className="font-medium">{subject.nome}</TableCell>
            <TableCell>{subject.sigla}</TableCell>
            <TableCell>
              {subject.preferencia === "MANHA"
                ? "Manhã"
                : subject.preferencia === "TARDE"
                  ? "Tarde"
                  : "—"}
            </TableCell>
            <TableCell>{subject.sincronizarSerie ? "Sim" : "—"}</TableCell>
            <TableCell>{subject.ativo ? "Ativa" : "Inativa"}</TableCell>
            <TableCell className="text-right space-x-2">
              <Button
                variant="outline"
                size="sm"
                render={<Link href={`/subjects/${subject.id}/edit`} />}
              >
                Editar
              </Button>
              <Button
                variant="destructive"
                size="sm"
                disabled={isPending}
                onClick={() => handleDelete(subject.id, subject.nome)}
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
