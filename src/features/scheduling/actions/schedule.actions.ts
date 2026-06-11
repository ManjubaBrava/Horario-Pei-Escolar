"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireRole, requireSchoolAccess } from "@/core/auth/session";
import { AppError } from "@/core/errors/app-error";
import { PODE_GERENCIAR_HORARIOS } from "@/core/auth/permissions";
import type { DiaSemana } from "@/generated/prisma/enums";
import { scheduleSchema } from "../schemas/schedule.schema";
import { scheduleService } from "../services/schedule.service";

export type ScheduleFormState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

export async function generateScheduleAction(
  schoolId: string,
  _prevState: ScheduleFormState,
  formData: FormData,
): Promise<ScheduleFormState> {
  const session = await requireRole(PODE_GERENCIAR_HORARIOS);
  await requireSchoolAccess(schoolId);

  const parsed = scheduleSchema.safeParse({ nome: formData.get("nome") });
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  let scheduleId: string;
  try {
    const schedule = await scheduleService.generate(schoolId, parsed.data.nome, session.user.id);
    scheduleId = schedule.id;
  } catch (error) {
    if (error instanceof AppError) return { error: error.message };
    throw error;
  }

  revalidatePath("/schedules");
  redirect(`/schedules/${scheduleId}`);
}

export async function deleteScheduleAction(id: string, schoolId: string): Promise<void> {
  const session = await requireRole(PODE_GERENCIAR_HORARIOS);
  await requireSchoolAccess(schoolId);
  await scheduleService.delete(id, session.user.id);
  revalidatePath("/schedules");
}

export async function moveLessonAction(
  scheduleId: string,
  schoolId: string,
  lessonId: string,
  classId: string,
  diaSemana: DiaSemana,
  periodo: number,
): Promise<{ error?: string }> {
  await requireRole(PODE_GERENCIAR_HORARIOS);
  await requireSchoolAccess(schoolId);

  try {
    await scheduleService.moveLesson(scheduleId, lessonId, classId, diaSemana, periodo);
  } catch (error) {
    if (error instanceof AppError) return { error: error.message };
    throw error;
  }

  revalidatePath(`/schedules/${scheduleId}`);
  return {};
}

export async function setActiveScheduleAction(id: string, schoolId: string): Promise<void> {
  const session = await requireRole(PODE_GERENCIAR_HORARIOS);
  await requireSchoolAccess(schoolId);
  await scheduleService.setActive(id, schoolId, session.user.id);
  revalidatePath("/schedules");
  revalidatePath(`/schedules/${id}`);
}
