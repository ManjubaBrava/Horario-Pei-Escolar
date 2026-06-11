import {
  subjectRepository,
  SubjectInput,
} from "@/infrastructure/repositories/subject.repository";
import { AppError, NotFoundError } from "@/core/errors/app-error";
import { registrarAuditoria } from "@/core/audit/audit";

export const subjectService = {
  listBySchool: (schoolId: string) => subjectRepository.findAllBySchool(schoolId),

  getById: async (id: string) => {
    const subject = await subjectRepository.findById(id);
    if (!subject) throw new NotFoundError("Disciplina não encontrada");
    return subject;
  },

  create: async (data: SubjectInput, userId: string) => {
    const existing = await subjectRepository.findBySigla(data.schoolId, data.sigla);
    if (existing) throw new AppError("Já existe uma disciplina com esta sigla");

    const subject = await subjectRepository.create(data);
    await registrarAuditoria({
      userId,
      schoolId: data.schoolId,
      acao: "CREATE",
      entidade: "Subject",
      entidadeId: subject.id,
      valorNovo: subject,
    });
    return subject;
  },

  update: async (id: string, data: SubjectInput, userId: string) => {
    const existing = await subjectRepository.findById(id);
    if (!existing) throw new NotFoundError("Disciplina não encontrada");

    if (data.sigla !== existing.sigla) {
      const siglaEmUso = await subjectRepository.findBySigla(data.schoolId, data.sigla);
      if (siglaEmUso) throw new AppError("Já existe uma disciplina com esta sigla");
    }

    const updated = await subjectRepository.update(id, data);
    await registrarAuditoria({
      userId,
      schoolId: data.schoolId,
      acao: "UPDATE",
      entidade: "Subject",
      entidadeId: id,
      valorAnterior: existing,
      valorNovo: updated,
    });
    return updated;
  },

  delete: async (id: string, userId: string) => {
    const existing = await subjectRepository.findById(id);
    if (!existing) throw new NotFoundError("Disciplina não encontrada");
    await subjectRepository.delete(id);
    await registrarAuditoria({
      userId,
      schoolId: existing.schoolId,
      acao: "DELETE",
      entidade: "Subject",
      entidadeId: id,
      valorAnterior: existing,
    });
  },
};
