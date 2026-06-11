"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { generateFormTokenAction } from "../actions/school.actions";

export function FormLinkCard({
  schoolId,
  formToken,
}: {
  schoolId: string;
  formToken: string | null;
}) {
  const [isPending, startTransition] = useTransition();
  const [copied, setCopied] = useState(false);

  const link = formToken
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/form/${formToken}`
    : "";

  function handleGenerate() {
    startTransition(async () => {
      await generateFormTokenAction(schoolId);
    });
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="max-w-lg space-y-2 rounded-lg border p-4">
      <Label>Link do formulário para a escola</Label>
      <p className="text-sm text-muted-foreground">
        Envie este link para o responsável da escola preencher turmas, professores,
        disciplinas e disponibilidade. As respostas entram automaticamente no sistema.
      </p>

      {formToken && (
        <div className="flex gap-2">
          <Input value={link} readOnly />
          <Button type="button" variant="outline" onClick={handleCopy}>
            {copied ? "Copiado!" : "Copiar"}
          </Button>
        </div>
      )}

      <Button type="button" variant="outline" disabled={isPending} onClick={handleGenerate}>
        {isPending
          ? "Gerando..."
          : formToken
            ? "Gerar novo link"
            : "Gerar link do formulário"}
      </Button>
    </div>
  );
}
