"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { School } from "@/generated/prisma/client";
import {
  createSchoolAction,
  updateSchoolAction,
  SchoolFormState,
} from "../actions/school.actions";

const initialState: SchoolFormState = {};

export function SchoolForm({ school }: { school?: School }) {
  const router = useRouter();
  const action = school
    ? updateSchoolAction.bind(null, school.id)
    : createSchoolAction;
  const [state, formAction, isPending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-4 max-w-lg">
      <div className="space-y-2">
        <Label htmlFor="nome">Nome</Label>
        <Input id="nome" name="nome" defaultValue={school?.nome} required />
        {state.fieldErrors?.nome && (
          <p className="text-sm text-destructive">{state.fieldErrors.nome[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="codigo">Código</Label>
        <Input id="codigo" name="codigo" defaultValue={school?.codigo} required />
        {state.fieldErrors?.codigo && (
          <p className="text-sm text-destructive">{state.fieldErrors.codigo[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="municipio">Município</Label>
        <Input
          id="municipio"
          name="municipio"
          defaultValue={school?.municipio}
          required
        />
        {state.fieldErrors?.municipio && (
          <p className="text-sm text-destructive">{state.fieldErrors.municipio[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="diretoriaEnsino">Diretoria de Ensino</Label>
        <Input
          id="diretoriaEnsino"
          name="diretoriaEnsino"
          defaultValue={school?.diretoriaEnsino}
          required
        />
        {state.fieldErrors?.diretoriaEnsino && (
          <p className="text-sm text-destructive">
            {state.fieldErrors.diretoriaEnsino[0]}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="tipoPEI">Tipo PEI</Label>
        <Select name="tipoPEI" defaultValue={school?.tipoPEI ?? "PEI_7H"}>
          <SelectTrigger id="tipoPEI" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="PEI_7H">PEI 7 Horas</SelectItem>
            <SelectItem value="PEI_9H">PEI 9 Horas</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <Switch id="ativo" name="ativo" defaultChecked={school?.ativo ?? true} />
        <Label htmlFor="ativo">Escola ativa</Label>
      </div>

      {state.error && <p className="text-sm text-destructive">{state.error}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Salvando..." : "Salvar"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.push("/schools")}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
