import { requireRole } from "@/core/auth/session";
import { schoolService } from "@/features/schools/services/school.service";
import { SchoolForm } from "@/features/schools/components/school-form";
import { FormLinkCard } from "@/features/schools/components/form-link-card";

export default async function EditSchoolPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole(["ADMINISTRADOR"]);
  const { id } = await params;
  const school = await schoolService.getById(id);

  return (
    <div className="p-8 space-y-6">
      <h1 className="font-serif text-2xl font-semibold tracking-tight">Editar Escola</h1>
      <SchoolForm school={school} />
      <FormLinkCard schoolId={school.id} formToken={school.formToken} />
    </div>
  );
}
