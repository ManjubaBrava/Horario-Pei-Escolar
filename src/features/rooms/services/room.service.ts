import { roomRepository, RoomInput } from "@/infrastructure/repositories/room.repository";
import { AppError, NotFoundError } from "@/core/errors/app-error";
import { registrarAuditoria } from "@/core/audit/audit";

export const roomService = {
  listBySchool: (schoolId: string) => roomRepository.findAllBySchool(schoolId),

  getById: async (id: string) => {
    const room = await roomRepository.findById(id);
    if (!room) throw new NotFoundError("Sala não encontrada");
    return room;
  },

  create: async (data: RoomInput, userId: string) => {
    const existing = await roomRepository.findByNome(data.schoolId, data.nome);
    if (existing) throw new AppError("Já existe uma sala com este nome");

    const room = await roomRepository.create(data);
    await registrarAuditoria({
      userId,
      schoolId: data.schoolId,
      acao: "CREATE",
      entidade: "Room",
      entidadeId: room.id,
      valorNovo: room,
    });
    return room;
  },

  update: async (id: string, data: RoomInput, userId: string) => {
    const existing = await roomRepository.findById(id);
    if (!existing) throw new NotFoundError("Sala não encontrada");

    if (data.nome !== existing.nome) {
      const nomeEmUso = await roomRepository.findByNome(data.schoolId, data.nome);
      if (nomeEmUso) throw new AppError("Já existe uma sala com este nome");
    }

    const updated = await roomRepository.update(id, data);
    await registrarAuditoria({
      userId,
      schoolId: data.schoolId,
      acao: "UPDATE",
      entidade: "Room",
      entidadeId: id,
      valorAnterior: existing,
      valorNovo: updated,
    });
    return updated;
  },

  delete: async (id: string, userId: string) => {
    const existing = await roomRepository.findById(id);
    if (!existing) throw new NotFoundError("Sala não encontrada");
    await roomRepository.delete(id);
    await registrarAuditoria({
      userId,
      schoolId: existing.schoolId,
      acao: "DELETE",
      entidade: "Room",
      entidadeId: id,
      valorAnterior: existing,
    });
  },
};
