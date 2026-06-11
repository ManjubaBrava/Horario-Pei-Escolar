"use server";

import { schoolService } from "@/features/schools/services/school.service";
import { intakeSchema } from "../schemas/intake.schema";
import { intakeService } from "../services/intake.service";

export type IntakeFormState = {
  error?: string;
  success?: boolean;
};

export async function submitIntakeAction(
  token: string,
  _prevState: IntakeFormState,
  formData: FormData,
): Promise<IntakeFormState> {
  const school = await schoolService.getByFormToken(token);

  const raw = formData.get("payload");
  if (typeof raw !== "string") {
    return { error: "Dados do formulário inválidos." };
  }

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return { error: "Dados do formulário inválidos." };
  }

  const parsed = intakeSchema.safeParse(json);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return { error: firstIssue?.message ?? "Verifique os dados preenchidos." };
  }

  await intakeService.apply(school.id, school.tipoPEI, parsed.data);

  return { success: true };
}
