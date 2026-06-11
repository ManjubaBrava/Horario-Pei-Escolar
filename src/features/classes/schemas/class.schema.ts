import { z } from "zod";

export const TURNOS = ["MANHA", "TARDE", "INTEGRAL", "NOITE"] as const;

export const TURNO_LABEL: Record<(typeof TURNOS)[number], string> = {
  MANHA: "Manhã",
  TARDE: "Tarde",
  INTEGRAL: "Integral",
  NOITE: "Noite",
};

export const classSchema = z.object({
  nome: z.string().min(1, "Nome é obrigatório"),
  serie: z.string().min(1, "Série é obrigatória"),
  etapa: z.string().min(1, "Etapa é obrigatória"),
  turno: z.enum(TURNOS),
  quantidadeAlunos: z.coerce
    .number()
    .int()
    .min(1, "Quantidade de alunos deve ser maior que zero")
    .max(100, "Quantidade de alunos excede o limite"),
  curriculumId: z.string().optional(),
  observacoes: z.string().max(2000, "Observações muito longas").optional(),
});

export type ClassFormValues = z.infer<typeof classSchema>;
