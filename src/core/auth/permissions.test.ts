import { describe, it, expect } from "vitest";
import {
  temPermissao,
  PODE_GERENCIAR_HORARIOS,
  PODE_GERENCIAR_CADASTROS,
  PODE_GERENCIAR_ESCOLAS,
} from "./permissions";

describe("temPermissao", () => {
  it("permite ADMINISTRADOR em todos os grupos de permissão", () => {
    expect(temPermissao("ADMINISTRADOR", PODE_GERENCIAR_HORARIOS)).toBe(true);
    expect(temPermissao("ADMINISTRADOR", PODE_GERENCIAR_CADASTROS)).toBe(true);
    expect(temPermissao("ADMINISTRADOR", PODE_GERENCIAR_ESCOLAS)).toBe(true);
  });

  it("permite DIRETOR e COORDENADOR gerenciar horários e cadastros", () => {
    expect(temPermissao("DIRETOR", PODE_GERENCIAR_HORARIOS)).toBe(true);
    expect(temPermissao("COORDENADOR", PODE_GERENCIAR_CADASTROS)).toBe(true);
  });

  it("nega DIRETOR e COORDENADOR no grupo restrito a escolas", () => {
    expect(temPermissao("DIRETOR", PODE_GERENCIAR_ESCOLAS)).toBe(false);
    expect(temPermissao("COORDENADOR", PODE_GERENCIAR_ESCOLAS)).toBe(false);
  });

  it("nega PROFESSOR e VISUALIZADOR em todos os grupos restritos", () => {
    expect(temPermissao("PROFESSOR", PODE_GERENCIAR_CADASTROS)).toBe(false);
    expect(temPermissao("VISUALIZADOR", PODE_GERENCIAR_HORARIOS)).toBe(false);
  });
});
