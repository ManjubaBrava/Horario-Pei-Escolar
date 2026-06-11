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
import type { Room } from "@/generated/prisma/client";
import { TIPO_SALA_LABEL } from "../schemas/room.schema";
import { deleteRoomAction } from "../actions/room.actions";

export function RoomTable({ rooms, schoolId }: { rooms: Room[]; schoolId: string }) {
  const [isPending, startTransition] = useTransition();

  function handleDelete(id: string, nome: string) {
    if (!confirm(`Excluir a sala "${nome}"? Esta ação não pode ser desfeita.`)) {
      return;
    }
    startTransition(() => deleteRoomAction(id, schoolId));
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nome</TableHead>
          <TableHead>Tipo</TableHead>
          <TableHead>Capacidade</TableHead>
          <TableHead className="text-right">Ações</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rooms.length === 0 && (
          <TableRow>
            <TableCell colSpan={4} className="text-center text-muted-foreground">
              Nenhuma sala cadastrada
            </TableCell>
          </TableRow>
        )}
        {rooms.map((room) => (
          <TableRow key={room.id}>
            <TableCell className="font-medium">{room.nome}</TableCell>
            <TableCell>{TIPO_SALA_LABEL[room.tipo]}</TableCell>
            <TableCell>{room.capacidade}</TableCell>
            <TableCell className="text-right space-x-2">
              <Button
                variant="outline"
                size="sm"
                render={<Link href={`/rooms/${room.id}/edit`} />}
              >
                Editar
              </Button>
              <Button
                variant="destructive"
                size="sm"
                disabled={isPending}
                onClick={() => handleDelete(room.id, room.nome)}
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
