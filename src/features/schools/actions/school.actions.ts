"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/core/auth/session";
import { AppError } from "@/core/errors/app-error";
import { schoolService } from "../services/school.service";
import { schoolSchema } from "../schemas/school.schema";

export type SchoolFormState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

function parseFormData(formData: FormData) {
  return schoolSchema.safeParse({
    nome: formData.get("nome"),
    codigo: formData.get("codigo"),
    municipio: formData.get("municipio"),
    diretoriaEnsino: formData.get("diretoriaEnsino"),
    tipoPEI: formData.get("tipoPEI"),
    ativo: formData.get("ativo") === "on",
  });
}

export async function createSchoolAction(
  _prevState: SchoolFormState,
  formData: FormData,
): Promise<SchoolFormState> {
  const session = await requireRole(["ADMINISTRADOR"]);

  const parsed = parseFormData(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    await schoolService.create(parsed.data, session.user.id);
  } catch (error) {
    if (error instanceof AppError) return { error: error.message };
    throw error;
  }

  revalidatePath("/schools");
  return {};
}

export async function updateSchoolAction(
  id: string,
  _prevState: SchoolFormState,
  formData: FormData,
): Promise<SchoolFormState> {
  const session = await requireRole(["ADMINISTRADOR"]);

  const parsed = parseFormData(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    await schoolService.update(id, parsed.data, session.user.id);
  } catch (error) {
    if (error instanceof AppError) return { error: error.message };
    throw error;
  }

  revalidatePath("/schools");
  return {};
}

export async function deleteSchoolAction(id: string): Promise<void> {
  await requireRole(["ADMINISTRADOR"]);
  await schoolService.delete(id);
  revalidatePath("/schools");
}

export async function generateFormTokenAction(id: string): Promise<void> {
  await requireRole(["ADMINISTRADOR"]);
  await schoolService.generateFormToken(id);
  revalidatePath(`/schools/${id}/edit`);
}
