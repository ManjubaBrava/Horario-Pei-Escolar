import { randomBytes } from "crypto";
import { prisma } from "@/infrastructure/database/prisma";
import { schoolRepository, SchoolInput } from "@/infrastructure/repositories/school.repository";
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
      entidade: "School",
      entidadeId: params.entidadeId,
      valorAnterior: params.valorAnterior as object | undefined,
      valorNovo: params.valorNovo as object | undefined,
    },
  });
}

export const schoolService = {
  list: () => schoolRepository.findAll(),

  getById: async (id: string) => {
    const school = await schoolRepository.findById(id);
    if (!school) throw new NotFoundError("Escola não encontrada");
    return school;
  },

  create: async (data: SchoolInput, userId: string) => {
    const existing = await schoolRepository.findByCodigo(data.codigo);
    if (existing) throw new AppError("Já existe uma escola com este código");

    const school = await schoolRepository.create(data);
    await registrarAuditoria({
      userId,
      schoolId: school.id,
      acao: "CREATE",
      entidadeId: school.id,
      valorNovo: school,
    });
    return school;
  },

  update: async (id: string, data: SchoolInput, userId: string) => {
    const existing = await schoolRepository.findById(id);
    if (!existing) throw new NotFoundError("Escola não encontrada");

    if (data.codigo !== existing.codigo) {
      const codigoEmUso = await schoolRepository.findByCodigo(data.codigo);
      if (codigoEmUso) throw new AppError("Já existe uma escola com este código");
    }

    const updated = await schoolRepository.update(id, data);
    await registrarAuditoria({
      userId,
      schoolId: id,
      acao: "UPDATE",
      entidadeId: id,
      valorAnterior: existing,
      valorNovo: updated,
    });
    return updated;
  },

  generateFormToken: async (id: string) => {
    const existing = await schoolRepository.findById(id);
    if (!existing) throw new NotFoundError("Escola não encontrada");

    const token = randomBytes(16).toString("hex");
    await schoolRepository.setFormToken(id, token);
    return token;
  },

  getByFormToken: async (token: string) => {
    const school = await schoolRepository.findByFormToken(token);
    if (!school || !school.ativo) throw new NotFoundError("Formulário não encontrado");
    return school;
  },

  delete: async (id: string) => {
    const existing = await schoolRepository.findById(id);
    if (!existing) throw new NotFoundError("Escola não encontrada");

    // Exclusão em cascata remove vínculos (usuários, turmas, etc) e
    // os logs de auditoria desta escola, portanto não há registro a criar aqui.
    await schoolRepository.delete(id);
  },
};
