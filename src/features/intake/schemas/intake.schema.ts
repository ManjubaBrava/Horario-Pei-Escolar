import { z } from "zod";
import { DIAS_SEMANA } from "@/core/scheduling/constants";
import { TURNOS } from "@/features/classes/schemas/class.schema";

export const intakeTurmaSchema = z.object({
  nome: z.string().min(1, "Nome da turma é obrigatório"),
  serie: z.string().min(1, "Série é obrigatória"),
  etapa: z.string().min(1, "Etapa é obrigatória"),
  turno: z.enum(TURNOS),
  quantidadeAlunos: z.coerce.number().int().min(1).max(100),
});

export const intakeDisciplinaSchema = z.object({
  nome: z.string().min(1, "Nome da disciplina é obrigatório"),
  sigla: z
    .string()
    .min(1, "Sigla é obrigatória")
    .max(10, "Sigla muito longa")
    .toUpperCase(),
});

export const intakeProfessorSchema = z.object({
  nome: z.string().min(3, "Nome deve ter ao menos 3 caracteres"),
  matricula: z.string().min(1, "Matrícula é obrigatória"),
  email: z.union([z.literal(""), z.string().email("Email inválido")]).optional(),
  telefone: z.string().optional(),
  cargaHorariaMaxima: z.coerce.number().int().min(1).max(60),
  disciplinas: z.array(z.string()).default([]),
  disponibilidade: z.record(
    z.enum(DIAS_SEMANA as [string, ...string[]]),
    z.record(z.coerce.number().int(), z.boolean()),
  ),
});

export const intakeSchema = z.object({
  turmas: z.array(intakeTurmaSchema).min(1, "Adicione ao menos uma turma"),
  disciplinas: z.array(intakeDisciplinaSchema).min(1, "Adicione ao menos uma disciplina"),
  matriz: z.record(z.string(), z.record(z.string(), z.coerce.number().int().min(0).max(20))),
  professores: z.array(intakeProfessorSchema).min(1, "Adicione ao menos um professor"),
});

export type IntakeData = z.infer<typeof intakeSchema>;
export type IntakeTurma = z.infer<typeof intakeTurmaSchema>;
export type IntakeDisciplina = z.infer<typeof intakeDisciplinaSchema>;
export type IntakeProfessor = z.infer<typeof intakeProfessorSchema>;
