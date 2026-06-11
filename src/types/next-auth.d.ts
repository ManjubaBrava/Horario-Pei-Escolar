import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    perfil: string;
    schoolId: string | null;
  }

  interface Session {
    user: {
      id: string;
      perfil: string;
      schoolId: string | null;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    perfil: string;
    schoolId: string | null;
  }
}
