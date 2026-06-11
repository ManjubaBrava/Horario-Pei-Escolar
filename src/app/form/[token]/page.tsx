import { notFound } from "next/navigation";
import { schoolService } from "@/features/schools/services/school.service";
import { IntakeForm } from "@/features/intake/components/intake-form";
import { NotFoundError } from "@/core/errors/app-error";

export default async function PublicFormPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  let school;
  try {
    school = await schoolService.getByFormToken(token);
  } catch (error) {
    if (error instanceof NotFoundError) notFound();
    throw error;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-8">
      <div className="space-y-1">
        <h1 className="font-serif text-2xl font-semibold tracking-tight">
          Formulário de Cadastro - {school.nome}
        </h1>
        <p className="text-sm text-muted-foreground">
          Preencha as informações de turmas, disciplinas, matriz curricular e
          professores. Esses dados serão usados para gerar o horário da escola.
        </p>
      </div>
      <IntakeForm token={token} tipoPEI={school.tipoPEI} />
    </div>
  );
}
