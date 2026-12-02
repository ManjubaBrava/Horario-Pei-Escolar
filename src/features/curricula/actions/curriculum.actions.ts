"use server";

import { revalidatePath } from "next/cache";
import { requireRole, requireSchoolAccess } from "@/core/auth/session";
import { AppError } from "@/core/errors/app-error";
import { PODE_GERENCIAR_CADASTROS } from "@/core/auth/permissions";
import { subjectService } from "@/features/subjects/services/subject.service";
import { curriculumService } from "../services/curriculum.service";
import { curriculumSchema } from "../schemas/curriculum.schema";

export type CurriculumFormState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

const ENTRY_PREFIX = "aulas-";
const DOBRA_PREFIX = "dobra-";

async function parseFormData(formData: FormData, schoolId: string) {
  const subjects = await subjectService.listBySchool(schoolId);

  const entries = subjects
    .map((subject) => ({
      subjectId: subject.id,
      aulasPorSemana: Number(formData.get(`${ENTRY_PREFIX}${subject.id}`) ?? 0),
      aulasSeguidas: formData.get(`${DOBRA_PREFIX}${subject.id}`) === "on" ? 2 : 1,
    }))
    .filter((entry) => entry.aulasPorSemana > 0);

  return curriculumSchema.safeParse({
    nome: formData.get("nome"),
    serie: formData.get("serie"),
    entries,
  });
}

export async function createCurriculumAction(
  schoolId: string,
  _prevState: CurriculumFormState,
  formData: FormData,
): Promise<CurriculumFormState> {
  const session = await requireRole(PODE_GERENCIAR_CADASTROS);
  await requireSchoolAccess(schoolId);

  const parsed = await parseFormData(formData, schoolId);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    await curriculumService.create({ ...parsed.data, schoolId }, session.user.id);
  } catch (error) {
    if (error instanceof AppError) return { error: error.message };
    throw error;
  }

  revalidatePath("/curricula");
  return {};
}

export async function updateCurriculumAction(
  id: string,
  schoolId: string,
  _prevState: CurriculumFormState,
  formData: FormData,
): Promise<CurriculumFormState> {
  const session = await requireRole(PODE_GERENCIAR_CADASTROS);
  await requireSchoolAccess(schoolId);

  const parsed = await parseFormData(formData, schoolId);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    await curriculumService.update(id, { ...parsed.data, schoolId }, session.user.id);
  } catch (error) {
    if (error instanceof AppError) return { error: error.message };
    throw error;
  }

  revalidatePath("/curricula");
  return {};
}

export async function deleteCurriculumAction(id: string, schoolId: string): Promise<void> {
  const session = await requireRole(PODE_GERENCIAR_CADASTROS);
  await requireSchoolAccess(schoolId);
  await curriculumService.delete(id, session.user.id);
  revalidatePath("/curricula");
}
