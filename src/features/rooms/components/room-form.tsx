"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Room } from "@/generated/prisma/client";
import { TIPOS_SALA, TIPO_SALA_LABEL } from "../schemas/room.schema";
import { createRoomAction, updateRoomAction, RoomFormState } from "../actions/room.actions";

const initialState: RoomFormState = {};

export function RoomForm({ schoolId, room }: { schoolId: string; room?: Room }) {
  const router = useRouter();
  const action = room
    ? updateRoomAction.bind(null, room.id, schoolId)
    : createRoomAction.bind(null, schoolId);
  const [state, formAction, isPending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-4 max-w-lg">
      <div className="space-y-2">
        <Label htmlFor="nome">Nome</Label>
        <Input id="nome" name="nome" defaultValue={room?.nome} required />
        {state.fieldErrors?.nome && (
          <p className="text-sm text-destructive">{state.fieldErrors.nome[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="tipo">Tipo</Label>
        <Select name="tipo" defaultValue={room?.tipo ?? "REGULAR"}>
          <SelectTrigger id="tipo" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TIPOS_SALA.map((tipo) => (
              <SelectItem key={tipo} value={tipo}>
                {TIPO_SALA_LABEL[tipo]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="capacidade">Capacidade</Label>
        <Input
          id="capacidade"
          name="capacidade"
          type="number"
          min={1}
          max={500}
          defaultValue={room?.capacidade ?? 30}
          required
        />
        {state.fieldErrors?.capacidade && (
          <p className="text-sm text-destructive">{state.fieldErrors.capacidade[0]}</p>
        )}
      </div>

      {state.error && <p className="text-sm text-destructive">{state.error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Salvando..." : "Salvar"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.push("/rooms")}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
