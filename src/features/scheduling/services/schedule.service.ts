import { prisma } from "@/infrastructure/database/prisma";
import { scheduleRepository } from "@/infrastructure/repositories/schedule.repository";
import { classRepository } from "@/infrastructure/repositories/class.repository";
import { teacherRepository } from "@/infrastructure/repositories/teacher.repository";
import { NotFoundError, AppError } from "@/core/errors/app-error";
import { generateSchedule } from "../engine/generator";
import { registrarAuditoria } from "@/core/audit/audit";
import type { DiaSemana } from "@/generated/prisma/enums";

export const scheduleService = {
  listBySchool: (schoolId: string) => scheduleRepository.findAllBySchool(schoolId),

  getById: async (id: string) => {
    const schedule = await scheduleRepository.findById(id);
    if (!schedule) throw new NotFoundError("Horário não encontrado");
    return schedule;
  },

  generate: async (schoolId: string, nome: string, userId: string) => {
    const school = await prisma.school.findUnique({ where: { id: schoolId } });
    if (!school) throw new NotFoundError("Escola não encontrada");

    const allClasses = await classRepository.findAllBySchool(schoolId);
    const classesComCurriculo = await Promise.all(
      allClasses
        .filter((c) => c.curriculumId)
        .map(async (c) => {
          const curriculum = await prisma.curriculum.findUnique({
            where: { id: c.curriculumId! },
            include: { entries: true },
          });
          return {
            id: c.id,
            serie: c.serie,
            curriculumEntries:
              curriculum?.entries.map((e) => ({
                subjectId: e.subjectId,
                aulasPorSemana: e.aulasPorSemana,
                aulasSeguidas: e.aulasSeguidas,
              })) ?? [],
          };
        }),
    );

    if (classesComCurriculo.every((c) => c.curriculumEntries.length === 0)) {
      throw new AppError(
        "Nenhuma turma possui matriz curricular vinculada com aulas definidas",
      );
    }

    const teachers = await teacherRepository.findAllBySchool(schoolId);
    const ativeTeachers = await Promise.all(
      teachers
        .filter((t) => t.ativo)
        .map(async (t) => {
          const full = await teacherRepository.findById(t.id);
          return {
            id: t.id,
            cargaHorariaMaxima: t.cargaHorariaMaxima,
            availability: full?.availability ?? [],
            subjectIds: full?.subjects.map((s) => s.subjectId) ?? [],
          };
        }),
    );

    // Sem professores cadastrados, a grade é montada só com as disciplinas
    // (a atribuição de professores pode ser feita depois).

    const rooms = await prisma.room.findMany({ where: { schoolId } });
    const fixedSlots = await prisma.fixedSlot.findMany({ where: { schoolId } });
    const subjects = await prisma.subject.findMany({
      where: { schoolId },
      select: { id: true, preferencia: true, sincronizarSerie: true },
    });

    const result = generateSchedule({
      tipoPEI: school.tipoPEI,
      classes: classesComCurriculo,
      teachers: ativeTeachers,
      rooms: rooms.map((r) => ({ id: r.id })),
      subjectPreferences: Object.fromEntries(subjects.map((s) => [s.id, s.preferencia])),
      sincronizadas: subjects.filter((s) => s.sincronizarSerie).map((s) => s.id),
      fixedSlots: fixedSlots.map((f) => ({
        subjectId: f.subjectId,
        diaSemana: f.diaSemana,
        periodo: f.periodo,
      })),
    });

    const schedule = await scheduleRepository.create({
      nome,
      schoolId,
      score: result.score,
      lessons: result.lessons,
    });

    await registrarAuditoria({
      userId,
      schoolId,
      acao: "CREATE",
      entidade: "Schedule",
      entidadeId: schedule.id,
      valorNovo: { nome: schedule.nome, score: schedule.score },
    });

    return schedule;
  },

  moveLesson: async (
    scheduleId: string,
    lessonId: string,
    classId: string,
    diaSemana: DiaSemana,
    periodo: number,
  ) => {
    const lesson = await scheduleRepository.findLessonById(lessonId);
    if (!lesson || lesson.scheduleId !== scheduleId) {
      throw new NotFoundError("Aula não encontrada");
    }

    if (lesson.diaSemana === diaSemana && lesson.periodo === periodo) {
      return;
    }

    const targetLesson = await scheduleRepository.findLessonBySlot(
      scheduleId,
      classId,
      diaSemana,
      periodo,
    );

    if (targetLesson && targetLesson.id !== lesson.id) {
      const teacherConflict = await scheduleRepository.findConflictingLesson(
        scheduleId,
        "teacherId",
        lesson.teacherId,
        targetLesson.diaSemana,
        targetLesson.periodo,
        lesson.id,
      );
      if (teacherConflict && teacherConflict.id !== targetLesson.id) {
        throw new AppError("O professor já possui outra aula nesse horário");
      }

      const otherTeacherConflict = await scheduleRepository.findConflictingLesson(
        scheduleId,
        "teacherId",
        targetLesson.teacherId,
        lesson.diaSemana,
        lesson.periodo,
        targetLesson.id,
      );
      if (otherTeacherConflict && otherTeacherConflict.id !== lesson.id) {
        throw new AppError("O professor da outra aula já possui aula nesse horário");
      }

      await scheduleRepository.swapLessons(
        { id: lesson.id, diaSemana, periodo },
        { id: targetLesson.id, diaSemana: lesson.diaSemana, periodo: lesson.periodo },
      );
      return;
    }

    const teacherConflict = await scheduleRepository.findConflictingLesson(
      scheduleId,
      "teacherId",
      lesson.teacherId,
      diaSemana,
      periodo,
      lesson.id,
    );
    if (teacherConflict) {
      throw new AppError("O professor já possui outra aula nesse horário");
    }

    if (lesson.roomId) {
      const roomConflict = await scheduleRepository.findConflictingLesson(
        scheduleId,
        "roomId",
        lesson.roomId,
        diaSemana,
        periodo,
        lesson.id,
      );
      if (roomConflict) {
        throw new AppError("A sala já está ocupada nesse horário");
      }
    }

    await scheduleRepository.moveLesson(lesson.id, diaSemana, periodo);
  },

  setActive: async (id: string, schoolId: string, userId: string) => {
    const existing = await scheduleRepository.findById(id);
    if (!existing) throw new NotFoundError("Horário não encontrado");
    await scheduleRepository.setActive(id, schoolId);
    await registrarAuditoria({
      userId,
      schoolId,
      acao: "UPDATE",
      entidade: "Schedule",
      entidadeId: id,
      valorNovo: { ativo: true },
    });
  },

  delete: async (id: string, userId: string) => {
    const existing = await scheduleRepository.findById(id);
    if (!existing) throw new NotFoundError("Horário não encontrado");
    await scheduleRepository.delete(id);
    await registrarAuditoria({
      userId,
      schoolId: existing.schoolId,
      acao: "DELETE",
      entidade: "Schedule",
      entidadeId: id,
      valorAnterior: { nome: existing.nome, score: existing.score },
    });
  },
};
