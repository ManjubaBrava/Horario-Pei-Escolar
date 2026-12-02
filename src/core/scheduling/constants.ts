import type { DiaSemana, TipoPEI } from "@/generated/prisma/enums";

export const DIAS_SEMANA: DiaSemana[] = [
  "SEGUNDA",
  "TERCA",
  "QUARTA",
  "QUINTA",
  "SEXTA",
];

export const DIA_SEMANA_LABEL: Record<DiaSemana, string> = {
  SEGUNDA: "Segunda",
  TERCA: "Terça",
  QUARTA: "Quarta",
  QUINTA: "Quinta",
  SEXTA: "Sexta",
};

/** Quantidade de aulas por dia conforme o tipo de PEI */
export const PERIODOS_POR_TIPO_PEI: Record<TipoPEI, number> = {
  PEI_7H: 7,
  PEI_9H: 9,
};

/**
 * Aulas após as quais há pausa longa (almoço): uma dobradinha não pode
 * começar nessa aula e terminar na seguinte. Ex.: PEI 9h → almoço após a 5ª.
 */
export const PAUSAS_SEM_DOBRADINHA: Record<TipoPEI, number[]> = {
  PEI_7H: [5],
  PEI_9H: [5],
};

export function getPeriodos(tipoPEI: TipoPEI): number[] {
  const total = PERIODOS_POR_TIPO_PEI[tipoPEI];
  return Array.from({ length: total }, (_, i) => i + 1);
}
