"use server";

import { revalidatePath } from "next/cache";
import { requireRole, requireSchoolAccess } from "@/core/auth/session";
import { AppError } from "@/core/errors/app-error";
import { PODE_GERENCIAR_CADASTROS } from "@/core/auth/permissions";
import { subjectService } from "../services/subject.service";
import { subjectSchema } from "../schemas/subject.schema";

export type SubjectFormState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

function parseFormData(formData: FormData) {
  return subjectSchema.safeParse({
    nome: formData.get("nome"),
    sigla: formData.get("sigla"),
    cor: formData.get("cor"),
    preferencia: formData.get("preferencia") ?? undefined,
    sincronizarSerie: formData.get("sincronizarSerie") === "on",
    ativo: formData.get("ativo") === "on",
  });
}

export async function createSubjectAction(
  schoolId: string,
  _prevState: SubjectFormState,
  formData: FormData,
): Promise<SubjectFormState> {
  const session = await requireRole(PODE_GERENCIAR_CADASTROS);
  await requireSchoolAccess(schoolId);

  const parsed = parseFormData(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    await subjectService.create({ ...parsed.data, schoolId }, session.user.id);
  } catch (error) {
    if (error instanceof AppError) return { error: error.message };
    throw error;
  }

  revalidatePath("/subjects");
  return {};
}

export async function updateSubjectAction(
  id: string,
  schoolId: string,
  _prevState: SubjectFormState,
  formData: FormData,
): Promise<SubjectFormState> {
  const session = await requireRole(PODE_GERENCIAR_CADASTROS);
  await requireSchoolAccess(schoolId);

  const parsed = parseFormData(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    await subjectService.update(id, { ...parsed.data, schoolId }, session.user.id);
  } catch (error) {
    if (error instanceof AppError) return { error: error.message };
    throw error;
  }

  revalidatePath("/subjects");
  return {};
}

export async function deleteSubjectAction(id: string, schoolId: string): Promise<void> {
  const session = await requireRole(PODE_GERENCIAR_CADASTROS);
  await requireSchoolAccess(schoolId);
  await subjectService.delete(id, session.user.id);
  revalidatePath("/subjects");
}
