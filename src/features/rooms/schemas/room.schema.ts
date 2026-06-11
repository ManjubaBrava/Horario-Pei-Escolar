import { z } from "zod";

export const TIPOS_SALA = [
  "REGULAR",
  "LABORATORIO",
  "QUADRA",
  "SALA_MAKER",
  "BIBLIOTECA",
] as const;

export const TIPO_SALA_LABEL: Record<(typeof TIPOS_SALA)[number], string> = {
  REGULAR: "Sala Regular",
  LABORATORIO: "Laboratório",
  QUADRA: "Quadra",
  SALA_MAKER: "Sala Maker",
  BIBLIOTECA: "Biblioteca",
};

export const roomSchema = z.object({
  nome: z.string().min(1, "Nome é obrigatório"),
  tipo: z.enum(TIPOS_SALA),
  capacidade: z.coerce
    .number()
    .int()
    .min(1, "Capacidade deve ser maior que zero")
    .max(500, "Capacidade excede o limite"),
});

export type RoomFormValues = z.infer<typeof roomSchema>;
