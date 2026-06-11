import { z } from "zod";

export const scheduleSchema = z.object({
  nome: z.string().min(2, "Nome deve ter ao menos 2 caracteres"),
});

export type ScheduleFormValues = z.infer<typeof scheduleSchema>;
