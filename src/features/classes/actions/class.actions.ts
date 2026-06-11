"use server";

import { revalidatePath } from "next/cache";
import { requireRole, requireSchoolAccess } from "@/core/auth/session";
import { AppError } from "@/core/errors/app-error";
import { PODE_GERENCIAR_CADASTROS } from "@/core/auth/permissions";
import { classService } from "../services/class.service";
import { classSchema } from "../schemas/class.schema";

export type ClassFormState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

function parseFormData(formData: FormData) {
  return classSchema.safeParse({
    nome: formData.get("nome"),
    serie: formData.get("serie"),
    etapa: formData.get("etapa"),
    turno: formData.get("turno"),
    quantidadeAlunos: formData.get("quantidadeAlunos"),
    curriculumId:
      formData.get("curriculumId") === "none"
        ? undefined
        : formData.get("curriculumId") || undefined,
    observacoes: formData.get("observacoes") || undefined,
  });
}

export async function createClassAction(
  schoolId: string,
  _prevState: ClassFormState,
  formData: FormData,
): Promise<ClassFormState> {
  const session = await requireRole(PODE_GERENCIAR_CADASTROS);
  await requireSchoolAccess(schoolId);

  const parsed = parseFormData(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    await classService.create(
      {
        ...parsed.data,
        curriculumId: parsed.data.curriculumId ?? null,
        observacoes: parsed.data.observacoes ?? null,
        schoolId,
      },
      session.user.id,
    );
  } catch (error) {
    if (error instanceof AppError) return { error: error.message };
    throw error;
  }

  revalidatePath("/classes");
  return {};
}

export async function updateClassAction(
  id: string,
  schoolId: string,
  _prevState: ClassFormState,
  formData: FormData,
): Promise<ClassFormState> {
  const session = await requireRole(PODE_GERENCIAR_CADASTROS);
  await requireSchoolAccess(schoolId);

  const parsed = parseFormData(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    await classService.update(
      id,
      {
        ...parsed.data,
        curriculumId: parsed.data.curriculumId ?? null,
        observacoes: parsed.data.observacoes ?? null,
        schoolId,
      },
      session.user.id,
    );
  } catch (error) {
    if (error instanceof AppError) return { error: error.message };
    throw error;
  }

  revalidatePath("/classes");
  return {};
}

export async function deleteClassAction(id: string, schoolId: string): Promise<void> {
  const session = await requireRole(PODE_GERENCIAR_CADASTROS);
  await requireSchoolAccess(schoolId);
  await classService.delete(id, session.user.id);
  revalidatePath("/classes");
}
