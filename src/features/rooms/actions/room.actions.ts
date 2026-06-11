"use server";

import { revalidatePath } from "next/cache";
import { requireRole, requireSchoolAccess } from "@/core/auth/session";
import { AppError } from "@/core/errors/app-error";
import { PODE_GERENCIAR_CADASTROS } from "@/core/auth/permissions";
import { roomService } from "../services/room.service";
import { roomSchema } from "../schemas/room.schema";

export type RoomFormState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

function parseFormData(formData: FormData) {
  return roomSchema.safeParse({
    nome: formData.get("nome"),
    tipo: formData.get("tipo"),
    capacidade: formData.get("capacidade"),
  });
}

export async function createRoomAction(
  schoolId: string,
  _prevState: RoomFormState,
  formData: FormData,
): Promise<RoomFormState> {
  const session = await requireRole(PODE_GERENCIAR_CADASTROS);
  await requireSchoolAccess(schoolId);

  const parsed = parseFormData(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    await roomService.create({ ...parsed.data, schoolId }, session.user.id);
  } catch (error) {
    if (error instanceof AppError) return { error: error.message };
    throw error;
  }

  revalidatePath("/rooms");
  return {};
}

export async function updateRoomAction(
  id: string,
  schoolId: string,
  _prevState: RoomFormState,
  formData: FormData,
): Promise<RoomFormState> {
  const session = await requireRole(PODE_GERENCIAR_CADASTROS);
  await requireSchoolAccess(schoolId);

  const parsed = parseFormData(formData);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  try {
    await roomService.update(id, { ...parsed.data, schoolId }, session.user.id);
  } catch (error) {
    if (error instanceof AppError) return { error: error.message };
    throw error;
  }

  revalidatePath("/rooms");
  return {};
}

export async function deleteRoomAction(id: string, schoolId: string): Promise<void> {
  const session = await requireRole(PODE_GERENCIAR_CADASTROS);
  await requireSchoolAccess(schoolId);
  await roomService.delete(id, session.user.id);
  revalidatePath("/rooms");
}
