import { prisma } from "@/infrastructure/database/prisma";
import {
  teacherRepository,
  TeacherInput,
  AvailabilityInput,
} from "@/infrastructure/repositories/teacher.repository";
import { AppError, NotFoundError } from "@/core/errors/app-error";

async function registrarAuditoria(params: {
  userId: string;
  schoolId: string;
  acao: string;
  entidadeId: string;
  valorAnterior?: unknown;
  valorNovo?: unknown;
}) {
  await prisma.auditLog.create({
    data: {
      userId: params.userId,
      schoolId: params.schoolId,
      acao: params.acao,
      entidade: "Teacher",
      entidadeId: params.entidadeId,
      valorAnterior: params.valorAnterior as object | undefined,
      valorNovo: params.valorNovo as object | undefined,
    },
  });
}

export const teacherService = {
  listBySchool: (schoolId: string) => teacherRepository.findAllBySchool(schoolId),

  getById: async (id: string) => {
    const teacher = await teacherRepository.findById(id);
    if (!teacher) throw new NotFoundError("Professor não encontrado");
    return teacher;
  },

  create: async (data: TeacherInput, userId: string) => {
    const existing = await teacherRepository.findByMatricula(
      data.schoolId,
      data.matricula,
    );
    if (existing) throw new AppError("Já existe um professor com esta matrícula");

    const teacher = await teacherRepository.create(data);
    await registrarAuditoria({
      userId,
      schoolId: data.schoolId,
      acao: "CREATE",
      entidadeId: teacher.id,
      valorNovo: teacher,
    });
    return teacher;
  },

  update: async (id: string, data: TeacherInput, userId: string) => {
    const existing = await teacherRepository.findById(id);
    if (!existing) throw new NotFoundError("Professor não encontrado");

    if (data.matricula !== existing.matricula) {
      const matriculaEmUso = await teacherRepository.findByMatricula(
        data.schoolId,
        data.matricula,
      );
      if (matriculaEmUso) {
        throw new AppError("Já existe um professor com esta matrícula");
      }
    }

    const updated = await teacherRepository.update(id, data);
    await registrarAuditoria({
      userId,
      schoolId: data.schoolId,
      acao: "UPDATE",
      entidadeId: id,
      valorAnterior: existing,
      valorNovo: updated,
    });
    return updated;
  },

  delete: async (id: string) => {
    const existing = await teacherRepository.findById(id);
    if (!existing) throw new NotFoundError("Professor não encontrado");
    await teacherRepository.delete(id);
  },

  updateAvailability: async (teacherId: string, availability: AvailabilityInput[]) => {
    const teacher = await teacherRepository.findById(teacherId);
    if (!teacher) throw new NotFoundError("Professor não encontrado");
    await teacherRepository.replaceAvailability(teacherId, availability);
  },

  updateSubjects: async (teacherId: string, subjectIds: string[]) => {
    const teacher = await teacherRepository.findById(teacherId);
    if (!teacher) throw new NotFoundError("Professor não encontrado");
    await teacherRepository.replaceSubjects(teacherId, subjectIds);
  },
};
