import NextAuth from "next-auth";
import type { NextAuthConfig } from "next-auth";

/**
 * Configuração mínima do Auth.js usada pelo middleware (Edge Runtime).
 * Não importa Prisma nem providers com dependências Node-only.
 */
const edgeAuthConfig = {
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  providers: [],
  callbacks: {
    session: ({ session, token }) => {
      if (session.user) {
        session.user.id = token.sub as string;
        session.user.perfil = token.perfil as string;
        session.user.schoolId = token.schoolId as string | null;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;

export const { auth } = NextAuth(edgeAuthConfig);
