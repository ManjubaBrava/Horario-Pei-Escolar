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
import type { Schedule } from "@/generated/prisma/client";
import { deleteScheduleAction, setActiveScheduleAction } from "../actions/schedule.actions";

export function ScheduleTable({
  schedules,
  schoolId,
}: {
  schedules: Schedule[];
  schoolId: string;
}) {
  const [isPending, startTransition] = useTransition();

  function handleDelete(id: string, nome: string) {
    if (!confirm(`Excluir o horário "${nome}"? Esta ação não pode ser desfeita.`)) {
      return;
    }
    startTransition(() => deleteScheduleAction(id, schoolId));
  }

  function handleActivate(id: string) {
    startTransition(() => setActiveScheduleAction(id, schoolId));
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nome</TableHead>
          <TableHead>Pontuação</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Criado em</TableHead>
          <TableHead className="text-right">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {schedules.length === 0 && (
          <TableRow>
            <TableCell colSpan={5} className="text-center text-muted-foreground">
              Nenhum horário gerado ainda
            </TableCell>
          </TableRow>
        )}
        {schedules.map((schedule) => (
          <TableRow key={schedule.id}>
            <TableCell className="font-medium">{schedule.nome}</TableCell>
            <TableCell>{schedule.score}/100</TableCell>
            <TableCell>{schedule.ativo ? "Ativo" : "—"}</TableCell>
            <TableCell>{new Date(schedule.createdAt).toLocaleString("pt-BR")}</TableCell>
            <TableCell className="text-right space-x-2">
              <Button
                variant="outline"
                size="sm"
                render={<Link href={`/schedules/${schedule.id}`} />}
              >
                Ver
              </Button>
              {!schedule.ativo && (
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={isPending}
                  onClick={() => handleActivate(schedule.id)}
                >
                  Ativar
                </Button>
              )}
              <Button
                variant="destructive"
                size="sm"
                disabled={isPending}
                onClick={() => handleDelete(schedule.id, schedule.nome)}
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
