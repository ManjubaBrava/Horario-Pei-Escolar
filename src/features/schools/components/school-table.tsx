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
import type { School } from "@/generated/prisma/client";
import { deleteSchoolAction } from "../actions/school.actions";

const TIPO_PEI_LABEL: Record<string, string> = {
  PEI_7H: "PEI 7h",
  PEI_9H: "PEI 9h",
};

export function SchoolTable({ schools }: { schools: School[] }) {
  const [isPending, startTransition] = useTransition();

  function handleDelete(id: string, nome: string) {
    if (!confirm(`Excluir a escola "${nome}"? Esta ação não pode ser desfeita.`)) {
      return;
    }
    startTransition(() => deleteSchoolAction(id));
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nome</TableHead>
          <TableHead>Código</TableHead>
          <TableHead>Município</TableHead>
          <TableHead>Diretoria</TableHead>
          <TableHead>Tipo PEI</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {schools.length === 0 && (
          <TableRow>
            <TableCell colSpan={7} className="text-center text-muted-foreground">
              Nenhuma escola cadastrada
            </TableCell>
          </TableRow>
        )}
        {schools.map((school) => (
          <TableRow key={school.id}>
            <TableCell className="font-medium">{school.nome}</TableCell>
            <TableCell>{school.codigo}</TableCell>
            <TableCell>{school.municipio}</TableCell>
            <TableCell>{school.diretoriaEnsino}</TableCell>
            <TableCell>{TIPO_PEI_LABEL[school.tipoPEI]}</TableCell>
            <TableCell>{school.ativo ? "Ativa" : "Inativa"}</TableCell>
            <TableCell className="text-right space-x-2">
              <Button
                variant="outline"
                size="sm"
                render={<Link href={`/schools/${school.id}/edit`} />}
              >
                Editar
              </Button>
              <Button
                variant="destructive"
                size="sm"
                disabled={isPending}
                onClick={() => handleDelete(school.id, school.nome)}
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
