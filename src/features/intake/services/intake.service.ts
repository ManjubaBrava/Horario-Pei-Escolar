import { prisma } from "@/infrastructure/database/prisma";
import { DIAS_SEMANA, getPeriodos } from "@/core/scheduling/constants";
import type { TipoPEI } from "@/generated/prisma/enums";
import type { IntakeData } from "../schemas/intake.schema";

export const intakeService = {
  apply: async (schoolId: string, tipoPEI: TipoPEI, data: IntakeData) => {
    await prisma.$transaction(async (tx) => {
      // Disciplinas
      const subjectIdBySigla = new Map<string, string>();
      for (const disciplina of data.disciplinas) {
        const subject = await tx.subject.upsert({
          where: { schoolId_sigla: { schoolId, sigla: disciplina.sigla } },
          update: { nome: disciplina.nome },
          create: { schoolId, nome: disciplina.nome, sigla: disciplina.sigla },
        });
        subjectIdBySigla.set(disciplina.sigla, subject.id);
      }

      // Matriz curricular por série
      const curriculumIdBySerie = new Map<string, string>();
      const series = [...new Set(data.turmas.map((t) => t.serie))];
      for (const serie of series) {
        const curriculum = await tx.curriculum.upsert({
          where: { schoolId_nome: { schoolId, nome: `Matriz ${serie}` } },
          update: {},
          create: { schoolId, serie, nome: `Matriz ${serie}` },
        });
        curriculumIdBySerie.set(serie, curriculum.id);

        const entries = data.matriz[serie] ?? {};
        for (const [sigla, aulasPorSemana] of Object.entries(entries)) {
          const subjectId = subjectIdBySigla.get(sigla);
          if (!subjectId || aulasPorSemana <= 0) continue;
          await tx.curriculumEntry.upsert({
            where: { curriculumId_subjectId: { curriculumId: curriculum.id, subjectId } },
            update: { aulasPorSemana },
            create: { curriculumId: curriculum.id, subjectId, aulasPorSemana },
          });
        }
      }

      // Turmas
      for (const turma of data.turmas) {
        await tx.class.upsert({
          where: { schoolId_nome: { schoolId, nome: turma.nome } },
          update: {
            serie: turma.serie,
            etapa: turma.etapa,
            turno: turma.turno,
            quantidadeAlunos: turma.quantidadeAlunos,
            curriculumId: curriculumIdBySerie.get(turma.serie),
          },
          create: {
            schoolId,
            nome: turma.nome,
            serie: turma.serie,
            etapa: turma.etapa,
            turno: turma.turno,
            quantidadeAlunos: turma.quantidadeAlunos,
            curriculumId: curriculumIdBySerie.get(turma.serie),
          },
        });
      }

      // Professores
      const periodos = getPeriodos(tipoPEI);
      for (const professor of data.professores) {
        const teacher = await tx.teacher.upsert({
          where: { schoolId_matricula: { schoolId, matricula: professor.matricula } },
          update: {
            nome: professor.nome,
            email: professor.email || null,
            telefone: professor.telefone || null,
            cargaHorariaMaxima: professor.cargaHorariaMaxima,
          },
          create: {
            schoolId,
            nome: professor.nome,
            matricula: professor.matricula,
            email: professor.email || null,
            telefone: professor.telefone || null,
            cargaHorariaMaxima: professor.cargaHorariaMaxima,
          },
        });

        await tx.teacherSubject.deleteMany({ where: { teacherId: teacher.id } });
        for (const sigla of professor.disciplinas) {
          const subjectId = subjectIdBySigla.get(sigla);
          if (!subjectId) continue;
          await tx.teacherSubject.create({ data: { teacherId: teacher.id, subjectId } });
        }

        for (const diaSemana of DIAS_SEMANA) {
          for (const periodo of periodos) {
            const available = professor.disponibilidade[diaSemana]?.[periodo] ?? true;
            await tx.teacherAvailability.upsert({
              where: {
                teacherId_diaSemana_periodo: { teacherId: teacher.id, diaSemana, periodo },
              },
              update: { available },
              create: { teacherId: teacher.id, diaSemana, periodo, available },
            });
          }
        }
      }
    });
  },
};
