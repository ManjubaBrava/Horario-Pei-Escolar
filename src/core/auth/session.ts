import { auth } from "@/infrastructure/auth/auth";
import { ForbiddenError, UnauthorizedError } from "@/core/errors/app-error";
import { Perfil, temPermissao } from "./permissions";

/** Retorna a sessão atual ou lança UnauthorizedError */
export async function requireSession() {
  const session = await auth();
  if (!session?.user) {
    throw new UnauthorizedError();
  }
  return session;
}

/** Garante que o usuário logado possui um dos perfis permitidos */
export async function requireRole(permitidos: Perfil[]) {
  const session = await requireSession();
  if (!temPermissao(session.user.perfil, permitidos)) {
    throw new ForbiddenError();
  }
  return session;
}

/** Garante que o usuário logado pertence à escola informada (ou é ADMINISTRADOR) */
export async function requireSchoolAccess(schoolId: string) {
  const session = await requireSession();
  if (session.user.perfil === "ADMINISTRADOR") return session;
  if (session.user.schoolId !== schoolId) {
    throw new ForbiddenError("Você não tem acesso a esta escola");
  }
  return session;
}
