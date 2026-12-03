import Link from "next/link";
import { requireSession } from "@/core/auth/session";
import { resolveActiveSchool } from "@/core/auth/active-school";
import { temPermissao, PODE_GERENCIAR_CADASTROS, PODE_GERENCIAR_HORARIOS, PODE_GERENCIAR_ESCOLAS } from "@/core/auth/permissions";
import { logoutAction } from "@/features/auth/actions/logout.action";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession();
  const school = await resolveActiveSchool();
  const perfil = session.user.perfil;

  const links: { href: string; label: string }[] = [
    { href: "/dashboard", label: "Painel" },
  ];

  if (temPermissao(perfil, PODE_GERENCIAR_CADASTROS)) {
    links.push(
      { href: `/teachers?schoolId=${school.id}`, label: "Professores" },
      { href: `/classes?schoolId=${school.id}`, label: "Turmas" },
      { href: `/subjects?schoolId=${school.id}`, label: "Disciplinas" },
      { href: `/rooms?schoolId=${school.id}`, label: "Salas" },
      { href: `/curricula?schoolId=${school.id}`, label: "Matriz Curricular" },
      { href: `/fixed-slots?schoolId=${school.id}`, label: "Horários Fixos" },
    );
  }

  if (temPermissao(perfil, PODE_GERENCIAR_HORARIOS)) {
    links.push(
      { href: `/schedules?schoolId=${school.id}`, label: "Horários" },
      { href: `/audit?schoolId=${school.id}`, label: "Auditoria" },
    );
  }

  if (temPermissao(perfil, PODE_GERENCIAR_ESCOLAS)) {
    links.push({ href: "/schools", label: "Escolas" });
  }

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="no-print w-64 shrink-0 bg-sidebar text-sidebar-foreground flex flex-col justify-between shadow-xl">
        <div>
          <div className="p-6 border-b border-sidebar-border">
            <div className="flex items-center gap-3">
              <div className="flex size-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground font-serif text-lg font-bold">
                P
              </div>
              <div>
                <p className="font-serif text-lg font-semibold tracking-wide leading-tight">
                  Horários PEI
                </p>
                <p className="text-[11px] uppercase tracking-[0.2em] text-sidebar-primary/80">
                  Gerador
                </p>
              </div>
            </div>
            <p className="mt-4 text-xs text-sidebar-foreground/60 truncate">{school.nome}</p>
          </div>
          <nav className="flex flex-col p-3 gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground/85 transition-colors hover:bg-sidebar-accent hover:text-sidebar-primary"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="p-4 border-t border-sidebar-border space-y-3">
          <div className="flex items-center gap-2 rounded-lg bg-sidebar-accent/60 px-3 py-2">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sidebar-primary text-sidebar-primary-foreground text-xs font-bold">
              {session.user.name?.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium truncate">{session.user.name}</p>
              <p className="text-[10px] uppercase tracking-wider text-sidebar-foreground/50">{perfil}</p>
            </div>
            <ThemeToggle />
          </div>
          <form action={logoutAction}>
            <Button
              type="submit"
              variant="outline"
              size="sm"
              className="w-full border-sidebar-border bg-transparent text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-primary"
            >
              Sair
            </Button>
          </form>
        </div>
      </aside>
      <main className="flex-1 min-w-0 bg-gradient-to-br from-secondary/40 via-background to-background">
        {children}
      </main>
    </div>
  );
}
