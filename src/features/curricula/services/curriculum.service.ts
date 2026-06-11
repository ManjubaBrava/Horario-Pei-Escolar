import {
  curriculumRepository,
  CurriculumInput,
} from "@/infrastructure/repositories/curriculum.repository";
import { AppError, NotFoundError } from "@/core/errors/app-error";
import { registrarAuditoria } from "@/core/audit/audit";

export const curriculumService = {
  listBySchool: (schoolId: string) => curriculumRepository.findAllBySchool(schoolId),

  getById: async (id: string) => {
    const curriculum = await curriculumRepository.findById(id);
    if (!curriculum) throw new NotFoundError("Matriz curricular não encontrada");
    return curriculum;
  },

  create: async (data: CurriculumInput, userId: string) => {
    const existing = await curriculumRepository.findBySerie(data.schoolId, data.serie);
    if (existing) throw new AppError("Já existe uma matriz curricular para esta série");

    const curriculum = await curriculumRepository.create(data);
    await registrarAuditoria({
      userId,
      schoolId: data.schoolId,
      acao: "CREATE",
      entidade: "Curriculum",
      entidadeId: curriculum.id,
      valorNovo: curriculum,
    });
    return curriculum;
  },

  update: async (id: string, data: CurriculumInput, userId: string) => {
    const existing = await curriculumRepository.findById(id);
    if (!existing) throw new NotFoundError("Matriz curricular não encontrada");

    if (data.serie !== existing.serie) {
      const serieEmUso = await curriculumRepository.findBySerie(
        data.schoolId,
        data.serie,
      );
      if (serieEmUso) throw new AppError("Já existe uma matriz curricular para esta série");
    }

    const updated = await curriculumRepository.update(id, data);
    await registrarAuditoria({
      userId,
      schoolId: data.schoolId,
      acao: "UPDATE",
      entidade: "Curriculum",
      entidadeId: id,
      valorAnterior: existing,
      valorNovo: data,
    });
    return updated;
  },

  delete: async (id: string, userId: string) => {
    const existing = await curriculumRepository.findById(id);
    if (!existing) throw new NotFoundError("Matriz curricular não encontrada");
    await curriculumRepository.delete(id);
    await registrarAuditoria({
      userId,
      schoolId: existing.schoolId,
      acao: "DELETE",
      entidade: "Curriculum",
      entidadeId: id,
      valorAnterior: existing,
    });
  },
};
