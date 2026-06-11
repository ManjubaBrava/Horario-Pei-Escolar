import { classRepository, ClassInput } from "@/infrastructure/repositories/class.repository";
import { AppError, NotFoundError } from "@/core/errors/app-error";
import { registrarAuditoria } from "@/core/audit/audit";

export const classService = {
  listBySchool: (schoolId: string) => classRepository.findAllBySchool(schoolId),

  getById: async (id: string) => {
    const klass = await classRepository.findById(id);
    if (!klass) throw new NotFoundError("Turma não encontrada");
    return klass;
  },

  create: async (data: ClassInput, userId: string) => {
    const existing = await classRepository.findByNome(data.schoolId, data.nome);
    if (existing) throw new AppError("Já existe uma turma com este nome");

    const klass = await classRepository.create(data);
    await registrarAuditoria({
      userId,
      schoolId: data.schoolId,
      acao: "CREATE",
      entidade: "Class",
      entidadeId: klass.id,
      valorNovo: klass,
    });
    return klass;
  },

  update: async (id: string, data: ClassInput, userId: string) => {
    const existing = await classRepository.findById(id);
    if (!existing) throw new NotFoundError("Turma não encontrada");

    if (data.nome !== existing.nome) {
      const nomeEmUso = await classRepository.findByNome(data.schoolId, data.nome);
      if (nomeEmUso) throw new AppError("Já existe uma turma com este nome");
    }

    const updated = await classRepository.update(id, data);
    await registrarAuditoria({
      userId,
      schoolId: data.schoolId,
      acao: "UPDATE",
      entidade: "Class",
      entidadeId: id,
      valorAnterior: existing,
      valorNovo: updated,
    });
    return updated;
  },

  delete: async (id: string, userId: string) => {
    const existing = await classRepository.findById(id);
    if (!existing) throw new NotFoundError("Turma não encontrada");
    await classRepository.delete(id);
    await registrarAuditoria({
      userId,
      schoolId: existing.schoolId,
      acao: "DELETE",
      entidade: "Class",
      entidadeId: id,
      valorAnterior: existing,
    });
  },
};
