export const PERFIS = [
  "ADMINISTRADOR",
  "DIRETOR",
  "COORDENADOR",
  "PROFESSOR",
  "VISUALIZADOR",
] as const;

export type Perfil = (typeof PERFIS)[number];

/** Perfis com permissão para criar/editar/excluir horários */
export const PODE_GERENCIAR_HORARIOS: Perfil[] = [
  "ADMINISTRADOR",
  "DIRETOR",
  "COORDENADOR",
];

/** Perfis com permissão para gerenciar cadastros (escolas, professores, turmas, etc) */
export const PODE_GERENCIAR_CADASTROS: Perfil[] = [
  "ADMINISTRADOR",
  "DIRETOR",
  "COORDENADOR",
];

/** Perfis com permissão para gerenciar escolas e usuários globalmente */
export const PODE_GERENCIAR_ESCOLAS: Perfil[] = ["ADMINISTRADOR"];

export function temPermissao(perfil: string, permitidos: Perfil[]): boolean {
  return permitidos.includes(perfil as Perfil);
}
