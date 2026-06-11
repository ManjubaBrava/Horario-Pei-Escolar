import Link from "next/link";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { requireSession } from "@/core/auth/session";
import { resolveActiveSchool } from "@/core/auth/active-school";
import { prisma } from "@/infrastructure/database/prisma";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ schoolId?: string }>;
}) {
  const session = await requireSession();
  const { schoolId } = await searchParams;
  const school = await resolveActiveSchool(schoolId);

  const [
    totalProfessores,
    totalTurmas,
    totalDisciplinas,
    totalSalas,
    totalMatrizes,
    turmasSemMatriz,
    activeSchedule,
    totalHorarios,
  ] = await Promise.all([
    prisma.teacher.count({ where: { schoolId: school.id, ativo: true } }),
    prisma.class.count({ where: { schoolId: school.id } }),
    prisma.subject.count({ where: { schoolId: school.id, ativo: true } }),
    prisma.room.count({ where: { schoolId: school.id } }),
    prisma.curriculum.count({ where: { schoolId: school.id } }),
    prisma.class.count({ where: { schoolId: school.id, curriculumId: null } }),
    prisma.schedule.findFirst({ where: { schoolId: school.id, ativo: true } }),
    prisma.schedule.count({ where: { schoolId: school.id } }),
  ]);

  const indicadores = [
    { titulo: "Professores Ativos", valor: totalProfessores, link: "/teachers" },
    { titulo: "Turmas", valor: totalTurmas, link: "/classes" },
    { titulo: "Disciplinas", valor: totalDisciplinas, link: "/subjects" },
    { titulo: "Salas", valor: totalSalas, link: "/rooms" },
    { titulo: "Matrizes Curriculares", valor: totalMatrizes, link: "/curricula" },
    { titulo: "Horários Gerados", valor: totalHorarios, link: "/schedules" },
  ];

  return (
    <div className="p-8 space-y-8">
      <div className="rounded-2xl border border-border/60 bg-card px-6 py-5 shadow-sm">
        <p className="text-[11px] uppercase tracking-[0.25em] text-accent">{school.nome}</p>
        <h1 className="font-serif text-3xl font-semibold tracking-tight mt-1">Painel</h1>
        <p className="text-muted-foreground mt-1">
          Bem-vindo, {session.user.name} ({session.user.perfil})
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {indicadores.map((ind) => (
          <Link key={ind.titulo} href={`${ind.link}?schoolId=${school.id}`}>
            <Card className="border-border/60 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:ring-1 hover:ring-accent/60">
              <CardHeader>
                <CardDescription className="uppercase text-[11px] tracking-wider">{ind.titulo}</CardDescription>
                <CardTitle className="font-serif text-3xl">{ind.valor}</CardTitle>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="font-serif">Horário Ativo</CardTitle>
          </CardHeader>
          <CardContent>
            {activeSchedule ? (
              <div className="space-y-1">
                <p className="font-medium">{activeSchedule.nome}</p>
                <p className="text-sm text-muted-foreground">
                  Pontuação: {activeSchedule.score}/100
                </p>
                <Link
                  href={`/schedules/${activeSchedule.id}`}
                  className="text-sm text-primary underline"
                >
                  Ver horário
                </Link>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Nenhum horário ativo. Gere um horário em{" "}
                <Link href="/schedules/new" className="underline text-primary">
                  Horários
                </Link>
                .
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="font-serif">Pendências</CardTitle>
          </CardHeader>
          <CardContent>
            {turmasSemMatriz > 0 ? (
              <p className="text-sm text-muted-foreground">
                {turmasSemMatriz} turma(s) sem matriz curricular vinculada.{" "}
                <Link href={`/classes?schoolId=${school.id}`} className="underline text-primary">
                  Revisar turmas
                </Link>
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                Todas as turmas possuem matriz curricular vinculada.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
