import { z } from "zod";
import { DIAS_SEMANA } from "@/core/scheduling/constants";

export const teacherSchema = z.object({
  nome: z.string().min(3, "Nome deve ter ao menos 3 caracteres"),
  matricula: z.string().min(1, "Matrícula é obrigatória"),
  email: z.union([z.literal(""), z.string().email("Email inválido")]).optional(),
  telefone: z.string().optional(),
  cargaHorariaMaxima: z.coerce
    .number()
    .int()
    .min(1, "Carga horária deve ser maior que zero")
    .max(60, "Carga horária máxima excedida"),
  ativo: z.boolean(),
});

export type TeacherFormValues = z.infer<typeof teacherSchema>;

export const availabilitySchema = z.object({
  diaSemana: z.enum(DIAS_SEMANA as [string, ...string[]]),
  periodo: z.coerce.number().int().min(1),
  available: z.boolean(),
});

export const availabilityListSchema = z.array(availabilitySchema);

export const teacherSubjectsSchema = z.object({
  subjectIds: z.array(z.string()),
});
