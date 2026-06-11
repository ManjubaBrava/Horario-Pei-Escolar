import { z } from "zod";

export const schoolSchema = z.object({
  nome: z.string().min(3, "Nome deve ter ao menos 3 caracteres"),
  codigo: z
    .string()
    .min(2, "Código deve ter ao menos 2 caracteres")
    .max(20)
    .toUpperCase(),
  municipio: z.string().min(2, "Município é obrigatório"),
  diretoriaEnsino: z.string().min(2, "Diretoria de Ensino é obrigatória"),
  tipoPEI: z.enum(["PEI_7H", "PEI_9H"]),
  ativo: z.boolean(),
});

export type SchoolFormValues = z.infer<typeof schoolSchema>;
