"use server";

import { revalidatePath } from "next/cache";
import { requireRole, requireSchoolAccess } from "@/core/auth/session";
import { AppError } from "@/core/errors/app-error";
import { PODE_GERENCIAR_CADASTROS } from "@/core/auth/permissions";
import { DIAS_SEMANA, getPeriodos } from "@/core/scheduling/constants";
import type { TipoPEI, DiaSemana } from "@/generated/prisma/enums";
import { teacherService } from "../services/teacher.service";
import { teacherSchema } from "../schemas/teacher.schema";

export type TeacherFormState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

function parseFormData(formData: FormData) {
  return teacherSchema.safeParse({
    nome: formData.get("nome"),
    matricula: formData.get("matricula"),
    email: formData.get("email") ?? "",
    telefone: formData.get("telefone") ?? "",
    cargaHorariaMaxima: formData.get("cargaHorariaMaxima"),
    ativo: formData.get("ativo") === "on",
  });
}

export async function createTeacherAction(
  schoolId: string,
  _prevState: TeacherFormState,
  formData: FormData,
): Promise<TeacherFormState> {
  const session = await requireRole(PODE_GERENCIAR_CADASTROS);
  await requireSchoolAccess(schoolId);

  const parsed = parseFormData(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    await teacherService.create(
      { ...parsed.data, email: parsed.data.email || null, schoolId },
      session.user.id,
    );
  } catch (error) {
    if (error instanceof AppError) return { error: error.message };
    throw error;
  }

  revalidatePath("/teachers");
  return {};
}

export async function updateTeacherAction(
  id: string,
  schoolId: string,
  _prevState: TeacherFormState,
  formData: FormData,
): Promise<TeacherFormState> {
  const session = await requireRole(PODE_GERENCIAR_CADASTROS);
  await requireSchoolAccess(schoolId);

  const parsed = parseFormData(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    await teacherService.update(
      id,
      { ...parsed.data, email: parsed.data.email || null, schoolId },
      session.user.id,
    );
  } catch (error) {
    if (error instanceof AppError) return { error: error.message };
    throw error;
  }

  revalidatePath("/teachers");
  return {};
}

export async function deleteTeacherAction(id: string, schoolId: string): Promise<void> {
  await requireRole(PODE_GERENCIAR_CADASTROS);
  await requireSchoolAccess(schoolId);
  await teacherService.delete(id);
  revalidatePath("/teachers");
}

export async function updateAvailabilityAction(
  teacherId: string,
  schoolId: string,
  tipoPEI: TipoPEI,
  formData: FormData,
): Promise<void> {
  await requireRole(PODE_GERENCIAR_CADASTROS);
  await requireSchoolAccess(schoolId);

  const periodos = getPeriodos(tipoPEI);
  const availability = DIAS_SEMANA.flatMap((diaSemana: DiaSemana) =>
    periodos.map((periodo) => ({
      diaSemana,
      periodo,
      available: formData.get(`${diaSemana}-${periodo}`) === "on",
    })),
  );

  await teacherService.updateAvailability(teacherId, availability);
  revalidatePath(`/teachers/${teacherId}/edit`);
}

export async function updateSubjectsAction(
  teacherId: string,
  schoolId: string,
  formData: FormData,
): Promise<void> {
  await requireRole(PODE_GERENCIAR_CADASTROS);
  await requireSchoolAccess(schoolId);

  const subjectIds = formData.getAll("subjectIds").map((v) => String(v));

  await teacherService.updateSubjects(teacherId, subjectIds);
  revalidatePath(`/teachers/${teacherId}/edit`);
}
