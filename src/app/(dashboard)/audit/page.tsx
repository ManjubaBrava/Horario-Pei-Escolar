import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requireRole } from "@/core/auth/session";
import { resolveActiveSchool } from "@/core/auth/active-school";
import { PODE_GERENCIAR_HORARIOS } from "@/core/auth/permissions";
import { prisma } from "@/infrastructure/database/prisma";

const ACAO_LABEL: Record<string, string> = {
  CREATE: "Criação",
  UPDATE: "Atualização",
  DELETE: "Exclusão",
};

const ENTIDADE_LABEL: Record<string, string> = {
  School: "Escola",
  Teacher: "Professor",
  Subject: "Disciplina",
  Class: "Turma",
  Room: "Sala",
  Curriculum: "Matriz Curricular",
  Schedule: "Horário",
};

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{ schoolId?: string }>;
}) {
  await requireRole(PODE_GERENCIAR_HORARIOS);
  const { schoolId } = await searchParams;
  const school = await resolveActiveSchool(schoolId);

  const logs = await prisma.auditLog.findMany({
    where: { schoolId: school.id },
    include: { user: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold tracking-tight">Auditoria</h1>
        <p className="text-sm text-muted-foreground">{school.nome}</p>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Data/Hora</TableHead>
            <TableHead>Usuário</TableHead>
            <TableHead>Ação</TableHead>
            <TableHead>Entidade</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-muted-foreground">
                Nenhum registro de auditoria
              </TableCell>
            </TableRow>
          )}
          {logs.map((log) => (
            <TableRow key={log.id}>
              <TableCell>{new Date(log.createdAt).toLocaleString("pt-BR")}</TableCell>
              <TableCell>{log.user.name}</TableCell>
              <TableCell>{ACAO_LABEL[log.acao] ?? log.acao}</TableCell>
              <TableCell>{ENTIDADE_LABEL[log.entidade] ?? log.entidade}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
