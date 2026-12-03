import { z } from "zod";

export const subjectSchema = z.object({
  nome: z.string().min(2, "Nome deve ter ao menos 2 caracteres"),
  sigla: z
    .string()
    .min(1, "Sigla é obrigatória")
    .max(10, "Sigla deve ter no máximo 10 caracteres")
    .toUpperCase(),
  cor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Cor deve estar no formato hexadecimal (#RRGGBB)"),
  preferencia: z.enum(["QUALQUER", "MANHA", "TARDE"]).default("QUALQUER"),
  sincronizarSerie: z.boolean().default(false),
  ativo: z.boolean(),
});

export type SubjectFormValues = z.infer<typeof subjectSchema>;
