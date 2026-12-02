import { z } from "zod";

export const curriculumEntrySchema = z.object({
  subjectId: z.string().min(1),
  aulasPorSemana: z.coerce.number().int().min(0).max(20),
  aulasSeguidas: z.coerce.number().int().min(1).max(2).default(1),
});

export const curriculumSchema = z.object({
  nome: z.string().min(2, "Nome deve ter ao menos 2 caracteres"),
  serie: z.string().min(1, "Série é obrigatória"),
  entries: z.array(curriculumEntrySchema),
});

export type CurriculumFormValues = z.infer<typeof curriculumSchema>;
