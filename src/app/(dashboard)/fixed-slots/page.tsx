import { requireRole } from "@/core/auth/session";
import { resolveActiveSchool } from "@/core/auth/active-school";
import { PODE_GERENCIAR_CADASTROS } from "@/core/auth/permissions";
import { prisma } from "@/infrastructure/database/prisma";
import { subjectService } from "@/features/subjects/services/subject.service";
import { FixedSlotsGrid } from "@/features/fixed-slots/components/fixed-slots-grid";

export default async function FixedSlotsPage({
  searchParams,
}: {
  searchParams: Promise<{ schoolId?: string }>;
}) {
  await requireRole(PODE_GERENCIAR_CADASTROS);
  const { schoolId } = await searchParams;
  const school = await resolveActiveSchool(schoolId);
  const [subjects, fixedSlots] = await Promise.all([
    subjectService.listBySchool(school.id),
    prisma.fixedSlot.findMany({ where: { schoolId: school.id } }),
  ]);

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-semibold tracking-tight">Horários fixos</h1>
        <p className="text-sm text-muted-foreground">{school.nome}</p>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Reserve os horários que são iguais para todas as turmas, como Tutoria, Clubes e
          Eletiva. O gerador coloca essas atividades primeiro e distribui as demais aulas da
          matriz nos horários livres.
        </p>
      </div>
      <FixedSlotsGrid
        schoolId={school.id}
        tipoPEI={school.tipoPEI}
        subjects={subjects}
        fixedSlots={fixedSlots}
      />
    </div>
  );
}
