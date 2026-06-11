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
import type { Curriculum, CurriculumEntry } from "@/generated/prisma/client";
import { deleteCurriculumAction } from "../actions/curriculum.actions";

type CurriculumWithEntries = Curriculum & { entries: CurriculumEntry[] };

export function CurriculumTable({
  curricula,
  schoolId,
}: {
  curricula: CurriculumWithEntries[];
  schoolId: string;
}) {
  const [isPending, startTransition] = useTransition();

  function handleDelete(id: string, nome: string) {
    if (!confirm(`Excluir a matriz "${nome}"? Esta ação não pode ser desfeita.`)) {
      return;
    }
    startTransition(() => deleteCurriculumAction(id, schoolId));
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nome</TableHead>
          <TableHead>Série</TableHead>
          <TableHead>Total de Aulas/Semana</TableHead>
          <TableHead className="text-right">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {curricula.length === 0 && (
          <TableRow>
            <TableCell colSpan={4} className="text-center text-muted-foreground">
              Nenhuma matriz curricular cadastrada
            </TableCell>
          </TableRow>
        )}
        {curricula.map((curriculum) => (
          <TableRow key={curriculum.id}>
            <TableCell className="font-medium">{curriculum.nome}</TableCell>
            <TableCell>{curriculum.serie}</TableCell>
            <TableCell>
              {curriculum.entries.reduce((sum, e) => sum + e.aulasPorSemana, 0)}
            </TableCell>
            <TableCell className="text-right space-x-2">
              <Button
                variant="outline"
                size="sm"
                render={<Link href={`/curricula/${curriculum.id}/edit`} />}
              >
                Editar
              </Button>
              <Button
                variant="destructive"
                size="sm"
                disabled={isPending}
                onClick={() => handleDelete(curriculum.id, curriculum.nome)}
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
