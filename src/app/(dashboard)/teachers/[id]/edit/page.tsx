import { requireRole } from "@/core/auth/session";
import { PODE_GERENCIAR_CADASTROS } from "@/core/auth/permissions";
import { prisma } from "@/infrastructure/database/prisma";
import { teacherService } from "@/features/teachers/services/teacher.service";
import { TeacherForm } from "@/features/teachers/components/teacher-form";
import { AvailabilityGrid } from "@/features/teachers/components/availability-grid";
import { SubjectsGrid } from "@/features/teachers/components/subjects-grid";

export default async function EditTeacherPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole(PODE_GERENCIAR_CADASTROS);
  const { id } = await params;
  const teacher = await teacherService.getById(id);
  const school = await prisma.school.findUniqueOrThrow({
    where: { id: teacher.schoolId },
  });
  const subjects = await prisma.subject.findMany({
    where: { schoolId: teacher.schoolId, ativo: true },
    orderBy: { nome: "asc" },
  });

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="font-serif text-2xl font-semibold tracking-tight">Editar Professor</h1>
        <p className="text-sm text-muted-foreground">{school.nome}</p>
      </div>

      <TeacherForm schoolId={teacher.schoolId} teacher={teacher} />

      <div className="space-y-2">
        <h2 className="text-lg font-semibold">Disponibilidade</h2>
        <p className="text-sm text-muted-foreground">
          Desmarque os horários em que o professor não está disponível.
        </p>
        <AvailabilityGrid
          teacherId={teacher.id}
          schoolId={teacher.schoolId}
          tipoPEI={school.tipoPEI}
          availability={teacher.availability}
        />
      </div>

      <div className="space-y-2">
        <h2 className="text-lg font-semibold">Disciplinas</h2>
        <p className="text-sm text-muted-foreground">
          Selecione as disciplinas que este professor pode lecionar. Se nenhuma for
          selecionada, o professor poderá ser alocado em qualquer disciplina.
        </p>
        <SubjectsGrid
          teacherId={teacher.id}
          schoolId={teacher.schoolId}
          subjects={subjects}
          selectedSubjectIds={teacher.subjects.map((s) => s.subjectId)}
        />
      </div>
    </div>
  );
}
